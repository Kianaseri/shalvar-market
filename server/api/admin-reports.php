<?php
declare(strict_types=1);

require_once __DIR__ . '/admin-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    adminSendResponse(405, ['success' => false, 'message' => 'متد درخواست مجاز نیست.']);
}

try {
    $from = trim(is_string($_GET['from'] ?? null) ? $_GET['from'] : date('Y-m-01'));
    $to = trim(is_string($_GET['to'] ?? null) ? $_GET['to'] : date('Y-m-d'));
    $datePattern = '/^\d{4}-\d{2}-\d{2}$/';

    if (!preg_match($datePattern, $from) || !preg_match($datePattern, $to) || $from > $to) {
        adminSendResponse(422, ['success' => false, 'message' => 'بازه زمانی گزارش معتبر نیست.']);
    }

    $params = ['from' => $from, 'to' => $to];
    $summary = $pdo->prepare(
        "SELECT COUNT(*) AS orders_count,
                SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count,
                SUM(CASE WHEN status IN ('paid','processing','shipped','delivered') THEN 1 ELSE 0 END) AS paid_orders_count,
                COALESCE(SUM(CASE WHEN status IN ('paid','processing','shipped','delivered')
                    THEN COALESCE(total, subtotal) ELSE 0 END), 0) AS revenue,
                COALESCE(AVG(CASE WHEN status IN ('paid','processing','shipped','delivered')
                    THEN COALESCE(total, subtotal) END), 0) AS average_order_value
         FROM orders
         WHERE DATE(created_at) BETWEEN :from AND :to"
    );
    $summary->execute($params);

    $daily = $pdo->prepare(
        "SELECT DATE(created_at) AS sale_date,
                COUNT(*) AS orders_count,
                SUM(CASE WHEN status IN ('paid','processing','shipped','delivered')
                    THEN COALESCE(total, subtotal) ELSE 0 END) AS revenue
         FROM orders
         WHERE DATE(created_at) BETWEEN :from AND :to
         GROUP BY DATE(created_at)
         ORDER BY sale_date ASC"
    );
    $daily->execute($params);

    $topProducts = $pdo->prepare(
        "SELECT oi.product_name, SUM(oi.quantity) AS quantity,
                SUM(oi.unit_price * oi.quantity) AS gross_sales
         FROM order_items oi
         INNER JOIN orders o ON o.id = oi.order_id
         WHERE DATE(o.created_at) BETWEEN :from AND :to
           AND o.status IN ('paid','processing','shipped','delivered')
         GROUP BY oi.product_name
         ORDER BY quantity DESC, gross_sales DESC
         LIMIT 10"
    );
    $topProducts->execute($params);

    $statuses = $pdo->prepare(
        'SELECT status, COUNT(*) AS count
         FROM orders
         WHERE DATE(created_at) BETWEEN :from AND :to
         GROUP BY status ORDER BY count DESC'
    );
    $statuses->execute($params);

    adminSendResponse(200, [
        'success' => true,
        'data' => [
            'from' => $from,
            'to' => $to,
            'summary' => $summary->fetch(),
            'daily' => $daily->fetchAll(),
            'topProducts' => $topProducts->fetchAll(),
            'statuses' => $statuses->fetchAll(),
        ],
    ]);
} catch (Throwable $exception) {
    error_log('Admin reports API error: ' . $exception->getMessage());
    adminSendResponse(500, ['success' => false, 'message' => 'تهیه گزارش با خطا مواجه شد.']);
}
