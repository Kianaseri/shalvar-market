<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/admin-auth.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');

    adminSendResponse(405, [
        'success' => false,
        'message' => 'متد درخواست مجاز نیست.',
    ]);
}

adminStartSession();

adminRequireAuthenticated();
adminVerifyCsrfToken();

adminDestroySession();

adminSendResponse(200, [
    'success' => true,
    'message' => 'با موفقیت از حساب مدیر خارج شدید.',
]);
