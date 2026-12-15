<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/order-reservations.php';

releaseExpiredOrderReservations($pdo);

$slug = trim($_GET['slug'] ?? '');

if ($slug === '') {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'شناسه محصول ارسال نشده است.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $stmt = $pdo->prepare(
        'SELECT p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
                p.name, p.slug, p.description, p.price, p.created_at
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         WHERE p.slug = :slug AND p.is_active = 1 AND c.is_active = 1
         LIMIT 1'
    );
    $stmt->execute(['slug' => $slug]);
    $product = $stmt->fetch();

    if (!$product) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'محصول موردنظر پیدا نشد.',
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $imagesStmt = $pdo->prepare(
        'SELECT id, image, sort_order, is_primary
         FROM product_images
         WHERE product_id = :product_id
         ORDER BY is_primary DESC, sort_order ASC, id ASC'
    );
    $imagesStmt->execute(['product_id' => $product['id']]);
    $product['images'] = $imagesStmt->fetchAll();

    $variantsStmt = $pdo->prepare(
        'SELECT id, sku, size, color_name, color_hex, stock, reserved_stock
         FROM product_variants
         WHERE product_id = :product_id AND is_active = 1
         ORDER BY size ASC, color_name ASC'
    );
    $variantsStmt->execute(['product_id' => $product['id']]);
    $product['variants'] = $variantsStmt->fetchAll();

    echo json_encode([
        'success' => true,
        'data' => $product,
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $exception) {
    error_log('Product API error: ' . $exception->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'دریافت اطلاعات محصول با خطا مواجه شد.',
    ], JSON_UNESCAPED_UNICODE);
}
