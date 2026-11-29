package main

// A small e-imzo-server client and the endpoint logic of the example contract.
//
// Easy to get wrong, all handled here:
//   - every /backend/* call carries Host (your domain) and X-Real-IP (the user's IP);
//   - bodies are raw Base64 or form-urlencoded, never JSON;
//   - status 1 is success, a known negative status is a rejected signature, anything else
//     (-1, HTTP errors, timeouts) is an infrastructure failure: 503, never "invalid".

import (
	"context"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"slices"
	"strings"
	"time"
)

var frontendRoutes = []string{
	"/frontend/challenge",
	"/frontend/timestamp/pkcs7",
	"/frontend/mobile/auth",
	"/frontend/mobile/sign",
	"/frontend/mobile/status",
	"/frontend/mobile/upload",
}

var rejected = map[string][]int{
	"auth":   {-5, -10, -11, -12, -20, -24, -25},
	"verify": {-10, -11, -12, -21, -22, -23, -24, -25},
	"mobile": {-2, -4, -5, -6, -7, -9, -99},
}

const (
	oidPINFL    = "1.2.860.3.16.1.2"
	oidTINLegal = "1.2.860.3.16.1.1"
)

// errUnavailable marks infrastructure failures (network, HTTP status, bad JSON).
var errUnavailable = errors.New("e-imzo-server unavailable")

// Result is what an endpoint sends back: an HTTP status and a JSON body.
type Result struct {
	Status int
	Body   any
}

func fail(status int, code, message string) Result {
	return Result{status, map[string]any{"error": map[string]string{"code": code, "message": message}}}
}

type reply map[string]any

func (r reply) status() int {
	if s, ok := r["status"].(float64); ok {
		return int(s)
	}
	return 0
}

func (r reply) str(key string) string {
	s, _ := r[key].(string)
	return s
}

func (r reply) obj(key string) reply {
	m, _ := r[key].(map[string]any)
	return m
}

// Person is what most apps store about a signer.
type Person struct {
	Name            string  `json:"name"`
	PINFL           *string `json:"pinfl"`
	TIN             *string `json:"tin"`
	OrganizationTIN *string `json:"organizationTin"`
	Organization    *string `json:"organization"`
	Title           *string `json:"title"`
}

func personOf(subject reply) Person {
	fields := map[string]string{}
	for k, v := range subject {
		if s, ok := v.(string); ok {
			fields[strings.ToUpper(k)] = s
		}
	}
	opt := func(k string) *string {
		if v, ok := fields[k]; ok && v != "" {
			return &v
		}
		return nil
	}
	return Person{fields["CN"], opt(oidPINFL), opt("UID"), opt(oidTINLegal), opt("O"), opt("T")}
}

type EimzoServer struct {
	BaseURL string
	Host    string // your site's domain, as registered for your E-IMZO API key
	HTTP    *http.Client
}

func NewEimzoServer(baseURL, host string) *EimzoServer {
	return &EimzoServer{strings.TrimRight(baseURL, "/"), host, &http.Client{Timeout: 15 * time.Second}}
}

// Request sends one call to e-imzo-server and returns the HTTP status and raw body.
func (e *EimzoServer) Request(ctx context.Context, method, path, userIP, body string) (int, []byte, error) {
	var reader io.Reader
	if body != "" {
		reader = strings.NewReader(body)
	}
	req, err := http.NewRequestWithContext(ctx, method, e.BaseURL+path, reader)
	if err != nil {
		return 0, nil, err
	}
	req.Host = e.Host // Go sends req.Host as the Host header
	req.Header.Set("Accept", "application/json")
	if userIP != "" {
		req.Header.Set("X-Real-IP", userIP)
	}
	if body != "" {
		req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	}
	res, err := e.HTTP.Do(req)
	if err != nil {
		return 0, nil, fmt.Errorf("%w: %s: %v", errUnavailable, path, err)
	}
	defer res.Body.Close()
	data, err := io.ReadAll(res.Body)
	if err != nil {
		return 0, nil, fmt.Errorf("%w: %s: %v", errUnavailable, path, err)
	}
	return res.StatusCode, data, nil
}

func (e *EimzoServer) call(ctx context.Context, method, path, userIP, body string) (reply, error) {
	status, data, err := e.Request(ctx, method, path, userIP, body)
	if err != nil {
		return nil, err
	}
	if status != http.StatusOK {
		return nil, fmt.Errorf("%w: %s: HTTP %d", errUnavailable, path, status)
	}
	var r reply
	if err := json.Unmarshal(data, &r); err != nil {
		return nil, fmt.Errorf("%w: %s: reply is not JSON", errUnavailable, path)
	}
	return r, nil
}

// outcome returns nil when status is 1, otherwise the error Result to send back.
func outcome(r reply, kind string, rejectedHTTP int) *Result {
	s := r.status()
	if s == 1 {
		return nil
	}
	message := r.str("message")
	if message == "" {
		message = fmt.Sprintf("e-imzo-server status %d", s)
	}
	code := http.StatusServiceUnavailable
	if slices.Contains(rejected[kind], s) {
		code = rejectedHTTP
	}
	res := fail(code, fmt.Sprintf("STATUS_%d", s), message)
	return &res
}

// unavailable turns an infrastructure error into 503, never "invalid signature".
func unavailable(err error) Result {
	return fail(http.StatusServiceUnavailable, "NETWORK", err.Error())
}

// Login with a key from E-IMZO desktop: pkcs7 is the signed challenge.
func (e *EimzoServer) Login(ctx context.Context, pkcs7, userIP string) Result {
	pkcs7 = strings.TrimSpace(pkcs7)
	if pkcs7 == "" {
		return fail(400, "BAD_REQUEST", "Send the PKCS#7 of the challenge as the body")
	}
	r, err := e.call(ctx, "POST", "/backend/auth", userIP, pkcs7)
	if err != nil {
		return unavailable(err)
	}
	if failed := outcome(r, "auth", 401); failed != nil {
		return *failed
	}
	return Result{200, map[string]any{"user": personOf(r.obj("subjectCertificateInfo").obj("subjectName"))}}
}

// MobileLogin completes a login with the E-IMZO mobile app (ID card).
func (e *EimzoServer) MobileLogin(ctx context.Context, documentID, userIP string) Result {
	if documentID == "" {
		return fail(400, "BAD_REQUEST", "documentId is required")
	}
	r, err := e.call(ctx, "GET", "/backend/mobile/authenticate/"+url.PathEscape(documentID), userIP, "")
	if err != nil {
		return unavailable(err)
	}
	if failed := outcome(r, "mobile", 401); failed != nil {
		return *failed
	}
	return Result{200, map[string]any{"user": personOf(r.obj("subjectCertificateInfo").obj("subjectName"))}}
}

// VerifyDocument timestamps and verifies pkcs7, then checks that it signs exactly document (Base64).
// In a real app take the expected bytes from your own storage, not from the client.
func (e *EimzoServer) VerifyDocument(ctx context.Context, document, pkcs7, userIP string) Result {
	if document == "" || pkcs7 == "" {
		return fail(400, "BAD_REQUEST", "document and pkcs7 (Base64) are required")
	}
	stamped, err := e.call(ctx, "POST", "/frontend/timestamp/pkcs7", userIP, pkcs7)
	if err != nil {
		return unavailable(err)
	}
	if stamped.status() != 1 {
		return fail(503, "TIMESTAMP", "timestamp failed: "+stamped.str("message"))
	}
	r, err := e.call(ctx, "POST", "/backend/pkcs7/verify/attached", userIP, stamped.str("pkcs7b64"))
	if err != nil {
		return unavailable(err)
	}
	if failed := outcome(r, "verify", 400); failed != nil {
		return *failed
	}
	info := r.obj("pkcs7Info")
	signed, err1 := base64.StdEncoding.DecodeString(info.str("documentBase64"))
	expected, err2 := base64.StdEncoding.DecodeString(document)
	if err1 != nil || err2 != nil || subtle.ConstantTimeCompare(signed, expected) != 1 {
		return fail(400, "DOCUMENT_MISMATCH", "The signature covers a different document")
	}
	signers := []map[string]any{}
	list, _ := info["signers"].([]any)
	for _, item := range list {
		s, _ := item.(map[string]any)
		certs, _ := s["certificate"].([]any)
		subject := reply{}
		if len(certs) > 0 {
			if c, ok := certs[0].(map[string]any); ok {
				subject = reply(c).obj("subjectInfo")
			}
		}
		p := personOf(subject)
		signers = append(signers, map[string]any{
			"name": p.Name, "pinfl": p.PINFL, "tin": p.TIN, "organizationTin": p.OrganizationTIN,
			"organization": p.Organization, "title": p.Title,
			"serialNumber": reply(s).obj("signerId").str("subjectSerialNumber"),
			"signingTime":  reply(s).str("signingTime"),
		})
	}
	return Result{200, map[string]any{"pkcs7": stamped.str("pkcs7b64"), "signers": signers}}
}

// Health checks that e-imzo-server and its VPN tunnel answer.
func (e *EimzoServer) Health(ctx context.Context) Result {
	ping, err := e.call(ctx, "GET", "/ping", "", "")
	if err != nil {
		return unavailable(err)
	}
	info, err := e.call(ctx, "GET", "/info", "", "")
	if err != nil {
		return unavailable(err)
	}
	return Result{200, map[string]any{"ok": true, "version": info.str("version"), "vpnKey": ping.obj("vpnKeyInfo")}}
}
