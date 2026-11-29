<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use ImzoKit\Example\EimzoServer;
use Throwable;

final class EimzoController
{
    public function __construct(private readonly EimzoServer $eimzo)
    {
    }

    /** Browser-facing e-imzo-server routes; anything outside the allowlist is a 404. */
    public function frontend(Request $request, string $rest): Response
    {
        try {
            $out = $this->eimzo->proxy($request->method(), "/frontend/{$rest}", $request->ip() ?? '', $request->getContent());
        } catch (Throwable) {
            $out = [503, '{"status":-1,"message":"e-imzo-server is unavailable"}'];
        }
        abort_if($out === null, 404);

        return response($out[1], $out[0])
            ->header('Content-Type', 'application/json; charset=utf-8')
            ->header('Cache-Control', 'no-store');
    }

    /** Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge. */
    public function login(Request $request): JsonResponse
    {
        [$status, $body] = $this->eimzo->login($request->getContent(), $request->ip() ?? '');
        // if ($status === 200) { Auth::login(User::firstOrCreate(['pinfl' => $body['user']['pinfl']], ...)); }
        return response()->json($body, $status);
    }

    /** Login with the E-IMZO mobile app (ID card): the body is {"documentId": "..."}. */
    public function mobile(Request $request): JsonResponse
    {
        [$status, $body] = $this->eimzo->mobileLogin((string) $request->json('documentId', ''), $request->ip() ?? '');
        return response()->json($body, $status);
    }

    /** Verify a signed document: timestamp, verify, compare the signed bytes. */
    public function verify(Request $request): JsonResponse
    {
        [$status, $body] = $this->eimzo->verifyDocument(
            (string) $request->json('document', ''),
            (string) $request->json('pkcs7', ''),
            $request->ip() ?? '',
        );
        return response()->json($body, $status);
    }

    public function health(): JsonResponse
    {
        [$status, $body] = $this->eimzo->health();
        return response()->json($body, $status);
    }
}
