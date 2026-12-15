<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/admin-auth.php';
require_once __DIR__ . '/../config/order-reservations.php';

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

adminStartSession();
$admin = adminRequireAuthenticated();

function adminReadJson(): array
{
    try {
        $data = json_decode(
            file_get_contents('php://input'),
            true,
            512,
            JSON_THROW_ON_ERROR
        );
    } catch (JsonException $exception) {
        adminSendResponse(400, [
            'success' => false,
            'message' => 'اطلاعات ارسالی معتبر نیست.',
        ]);
    }

    if (!is_array($data)) {
        adminSendResponse(400, [
            'success' => false,
            'message' => 'ساختار اطلاعات ارسالی معتبر نیست.',
        ]);
    }

    return $data;
}

function adminRequireCsrfForWrite(string $method): void
{
    if ($method !== 'GET' && $method !== 'HEAD') {
        adminVerifyCsrfToken();
    }
}

function adminReleaseExpiredReservations(PDO $pdo): int
{
    return releaseExpiredOrderReservations($pdo);
}

function adminValidatePositiveId(mixed $value): int
{
    $id = filter_var($value, FILTER_VALIDATE_INT);

    if (!$id || $id < 1) {
        adminSendResponse(422, [
            'success' => false,
            'message' => 'شناسه ارسال‌شده معتبر نیست.',
        ]);
    }

    return $id;
}
