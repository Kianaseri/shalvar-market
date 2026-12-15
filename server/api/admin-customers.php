<?php
declare(strict_types=1);

require_once __DIR__ . '/admin-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    adminSendResponse(405, ['success' => false, 'message' => 'متد درخواست مجاز نیست.']);
}

try {
    $phone = trim(is_string($_GET['phone'] ?? null) ? $_GET['phone'] : '');
    if ($phone !== '') {
        $stmt = $pdo->prepare(
            'SELECT customer_phone, MAX(customer_name) AS customer_name,
                    COUNT(*) AS orders_count,
                    SUM(CASE WHEN status IN ("paid","processing","shipped","delivered")
                        THEN COALESCE(total, subtotal) ELSE 0 END) AS total_spent,
                    MAX(created_at) AS last_order_at
             FROM orders
             WHERE customer_phone = :phone
             GROUP BY customer_phone'
        );
        $stmt->execute(['phone' => $phone]);
        $customer = $stmt->fetch();
        if (!$customer) {
            adminSendResponse(404, ['success' => false, 'message' => 'مشتری یا سفارش مرتبط پیدا نشد.']);
        }

        $orders = $pdo->prepare(
            'SELECT id, public_code, status, COALESCE(total, subtotal) AS total, created_at
             FROM orders WHERE customer_phone = :phone
             ORDER BY created_at DESC LIMIT 100'
        );
        $orders->execute(['phone' => $phone]);
        $customer['orders'] = $orders->fetchAll();

        adminSendResponse(200, ['success' => true, 'data' => $customer]);
    }

    $search = trim(is_string($_GET['search'] ?? null) ? $_GET['search'] : '');
    $sql = 'SELECT customer_phone, MAX(customer_name) AS customer_name,
                   COUNT(*) AS orders_count,
                   SUM(CASE WHEN status IN ("paid","processing","shipped","delivered")
                       THEN COALESCE(total, subtotal) ELSE 0 END) AS total_spent,
                   MAX(created_at) AS last_order_at
            FROM orders';
    $params = [];
    if ($search !== '') {
        $sql .= ' WHERE customer_phone LIKE :search_phone OR customer_name LIKE :search_name';
        $term = '%' . $search . '%';
        $params['search_phone'] = $term;
        $params['search_name'] = $term;
    }
    $sql .= ' GROUP BY customer_phone ORDER BY last_order_at DESC LIMIT 500';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    adminSendResponse(200, ['success' => true, 'data' => $stmt->fetchAll()]);
} catch (Throwable $exception) {
    error_log('Admin customers API error: ' . $exception->getMessage());
    adminSendResponse(500, ['success' => false, 'message' => 'دریافت اطلاعات مشتریان با خطا مواجه شد.']);
}
