// E-IMZO login and document verification with Go's standard library (Go 1.22+ routing).
//
//	go run .
package main

import (
	"encoding/json"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"slices"
)

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

// clientIP trusts X-Real-IP only from a reverse proxy on this machine.
func clientIP(r *http.Request) string {
	host, _, _ := net.SplitHostPort(r.RemoteAddr)
	if ip := net.ParseIP(host); ip != nil && ip.IsLoopback() {
		if real := r.Header.Get("X-Real-IP"); real != "" {
			return real
		}
	}
	return host
}

func send(w http.ResponseWriter, res Result) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(res.Status)
	_ = json.NewEncoder(w).Encode(res.Body)
}

func readBody(r *http.Request, limit int64) string {
	data, _ := io.ReadAll(http.MaxBytesReader(nil, r.Body, limit))
	return string(data)
}

func readJSON(r *http.Request) map[string]string {
	out := map[string]string{}
	_ = json.Unmarshal([]byte(readBody(r, 15<<20)), &out)
	return out
}

func main() {
	upstream := env("IMZO_SERVER_URL", "http://127.0.0.1:8080")
	eimzo := NewEimzoServer(upstream, env("IMZO_HOST", "localhost"))
	mux := http.NewServeMux()

	// 1. Browser-facing e-imzo-server routes; anything outside the allowlist is a 404.
	mux.HandleFunc("/frontend/", func(w http.ResponseWriter, r *http.Request) {
		if !slices.Contains(frontendRoutes, r.URL.Path) || (r.Method != "GET" && r.Method != "POST") {
			http.NotFound(w, r)
			return
		}
		status, data, err := eimzo.Request(r.Context(), r.Method, r.URL.Path, clientIP(r), readBody(r, 15<<20))
		if err != nil {
			status, data = http.StatusServiceUnavailable, []byte(`{"status":-1,"message":"e-imzo-server is unavailable"}`)
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		w.WriteHeader(status)
		_, _ = w.Write(data)
	})

	// 2. Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge.
	mux.HandleFunc("POST /api/auth/login", func(w http.ResponseWriter, r *http.Request) {
		res := eimzo.Login(r.Context(), readBody(r, 64<<10), clientIP(r))
		// if res.Status == 200 { create your session here }
		send(w, res)
	})

	// 3. Login with the E-IMZO mobile app (ID card): the body is {"documentId": "..."}.
	mux.HandleFunc("POST /api/auth/mobile", func(w http.ResponseWriter, r *http.Request) {
		send(w, eimzo.MobileLogin(r.Context(), readJSON(r)["documentId"], clientIP(r)))
	})

	// 4. Verify a signed document: timestamp, verify, compare the signed bytes.
	mux.HandleFunc("POST /api/documents/verify", func(w http.ResponseWriter, r *http.Request) {
		body := readJSON(r)
		send(w, eimzo.VerifyDocument(r.Context(), body["document"], body["pkcs7"], clientIP(r)))
	})

	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		send(w, eimzo.Health(r.Context()))
	})

	addr := "127.0.0.1:" + env("PORT", "3000")
	log.Printf("Go example on http://%s → e-imzo-server %s", addr, upstream)
	log.Fatal(http.ListenAndServe(addr, mux))
}
