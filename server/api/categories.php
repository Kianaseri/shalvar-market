<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

try {
    $stmt = $pdo->query(
        "SELECT id, parent_id, name, slug, image, sort_order
         FROM categories
         WHERE is_active = 1
           AND parent_id IS NULL
           AND slug IN ('pants', 'clothing')
         ORDER BY sort_order ASC, id ASC"
    );

    echo json_encode([
        'success' => true,
        'data' => $stmt->fetchAll(),
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $exception) {
    error_log('Categories API error: ' . $exception->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'دریافت دسته‌بندی‌ها با خطا مواجه شد.',
    ], JSON_UNESCAPED_UNICODE);
}
