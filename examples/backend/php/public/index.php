<?php

/**
 * E-IMZO login and document verification in plain PHP (any framework or none).
 * Dev:  php -S 127.0.0.1:3000 public/index.php
 * Prod: point nginx/Apache at public/ with all requests routed to index.php.
 */

declare(strict_types=1);

require __DIR__ . '/../src/EimzoServer.php';

use ImzoKit\Example\EimzoServer;

$eimzo = new EimzoServer(
    getenv('IMZO_SERVER_URL') ?: 'http://127.0.0.1:8080',
    getenv('IMZO_HOST') ?: 'localhost',
);

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$body = (string) file_get_contents('php://input');

// Behind nginx, trust X-Real-IP only from the proxy on this machine.
$remote = $_SERVER['REMOTE_ADDR'] ?? '';
$ip = in_array($remote, ['127.0.0.1', '::1'], true) ? ($_SERVER['HTTP_X_REAL_IP'] ?? $remote) : $remote;

$json = static function (array $result): void {
    [$status, $payload] = $result;
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
};
$input = static fn (): array => is_array($data = json_decode($body, true)) ? $data : [];

// 1. Browser-facing e-imzo-server routes; anything outside the allowlist is a 404.
if (str_starts_with($path, '/frontend/')) {
    try {
        $out = $eimzo->proxy($method, $path, $ip, $body);
    } catch (Throwable $e) {
        $out = [503, '{"status":-1,"message":"e-imzo-server is unavailable"}'];
    }
    if ($out === null) {
        http_response_code(404);
        exit('Not found');
    }
    http_response_code($out[0]);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    exit($out[1]);
}

match ("{$method} {$path}") {
    // 2. Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge.
    //    On 200 start your session here: $_SESSION['user'] = $result[1]['user'];
    'POST /api/auth/login' => $json($eimzo->login($body, $ip)),
    // 3. Login with the E-IMZO mobile app (ID card): the body is {"documentId": "..."}.
    'POST /api/auth/mobile' => $json($eimzo->mobileLogin((string) ($input()['documentId'] ?? ''), $ip)),
    // 4. Verify a signed document: timestamp, verify, compare the signed bytes.
    'POST /api/documents/verify' => $json($eimzo->verifyDocument(
        (string) ($input()['document'] ?? ''),
        (string) ($input()['pkcs7'] ?? ''),
        $ip,
    )),
    'GET /api/health' => $json($eimzo->health()),
    default => $json([404, ['error' => ['code' => 'NOT_FOUND', 'message' => 'Not found']]]),
};
