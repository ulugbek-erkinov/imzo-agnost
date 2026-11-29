"""E-IMZO login and document verification with FastAPI. Run: python main.py"""

import os

import uvicorn
from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse

from eimzo import FRONTEND_ROUTES, EimzoServer, EimzoUnavailable, error

IMZO_SERVER_URL = os.environ.get("IMZO_SERVER_URL", "http://127.0.0.1:8080")
IMZO_HOST = os.environ.get("IMZO_HOST", "localhost")  # your domain, as registered for your API key
PORT = int(os.environ.get("PORT", "3000"))

eimzo = EimzoServer(IMZO_SERVER_URL, IMZO_HOST)
app = FastAPI(title="ImzoKit FastAPI example")


def ip(request: Request) -> str:
    # With proxy_headers below, uvicorn puts X-Forwarded-For from 127.0.0.1 here.
    return request.client.host if request.client else ""


async def json_body(request: Request) -> dict:
    try:
        body = await request.json()
    except ValueError:
        return {}
    return body if isinstance(body, dict) else {}


def send(result) -> JSONResponse:
    return JSONResponse(result.body, status_code=result.status)


@app.exception_handler(EimzoUnavailable)
async def unavailable(_request: Request, exc: EimzoUnavailable) -> JSONResponse:
    # Infrastructure failure: 503, never "invalid signature".
    return send(error(503, "NETWORK", str(exc)))


# 1. Browser-facing e-imzo-server routes; anything outside the allowlist is a 404.
@app.api_route("/frontend/{rest:path}", methods=["GET", "POST"])
async def frontend(rest: str, request: Request) -> Response:
    path = f"/frontend/{rest}"
    if path not in FRONTEND_ROUTES:
        return Response("Not found", status_code=404)
    status, text = await eimzo.proxy(request.method, path, ip(request), (await request.body()).decode())
    return Response(text, status_code=status, media_type="application/json", headers={"Cache-Control": "no-store"})


# 2. Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge.
@app.post("/api/auth/login")
async def login(request: Request) -> JSONResponse:
    result = await eimzo.login((await request.body()).decode(), ip(request))
    # if result.status == 200: request.session["user"] = result.body["user"]   ← your session here
    return send(result)


# 3. Login with the E-IMZO mobile app (ID card): the body is {"documentId": "..."}.
@app.post("/api/auth/mobile")
async def mobile(request: Request) -> JSONResponse:
    body = await json_body(request)
    return send(await eimzo.mobile_login(str(body.get("documentId", "")), ip(request)))


# 4. Verify a signed document: timestamp, verify, compare the signed bytes.
@app.post("/api/documents/verify")
async def verify(request: Request) -> JSONResponse:
    body = await json_body(request)
    return send(await eimzo.verify_document(body.get("document", ""), body.get("pkcs7", ""), ip(request)))


@app.get("/api/health")
async def health() -> JSONResponse:
    return send(await eimzo.health())


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=PORT, proxy_headers=True, forwarded_allow_ips="127.0.0.1")
