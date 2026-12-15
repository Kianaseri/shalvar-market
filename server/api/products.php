<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/order-reservations.php';

releaseExpiredOrderReservations($pdo);

try {
    $categorySlug = trim($_GET['category'] ?? '');
    $search = trim($_GET['search'] ?? '');

    $sql = '
        SELECT
            p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
            p.name, p.slug, p.description, p.price,
            (
                SELECT pi.image
                FROM product_images pi
                WHERE pi.product_id = p.id
                ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
                LIMIT 1
            ) AS image,
            p.created_at
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id
        WHERE p.is_active = 1 AND c.is_active = 1
    ';

    $params = [];

    if ($categorySlug !== '') {
        $sql .= ' AND c.slug = :category';
        $params['category'] = $categorySlug;
    }

    if ($search !== '') {
        $sql .= ' AND (p.name LIKE :search_name OR p.description LIKE :search_description)';
        $term = '%' . $search . '%';
        $params['search_name'] = $term;
        $params['search_description'] = $term;
    }

    $sql .= ' ORDER BY p.created_at DESC, p.id DESC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    echo json_encode([
        'success' => true,
        'data' => $stmt->fetchAll(),
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $exception) {
    error_log('Products API error: ' . $exception->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'دریافت محصولات با خطا مواجه شد.',
    ], JSON_UNESCAPED_UNICODE);
}
