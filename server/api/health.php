<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

echo json_encode([
    'success' => true,
    'message' => 'Shalvar Market API is running.',
    'database' => 'connected',
], JSON_UNESCAPED_UNICODE);
