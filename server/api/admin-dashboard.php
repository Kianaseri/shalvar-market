<?php
declare(strict_types=1);

require_once __DIR__ . '/admin-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    adminSendResponse(405, ['success' => false, 'message' => 'متد درخواست مجاز نیست.']);
}

try {
    adminReleaseExpiredReservations($pdo);

    $summary = $pdo->query(
        "SELECT
            (SELECT COUNT(*) FROM products) AS products_count,
            (SELECT COUNT(*) FROM products WHERE is_active = 1) AS active_products_count,
            (SELECT COUNT(*) FROM categories) AS categories_count,
            (SELECT COUNT(*) FROM orders) AS orders_count,
            (SELECT COUNT(*) FROM orders WHERE status IN ('awaiting_shipping','pending_payment')) AS pending_orders_count,
            (SELECT COUNT(*) FROM orders WHERE status = 'delivered') AS delivered_orders_count,
            (SELECT COUNT(DISTINCT customer_phone) FROM orders) AS customers_count,
            (SELECT COALESCE(SUM(COALESCE(total, subtotal)), 0)
             FROM orders
             WHERE status IN ('paid','processing','shipped','delivered')) AS revenue,
            (SELECT COUNT(*) FROM product_variants
             WHERE is_active = 1 AND (stock - reserved_stock) <= 5) AS low_stock_count"
    )->fetch();

    $recentOrders = $pdo->query(
        'SELECT id, public_code, customer_name, customer_phone, status,
                COALESCE(total, subtotal) AS total, created_at
         FROM orders
         ORDER BY created_at DESC, id DESC
         LIMIT 8'
    )->fetchAll();

    $topProducts = $pdo->query(
        "SELECT oi.product_name, SUM(oi.quantity) AS quantity,
                SUM(oi.unit_price * oi.quantity) AS revenue
         FROM order_items oi
         INNER JOIN orders o ON o.id = oi.order_id
         WHERE o.status IN ('paid','processing','shipped','delivered')
         GROUP BY oi.product_name
         ORDER BY quantity DESC, revenue DESC
         LIMIT 5"
    )->fetchAll();

    $sales = $pdo->query(
        "SELECT DATE(created_at) AS sale_date,
                SUM(COALESCE(total, subtotal)) AS amount,
                COUNT(*) AS orders_count
         FROM orders
         WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
           AND status IN ('paid','processing','shipped','delivered')
         GROUP BY DATE(created_at)
         ORDER BY sale_date ASC"
    )->fetchAll();

    adminSendResponse(200, [
        'success' => true,
        'data' => [
            'summary' => $summary,
            'recentOrders' => $recentOrders,
            'topProducts' => $topProducts,
            'sales' => $sales,
        ],
    ]);
} catch (Throwable $exception) {
    error_log('Admin dashboard error: ' . $exception->getMessage());
    adminSendResponse(500, [
        'success' => false,
        'message' => 'دریافت اطلاعات داشبورد با خطا مواجه شد.',
    ]);
}
