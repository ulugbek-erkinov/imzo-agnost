// eimzo.go — one file, standard library only
eimzo := NewEimzoServer("http://e-imzo-server:8080", "example.uz")

mux.HandleFunc("POST /api/auth/login", func(w http.ResponseWriter, r *http.Request) {
	send(w, eimzo.Login(r.Context(), readBody(r, 64<<10), clientIP(r))) // 200 · 400 · 401 · 503
})
