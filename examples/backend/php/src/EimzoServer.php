<?php

declare(strict_types=1);

namespace ImzoKit\Example;

use RuntimeException;

/** e-imzo-server is unreachable or answered something unexpected: HTTP 503, never "invalid". */
final class EimzoUnavailable extends RuntimeException
{
}

/**
 * Framework-neutral e-imzo-server client and endpoint logic (plain PHP 8.2+, ext-curl).
 * Every method of the example contract returns [httpStatus, jsonBody].
 *
 * Easy to get wrong, all handled here:
 *  - every /backend/* call carries Host (your domain) and X-Real-IP (the user's IP);
 *  - bodies are raw Base64 or form-urlencoded, never JSON;
 *  - status 1 is success, a known negative status is a rejected signature,
 *    anything else (-1, HTTP errors, timeouts) is an infrastructure failure.
 */
final class EimzoServer
{
    public const FRONTEND_ROUTES = [
        '/frontend/challenge',
        '/frontend/timestamp/pkcs7',
        '/frontend/mobile/auth',
        '/frontend/mobile/sign',
        '/frontend/mobile/status',
        '/frontend/mobile/upload',
    ];

    private const REJECTED = [
        'auth' => [-5, -10, -11, -12, -20, -24, -25],
        'verify' => [-10, -11, -12, -21, -22, -23, -24, -25],
        'mobile' => [-2, -4, -5, -6, -7, -9, -99],
    ];

    private const OID_PINFL = '1.2.860.3.16.1.2';
    private const OID_TIN_LEGAL = '1.2.860.3.16.1.1';

    public function __construct(
        private readonly string $baseUrl,
        /** Your site's domain, as registered for your E-IMZO API key. */
        private readonly string $host,
        private readonly int $timeoutSeconds = 15,
    ) {
    }

    /** @return array{0: int, 1: string} HTTP status and raw body */
    public function request(string $method, string $path, string $userIp = '', ?string $body = null): array
    {
        $headers = ['Host: ' . $this->host, 'Accept: application/json'];
        if ($userIp !== '') {
            $headers[] = 'X-Real-IP: ' . $userIp;
        }
        if ($body !== null && $body !== '') {
            $headers[] = 'Content-Type: application/x-www-form-urlencoded';
        }
        $curl = curl_init(rtrim($this->baseUrl, '/') . $path);
        curl_setopt_array($curl, [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeoutSeconds,
        ]);
        if ($body !== null && $body !== '') {
            curl_setopt($curl, CURLOPT_POSTFIELDS, $body);
        }
        $text = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $failure = curl_error($curl);
        if ($text === false) {
            throw new EimzoUnavailable("e-imzo-server {$path}: {$failure}");
        }
        return [$status, (string) $text];
    }

    /** @return array<string, mixed> */
    private function call(string $method, string $path, string $userIp = '', ?string $body = null): array
    {
        [$status, $text] = $this->request($method, $path, $userIp, $body);
        if ($status !== 200) {
            throw new EimzoUnavailable("e-imzo-server {$path}: HTTP {$status}");
        }
        $reply = json_decode($text, true);
        if (!is_array($reply)) {
            throw new EimzoUnavailable("e-imzo-server {$path}: reply is not JSON");
        }
        return $reply;
    }

    /** @return array{0: int, 1: array<string, mixed>} */
    private static function error(int $status, string $code, string $message): array
    {
        return [$status, ['error' => ['code' => $code, 'message' => $message]]];
    }

    /** @return array{0: int, 1: array<string, mixed>}|null null when status is 1 */
    private static function outcome(array $reply, string $kind, int $rejectedHttp): ?array
    {
        $status = $reply['status'] ?? null;
        if ($status === 1) {
            return null;
        }
        $message = ($reply['message'] ?? '') ?: "e-imzo-server status {$status}";
        $http = in_array($status, self::REJECTED[$kind], true) ? $rejectedHttp : 503;
        return self::error($http, "STATUS_{$status}", $message);
    }

    /** @return array<string, string|null> */
    public static function person(array $subject): array
    {
        $fields = array_change_key_case($subject, CASE_UPPER);
        return [
            'name' => $fields['CN'] ?? '',
            'pinfl' => $fields[self::OID_PINFL] ?? null,
            'tin' => $fields['UID'] ?? null,
            'organizationTin' => $fields[self::OID_TIN_LEGAL] ?? null,
            'organization' => $fields['O'] ?? null,
            'title' => $fields['T'] ?? null,
        ];
    }

    /** @return array{0: int, 1: string}|null null when the route is not allowlisted (send 404) */
    public function proxy(string $method, string $path, string $userIp, string $body): ?array
    {
        if (!in_array($path, self::FRONTEND_ROUTES, true) || !in_array($method, ['GET', 'POST'], true)) {
            return null;
        }
        return $this->request($method, $path, $userIp, $body);
    }

    /** Login with a key from E-IMZO desktop: $pkcs7 is the signed challenge. */
    public function login(string $pkcs7, string $userIp): array
    {
        return $this->guard(function () use ($pkcs7, $userIp) {
            if (trim($pkcs7) === '') {
                return self::error(400, 'BAD_REQUEST', 'Send the PKCS#7 of the challenge as the body');
            }
            $reply = $this->call('POST', '/backend/auth', $userIp, trim($pkcs7));
            return self::outcome($reply, 'auth', 401)
                ?? [200, ['user' => self::person($reply['subjectCertificateInfo']['subjectName'] ?? [])]];
        });
    }

    /** Login with the E-IMZO mobile app (ID card). */
    public function mobileLogin(string $documentId, string $userIp): array
    {
        return $this->guard(function () use ($documentId, $userIp) {
            if ($documentId === '') {
                return self::error(400, 'BAD_REQUEST', 'documentId is required');
            }
            $reply = $this->call('GET', '/backend/mobile/authenticate/' . rawurlencode($documentId), $userIp);
            return self::outcome($reply, 'mobile', 401)
                ?? [200, ['user' => self::person($reply['subjectCertificateInfo']['subjectName'] ?? [])]];
        });
    }

    /**
     * Timestamp, verify, then check the PKCS#7 signs exactly $document (Base64).
     * In a real app take the expected bytes from your own storage, not from the client.
     */
    public function verifyDocument(string $document, string $pkcs7, string $userIp): array
    {
        return $this->guard(function () use ($document, $pkcs7, $userIp) {
            if ($document === '' || $pkcs7 === '') {
                return self::error(400, 'BAD_REQUEST', 'document and pkcs7 (Base64) are required');
            }
            $stamped = $this->call('POST', '/frontend/timestamp/pkcs7', $userIp, $pkcs7);
            if (($stamped['status'] ?? null) !== 1) {
                throw new EimzoUnavailable('timestamp: ' . ($stamped['message'] ?? $stamped['status'] ?? '?'));
            }
            $reply = $this->call('POST', '/backend/pkcs7/verify/attached', $userIp, $stamped['pkcs7b64']);
            if ($failed = self::outcome($reply, 'verify', 400)) {
                return $failed;
            }
            $info = $reply['pkcs7Info'];
            $signed = base64_decode($info['documentBase64'] ?? '', true);
            if ($signed === false || !hash_equals($signed, (string) base64_decode($document, true))) {
                return self::error(400, 'DOCUMENT_MISMATCH', 'The signature covers a different document');
            }
            $signers = array_map(fn (array $s) => [
                ...self::person($s['certificate'][0]['subjectInfo'] ?? []),
                'serialNumber' => $s['signerId']['subjectSerialNumber'] ?? '',
                'signingTime' => $s['signingTime'] ?? null,
            ], $info['signers'] ?? []);
            return [200, ['pkcs7' => $stamped['pkcs7b64'], 'signers' => $signers]];
        });
    }

    public function health(): array
    {
        return $this->guard(function () {
            $ping = $this->call('GET', '/ping');
            $info = $this->call('GET', '/info');
            return [200, ['ok' => true, 'version' => $info['version'] ?? null, 'vpnKey' => $ping['vpnKeyInfo'] ?? null]];
        });
    }

    /** Infrastructure failures become 503, never "invalid signature". */
    private function guard(callable $run): array
    {
        try {
            return $run();
        } catch (EimzoUnavailable $e) {
            return self::error(503, 'NETWORK', $e->getMessage());
        }
    }
}
