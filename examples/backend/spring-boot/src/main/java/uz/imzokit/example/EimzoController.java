package uz.imzokit.example;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class EimzoController {

  private final EimzoServer eimzo;

  public EimzoController(EimzoServer eimzo) {
    this.eimzo = eimzo;
  }

  private static ResponseEntity<Object> send(EimzoServer.Result result) {
    return ResponseEntity.status(result.status()).body(result.body());
  }

  /** Browser-facing e-imzo-server routes; anything outside the allowlist is a 404. */
  @RequestMapping(value = "/frontend/**", method = {RequestMethod.GET, RequestMethod.POST})
  public ResponseEntity<String> frontend(HttpServletRequest request, @RequestBody(required = false) String body) {
    var path = request.getRequestURI();
    if (!EimzoServer.FRONTEND_ROUTES.contains(path)) return ResponseEntity.notFound().build();
    var out = eimzo.request(request.getMethod(), path, request.getRemoteAddr(), body);
    return ResponseEntity.status(out.status())
        .contentType(MediaType.APPLICATION_JSON)
        .header("Cache-Control", "no-store")
        .body(out.body());
  }

  /** Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge. */
  @PostMapping("/api/auth/login")
  public ResponseEntity<Object> login(HttpServletRequest request, @RequestBody(required = false) String pkcs7) {
    var result = eimzo.login(pkcs7, request.getRemoteAddr());
    // if (result.status() == 200) { create your session here }
    return send(result);
  }

  /** Login with the E-IMZO mobile app (ID card): the body is {"documentId": "..."}. */
  @PostMapping("/api/auth/mobile")
  public ResponseEntity<Object> mobile(HttpServletRequest request, @RequestBody(required = false) Map<String, Object> body) {
    var documentId = body != null && body.get("documentId") instanceof String s ? s : "";
    return send(eimzo.mobileLogin(documentId, request.getRemoteAddr()));
  }

  /** Verify a signed document: timestamp, verify, compare the signed bytes. */
  @PostMapping("/api/documents/verify")
  public ResponseEntity<Object> verify(HttpServletRequest request, @RequestBody(required = false) Map<String, Object> body) {
    var document = body != null && body.get("document") instanceof String s ? s : "";
    var pkcs7 = body != null && body.get("pkcs7") instanceof String s ? s : "";
    return send(eimzo.verifyDocument(document, pkcs7, request.getRemoteAddr()));
  }

  @GetMapping("/api/health")
  public ResponseEntity<Object> health() {
    return send(eimzo.health());
  }

  /** Infrastructure failure: 503, never "invalid signature". */
  @ExceptionHandler(EimzoServer.Unavailable.class)
  public ResponseEntity<Object> unavailable(EimzoServer.Unavailable e) {
    return send(EimzoServer.error(503, "NETWORK", e.getMessage()));
  }
}
