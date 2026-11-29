<?php

return [
    // e-imzo-server on your private network.
    'server_url' => env('IMZO_SERVER_URL', 'http://127.0.0.1:8080'),
    // Your site's domain, exactly as registered for your E-IMZO API key.
    'host' => env('IMZO_HOST', 'localhost'),
];
