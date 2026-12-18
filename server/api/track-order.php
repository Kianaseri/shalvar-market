<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'متد درخواست مجاز نیست.'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $input = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
} catch (JsonException $exception) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'اطلاعات ارسالی معتبر نیست.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$orderCode = trim(is_string($input['orderCode'] ?? null) ? $input['orderCode'] : '');
$phone = trim(is_string($input['phone'] ?? null) ? $input['phone'] : '');

if ($orderCode === '' || !preg_match('/^09[0-9]{9}$/', $phone)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'کد پیگیری یا شماره موبایل معتبر نیست.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$stmt = $pdo->prepare(
    'SELECT public_code, status, created_at
     FROM orders
     WHERE public_code = :code AND customer_phone = :phone
     LIMIT 1'
);
$stmt->execute(['code' => $orderCode, 'phone' => $phone]);
$order = $stmt->fetch();

if (!$order) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'سفارشی با این کد پیگیری و شماره موبایل پیدا نشد.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$labels = [
    'awaiting_shipping' => 'در انتظار تعیین هزینه ارسال',
    'pending_payment' => 'در انتظار پرداخت',
    'paid' => 'پرداخت شده',
    'processing' => 'در حال آماده‌سازی',
    'shipped' => 'ارسال شده',
    'delivered' => 'تحویل داده شده',
    'cancelled' => 'لغو شده',
];

echo json_encode([
    'success' => true,
    'data' => [
        'status' => $order['status'],
        'statusLabel' => $labels[$order['status']] ?? 'نامشخص',
        'createdAt' => date('Y/m/d H:i', strtotime($order['created_at'])),
    ],
], JSON_UNESCAPED_UNICODE);
