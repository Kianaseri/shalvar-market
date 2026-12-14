<?php
// Copy this file to config.php and adjust the values for your local environment.
return [
    'db' => [
        'host' => '127.0.0.1',
        'port' => 3306,
        'name' => 'shalvar_market',
        'username' => 'root',
        'password' => '',
        'charset' => 'utf8mb4',
    ],
    // React/Vite development origins. Add your production domain before deployment.
    'allowed_origins' => [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ],
];
