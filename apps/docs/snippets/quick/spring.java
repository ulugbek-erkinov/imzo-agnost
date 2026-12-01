// EimzoServer.java — one class, java.net.http + Spring's RestClient
@PostMapping("/api/auth/login")
public ResponseEntity<Object> login(HttpServletRequest request, @RequestBody(required = false) String pkcs7) {
  var result = eimzo.login(pkcs7, request.getRemoteAddr()); // 200 · 400 · 401 · 503
  return ResponseEntity.status(result.status()).body(result.body());
}
