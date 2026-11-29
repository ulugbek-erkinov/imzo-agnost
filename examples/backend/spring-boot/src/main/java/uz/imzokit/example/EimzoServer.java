package uz.imzokit.example;

import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.springframework.http.HttpMethod;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * A small e-imzo-server client and the endpoint logic of the example contract.
 *
 * <p>Easy to get wrong, all handled here: every /backend/* call carries Host (your domain) and
 * X-Real-IP (the user's IP); bodies are raw Base64 or form-urlencoded, never JSON; status 1 is
 * success, a known negative status is a rejected signature, anything else (-1, HTTP errors,
 * timeouts) is an infrastructure failure: 503, never "invalid signature".
 */
public final class EimzoServer {

  public static final Set<String> FRONTEND_ROUTES = Set.of(
      "/frontend/challenge",
      "/frontend/timestamp/pkcs7",
      "/frontend/mobile/auth",
      "/frontend/mobile/sign",
      "/frontend/mobile/status",
      "/frontend/mobile/upload");

  private static final Map<String, Set<Integer>> REJECTED = Map.of(
      "auth", Set.of(-5, -10, -11, -12, -20, -24, -25),
      "verify", Set.of(-10, -11, -12, -21, -22, -23, -24, -25),
      "mobile", Set.of(-2, -4, -5, -6, -7, -9, -99));

  private static final String OID_PINFL = "1.2.860.3.16.1.2";
  private static final String OID_TIN_LEGAL = "1.2.860.3.16.1.1";

  /** What an endpoint sends back: an HTTP status and a JSON body. */
  public record Result(int status, Object body) {}

  /** A raw e-imzo-server reply. */
  public record Raw(int status, String body) {}

  /** e-imzo-server is unreachable or answered something unexpected. */
  public static final class Unavailable extends RuntimeException {
    Unavailable(String message, Throwable cause) {
      super(message, cause);
    }
  }

  private final String baseUrl;
  private final String host;
  private final RestClient http;

  public EimzoServer(String baseUrl, String host) {
    this.baseUrl = baseUrl.replaceAll("/+$", "");
    this.host = host;
    var jdk = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    var factory = new JdkClientHttpRequestFactory(jdk);
    factory.setReadTimeout(Duration.ofSeconds(15));
    this.http = RestClient.builder().requestFactory(factory).build();
  }

  /** Send one call to e-imzo-server and return the HTTP status and raw body. */
  public Raw request(String method, String path, String userIp, String body) {
    try {
      var spec = http.method(HttpMethod.valueOf(method))
          .uri(baseUrl + path)
          .headers(h -> {
            h.set("Host", host);
            h.set("Accept", "application/json");
            if (userIp != null && !userIp.isEmpty()) h.set("X-Real-IP", userIp);
            if (body != null && !body.isEmpty()) h.set("Content-Type", "application/x-www-form-urlencoded");
          });
      if (body != null && !body.isEmpty()) spec = spec.body(body);
      return spec.exchange((req, res) -> new Raw(
          res.getStatusCode().value(),
          new String(res.getBody().readAllBytes(), StandardCharsets.UTF_8)));
    } catch (RestClientException e) {
      throw new Unavailable("e-imzo-server " + path + ": " + e.getMessage(), e);
    }
  }

  @SuppressWarnings("unchecked")
  private Map<String, Object> call(String method, String path, String userIp, String body) {
    try {
      Map<String, Object> reply = http.method(HttpMethod.valueOf(method))
          .uri(baseUrl + path)
          .headers(h -> {
            h.set("Host", host);
            h.set("Accept", "application/json");
            if (userIp != null && !userIp.isEmpty()) h.set("X-Real-IP", userIp);
            if (body != null && !body.isEmpty()) h.set("Content-Type", "application/x-www-form-urlencoded");
          })
          .body(body == null ? "" : body)
          .exchange((req, res) -> {
            if (res.getStatusCode().value() != 200) {
              throw new Unavailable("e-imzo-server " + path + ": HTTP " + res.getStatusCode().value(), null);
            }
            return res.bodyTo(Map.class);
          });
      if (reply == null) throw new Unavailable("e-imzo-server " + path + ": empty reply", null);
      return reply;
    } catch (RestClientException e) {
      throw new Unavailable("e-imzo-server " + path + ": " + e.getMessage(), e);
    }
  }

  static Result error(int status, String code, String message) {
    return new Result(status, Map.of("error", Map.of("code", code, "message", message)));
  }

  /** Null when status is 1, otherwise the error Result to send back. */
  private static Result outcome(Map<String, Object> reply, String kind, int rejectedHttp) {
    int status = reply.get("status") instanceof Number n ? n.intValue() : 0;
    if (status == 1) return null;
    var message = reply.get("message") instanceof String s && !s.isEmpty() ? s : "e-imzo-server status " + status;
    int http = REJECTED.get(kind).contains(status) ? rejectedHttp : 503;
    return error(http, "STATUS_" + status, message);
  }

  @SuppressWarnings("unchecked")
  private static Map<String, Object> map(Object value) {
    return value instanceof Map<?, ?> m ? (Map<String, Object>) m : Map.of();
  }

  private static String str(Object value) {
    return value instanceof String s ? s : "";
  }

  /** The fields most apps store about a signer. */
  public static Map<String, Object> person(Map<String, Object> subject) {
    var fields = new HashMap<String, String>();
    subject.forEach((k, v) -> fields.put(k.toUpperCase(Locale.ROOT), str(v)));
    var p = new LinkedHashMap<String, Object>();
    p.put("name", fields.getOrDefault("CN", ""));
    p.put("pinfl", fields.get(OID_PINFL));
    p.put("tin", fields.get("UID"));
    p.put("organizationTin", fields.get(OID_TIN_LEGAL));
    p.put("organization", fields.get("O"));
    p.put("title", fields.get("T"));
    return p;
  }

  /** Login with a key from E-IMZO desktop: pkcs7 is the signed challenge. */
  public Result login(String pkcs7, String userIp) {
    if (pkcs7 == null || pkcs7.isBlank()) {
      return error(400, "BAD_REQUEST", "Send the PKCS#7 of the challenge as the body");
    }
    var reply = call("POST", "/backend/auth", userIp, pkcs7.strip());
    var failed = outcome(reply, "auth", 401);
    if (failed != null) return failed;
    return new Result(200, Map.of("user", person(map(map(reply.get("subjectCertificateInfo")).get("subjectName")))));
  }

  /** Login with the E-IMZO mobile app (ID card). */
  public Result mobileLogin(String documentId, String userIp) {
    if (documentId == null || documentId.isEmpty()) return error(400, "BAD_REQUEST", "documentId is required");
    var path = "/backend/mobile/authenticate/" + URLEncoder.encode(documentId, StandardCharsets.UTF_8);
    var reply = call("GET", path, userIp, null);
    var failed = outcome(reply, "mobile", 401);
    if (failed != null) return failed;
    return new Result(200, Map.of("user", person(map(map(reply.get("subjectCertificateInfo")).get("subjectName")))));
  }

  /**
   * Timestamp and verify pkcs7, then check that it signs exactly document (Base64). In a real app
   * take the expected bytes from your own storage, not from the client.
   */
  public Result verifyDocument(String document, String pkcs7, String userIp) {
    if (document == null || document.isEmpty() || pkcs7 == null || pkcs7.isEmpty()) {
      return error(400, "BAD_REQUEST", "document and pkcs7 (Base64) are required");
    }
    var stamped = call("POST", "/frontend/timestamp/pkcs7", userIp, pkcs7);
    if (!(stamped.get("status") instanceof Number n && n.intValue() == 1)) {
      return error(503, "TIMESTAMP", "timestamp failed: " + str(stamped.get("message")));
    }
    var stampedPkcs7 = str(stamped.get("pkcs7b64"));
    var reply = call("POST", "/backend/pkcs7/verify/attached", userIp, stampedPkcs7);
    var failed = outcome(reply, "verify", 400);
    if (failed != null) return failed;
    var info = map(reply.get("pkcs7Info"));
    byte[] signed;
    byte[] expected;
    try {
      signed = Base64.getDecoder().decode(str(info.get("documentBase64")));
      expected = Base64.getDecoder().decode(document);
    } catch (IllegalArgumentException e) {
      return error(400, "BAD_REQUEST", "document is not Base64");
    }
    if (!MessageDigest.isEqual(signed, expected)) {
      return error(400, "DOCUMENT_MISMATCH", "The signature covers a different document");
    }
    var signers = new ArrayList<Map<String, Object>>();
    if (info.get("signers") instanceof List<?> list) {
      for (var item : list) {
        var s = map(item);
        var certs = s.get("certificate") instanceof List<?> c && !c.isEmpty() ? map(c.getFirst()) : Map.<String, Object>of();
        var signer = new LinkedHashMap<>(person(map(certs.get("subjectInfo"))));
        signer.put("serialNumber", str(map(s.get("signerId")).get("subjectSerialNumber")));
        signer.put("signingTime", str(s.get("signingTime")));
        signers.add(signer);
      }
    }
    return new Result(200, Map.of("pkcs7", stampedPkcs7, "signers", signers));
  }

  /** Checks that e-imzo-server and its VPN tunnel answer. */
  public Result health() {
    var ping = call("GET", "/ping", "", null);
    var info = call("GET", "/info", "", null);
    var body = new LinkedHashMap<String, Object>();
    body.put("ok", true);
    body.put("version", info.get("version"));
    body.put("vpnKey", ping.get("vpnKeyInfo"));
    return new Result(200, body);
  }
}
