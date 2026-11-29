"""E-IMZO endpoints. CSRF is off for these JSON endpoints in the example; in your app keep
Django's CSRF protection on and send the csrftoken header from the frontend."""

import json
from functools import wraps

from django.conf import settings
from django.http import HttpRequest, HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from .eimzo import FRONTEND_ROUTES, EimzoServer, EimzoUnavailable, Result, error

eimzo = EimzoServer(settings.IMZO_SERVER_URL, settings.IMZO_HOST)


def client_ip(request: HttpRequest) -> str:
    # Behind nginx, trust X-Real-IP only from the proxy on this machine.
    remote = request.META.get("REMOTE_ADDR", "")
    if remote in {"127.0.0.1", "::1"}:
        return request.META.get("HTTP_X_REAL_IP", remote)
    return remote


def json_body(request: HttpRequest) -> dict:
    try:
        body = json.loads(request.body or b"{}")
    except ValueError:
        return {}
    return body if isinstance(body, dict) else {}


def endpoint(view):
    """Turn a Result into JSON and an infrastructure failure into 503, never "invalid signature"."""

    @wraps(view)
    def wrapper(request: HttpRequest, *args, **kwargs) -> HttpResponse:
        try:
            result: Result = view(request, *args, **kwargs)
        except EimzoUnavailable as e:
            result = error(503, "NETWORK", str(e))
        return JsonResponse(result.body, status=result.status)

    return csrf_exempt(wrapper)


# 1. Browser-facing e-imzo-server routes; anything outside the allowlist is a 404.
@csrf_exempt
@require_http_methods(["GET", "POST"])
def frontend(request: HttpRequest, rest: str) -> HttpResponse:
    path = f"/frontend/{rest}"
    if path not in FRONTEND_ROUTES:
        return HttpResponse("Not found", status=404)
    status, text = eimzo.proxy(request.method, path, client_ip(request), request.body.decode())
    response = HttpResponse(text, status=status, content_type="application/json")
    response["Cache-Control"] = "no-store"
    return response


# 2. Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge.
@endpoint
@require_POST
def login(request: HttpRequest) -> Result:
    result = eimzo.login(request.body.decode(), client_ip(request))
    # if result.status == 200: request.session["user"] = result.body["user"]   ← your session here
    return result


# 3. Login with the E-IMZO mobile app (ID card): the body is {"documentId": "..."}.
@endpoint
@require_POST
def mobile(request: HttpRequest) -> Result:
    return eimzo.mobile_login(str(json_body(request).get("documentId", "")), client_ip(request))


# 4. Verify a signed document: timestamp, verify, compare the signed bytes.
@endpoint
@require_POST
def verify(request: HttpRequest) -> Result:
    body = json_body(request)
    return eimzo.verify_document(body.get("document", ""), body.get("pkcs7", ""), client_ip(request))


@endpoint
@require_GET
def health(_request: HttpRequest) -> Result:
    return eimzo.health()
