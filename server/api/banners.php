<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'متد درخواست مجاز نیست.'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $stmt = $pdo->query(
        'SELECT id, image, link, sort_order
         FROM banners
         WHERE is_active = 1
         ORDER BY sort_order ASC, id DESC'
    );
    echo json_encode(['success' => true, 'data' => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
} catch (Throwable $exception) {
    error_log('Banners API error: ' . $exception->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'دریافت بنرها با خطا مواجه شد.'], JSON_UNESCAPED_UNICODE);
}
