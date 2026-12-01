<?php // routes/eimzo.php — EimzoServer.php is one framework-neutral file

Route::post('/api/auth/login', function (Request $request, EimzoServer $eimzo) {
    [$status, $body] = $eimzo->login($request->getContent(), $request->ip());
    return response()->json($body, $status); // 200 · 400 · 401 · 503
});
