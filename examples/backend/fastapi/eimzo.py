"""A small async client for e-imzo-server (https://github.com/qo0p/e-imzo-doc).

Rules that are easy to get wrong, all handled here:
- every /backend/* call carries Host (your domain) and X-Real-IP (the user's IP);
- bodies are raw Base64 or form-urlencoded, never JSON;
- status 1 is success, a known negative status is a rejected signature, anything else
  (-1, HTTP errors, timeouts) is an infrastructure failure and must not look like "invalid".
"""

from __future__ import annotations

import base64
import hmac
from urllib.parse import quote
from dataclasses import dataclass
from typing import Any

import httpx

FRONTEND_ROUTES = {
    "/frontend/challenge",
    "/frontend/timestamp/pkcs7",
    "/frontend/mobile/auth",
    "/frontend/mobile/sign",
    "/frontend/mobile/status",
    "/frontend/mobile/upload",
}

# Statuses that mean "the user's signature is not acceptable"; others are our problem (503).
REJECTED = {
    "auth": {-5, -10, -11, -12, -20, -24, -25},
    "verify": {-10, -11, -12, -21, -22, -23, -24, -25},
    "mobile": {-2, -4, -5, -6, -7, -9, -99},
}

OID_PINFL = "1.2.860.3.16.1.2"
OID_TIN_LEGAL = "1.2.860.3.16.1.1"


class EimzoUnavailable(Exception):
    """e-imzo-server is unreachable or answered something unexpected."""


@dataclass
class Result:
    status: int
    body: dict[str, Any]


def error(status: int, code: str, message: str) -> Result:
    return Result(status, {"error": {"code": code, "message": message}})


def person(subject: dict[str, str]) -> dict[str, str | None]:
    fields = {k.upper(): v for k, v in (subject or {}).items()}
    return {
        "name": fields.get("CN", ""),
        "pinfl": fields.get(OID_PINFL),
        "tin": fields.get("UID"),
        "organizationTin": fields.get(OID_TIN_LEGAL),
        "organization": fields.get("O"),
        "title": fields.get("T"),
    }


class EimzoServer:
    def __init__(self, base_url: str, host: str, timeout: float = 15.0) -> None:
        self.base_url = base_url.rstrip("/")
        self.host = host
        self.http = httpx.AsyncClient(timeout=timeout)

    async def call(self, method: str, path: str, user_ip: str = "", body: str | None = None) -> dict[str, Any]:
        headers = {"Host": self.host, "Accept": "application/json"}
        if user_ip:
            headers["X-Real-IP"] = user_ip
        if body:
            headers["Content-Type"] = "application/x-www-form-urlencoded"
        try:
            response = await self.http.request(method, self.base_url + path, content=body, headers=headers)
        except httpx.HTTPError as e:
            raise EimzoUnavailable(f"e-imzo-server {path}: {e}") from e
        if response.status_code != 200:
            raise EimzoUnavailable(f"e-imzo-server {path}: HTTP {response.status_code}")
        try:
            return response.json()
        except ValueError as e:
            raise EimzoUnavailable(f"e-imzo-server {path}: reply is not JSON") from e

    async def proxy(self, method: str, path: str, user_ip: str, body: str) -> tuple[int, str]:
        """Forward an allowlisted /frontend/* call; returns (HTTP status, JSON text)."""
        headers = {"Host": self.host, "X-Real-IP": user_ip, "Accept": "application/json"}
        if body:
            headers["Content-Type"] = "application/x-www-form-urlencoded"
        response = await self.http.request(method, self.base_url + path, content=body or None, headers=headers)
        return response.status_code, response.text

    @staticmethod
    def outcome(reply: dict[str, Any], kind: str, rejected_http: int) -> Result | None:
        """None when status is 1, otherwise the error Result to send back."""
        status = reply.get("status")
        if status == 1:
            return None
        message = reply.get("message") or f"e-imzo-server status {status}"
        if status in REJECTED[kind]:
            return error(rejected_http, f"STATUS_{status}", message)
        return error(503, f"STATUS_{status}", message)

    # Endpoint logic of the example contract (see examples/README.md).

    async def login(self, pkcs7: str, user_ip: str) -> Result:
        if not pkcs7.strip():
            return error(400, "BAD_REQUEST", "Send the PKCS#7 of the challenge as the body")
        reply = await self.call("POST", "/backend/auth", user_ip, pkcs7.strip())
        if failed := self.outcome(reply, "auth", 401):
            return failed
        return Result(200, {"user": person(reply["subjectCertificateInfo"]["subjectName"])})

    async def mobile_login(self, document_id: str, user_ip: str) -> Result:
        if not document_id:
            return error(400, "BAD_REQUEST", "documentId is required")
        reply = await self.call("GET", f"/backend/mobile/authenticate/{quote(document_id, safe='')}", user_ip)
        if failed := self.outcome(reply, "mobile", 401):
            return failed
        return Result(200, {"user": person(reply["subjectCertificateInfo"]["subjectName"])})

    async def verify_document(self, document: str, pkcs7: str, user_ip: str) -> Result:
        """Timestamp, verify, then check the PKCS#7 signs exactly `document` (Base64).
        In a real app take the expected bytes from your own storage, not from the client."""
        if not document or not pkcs7:
            return error(400, "BAD_REQUEST", "document and pkcs7 (Base64) are required")
        stamped = await self.call("POST", "/frontend/timestamp/pkcs7", user_ip, pkcs7)
        if stamped.get("status") != 1:
            raise EimzoUnavailable(f"timestamp: {stamped.get('message') or stamped.get('status')}")
        reply = await self.call("POST", "/backend/pkcs7/verify/attached", user_ip, stamped["pkcs7b64"])
        if failed := self.outcome(reply, "verify", 400):
            return failed
        info = reply["pkcs7Info"]
        if not hmac.compare_digest(base64.b64decode(document), base64.b64decode(info.get("documentBase64", ""))):
            return error(400, "DOCUMENT_MISMATCH", "The signature covers a different document")
        signers = [
            {
                **person((s.get("certificate") or [{}])[0].get("subjectInfo", {})),
                "serialNumber": s["signerId"]["subjectSerialNumber"],
                "signingTime": s.get("signingTime"),
            }
            for s in info["signers"]
        ]
        return Result(200, {"pkcs7": stamped["pkcs7b64"], "signers": signers})

    async def health(self) -> Result:
        ping = await self.call("GET", "/ping")
        info = await self.call("GET", "/info")
        return Result(200, {"ok": True, "version": info.get("version"), "vpnKey": ping.get("vpnKeyInfo")})
