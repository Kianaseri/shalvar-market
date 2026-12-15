<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/admin-auth.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');

    adminSendResponse(405, [
        'success' => false,
        'message' => 'متد درخواست مجاز نیست.',
    ]);
}

adminStartSession();

$admin = adminRequireAuthenticated();

adminSendResponse(200, [
    'success' => true,
    'data' => [
        'admin' => $admin,
        'csrfToken' => adminCreateCsrfToken(),
    ],
]);
