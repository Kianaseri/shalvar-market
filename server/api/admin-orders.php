<?php
declare(strict_types=1);

require_once __DIR__ . '/admin-common.php';

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if (!in_array($method, ['GET', 'PATCH'], true)) {
    header('Allow: GET, PATCH');
    adminSendResponse(405, ['success' => false, 'message' => 'متد درخواست مجاز نیست.']);
}
adminRequireCsrfForWrite($method);

try {
    adminReleaseExpiredReservations($pdo);

    if ($method === 'GET') {
        $id = isset($_GET['id']) ? adminValidatePositiveId($_GET['id']) : null;
        $status = trim(is_string($_GET['status'] ?? null) ? $_GET['status'] : '');
        $search = trim(is_string($_GET['search'] ?? null) ? $_GET['search'] : '');

        if ($id !== null) {
            $stmt = $pdo->prepare(
                'SELECT * FROM orders WHERE id = :id LIMIT 1'
            );
            $stmt->execute(['id' => $id]);
            $order = $stmt->fetch();
            if (!$order) {
                adminSendResponse(404, ['success' => false, 'message' => 'سفارش پیدا نشد.']);
            }

            $items = $pdo->prepare(
                'SELECT id, product_id, variant_id, product_name, size,
                        color_name, unit_price, quantity,
                        (unit_price * quantity) AS line_total
                 FROM order_items WHERE order_id = :id ORDER BY id ASC'
            );
            $items->execute(['id' => $id]);
            $order['items'] = $items->fetchAll();

            $payments = $pdo->prepare(
                'SELECT id, gateway, authority, reference_id, amount, status, paid_at, created_at
                 FROM payments WHERE order_id = :id ORDER BY id DESC'
            );
            $payments->execute(['id' => $id]);
            $order['payments'] = $payments->fetchAll();

            $history = $pdo->prepare(
                'SELECT h.from_status, h.to_status, h.note, h.created_at,
                        u.full_name AS admin_name
                 FROM order_status_history h
                 LEFT JOIN users u ON u.id = h.admin_id
                 WHERE h.order_id = :id
                 ORDER BY h.id DESC'
            );
            $history->execute(['id' => $id]);
            $order['history'] = $history->fetchAll();

            adminSendResponse(200, ['success' => true, 'data' => $order]);
        }

        $sql = 'SELECT id, public_code, customer_name, customer_phone, province,
                       city, status, subtotal, shipping_cost, total,
                       COALESCE(total, subtotal) AS payable_total,
                       reservation_expires_at, created_at, updated_at
                FROM orders WHERE 1 = 1';
        $params = [];
        $allowedStatuses = [
            'awaiting_shipping', 'pending_payment', 'paid',
            'processing', 'shipped', 'delivered', 'cancelled',
        ];
        if ($status !== '' && in_array($status, $allowedStatuses, true)) {
            $sql .= ' AND status = :status';
            $params['status'] = $status;
        }
        if ($search !== '') {
            $sql .= ' AND (public_code LIKE :search_code OR customer_name LIKE :search_name OR customer_phone LIKE :search_phone)';
            $term = '%' . $search . '%';
            $params['search_code'] = $term;
            $params['search_name'] = $term;
            $params['search_phone'] = $term;
        }
        $sql .= ' ORDER BY created_at DESC, id DESC LIMIT 300';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        adminSendResponse(200, ['success' => true, 'data' => $stmt->fetchAll()]);
    }

    $input = adminReadJson();
    $orderId = adminValidatePositiveId($_GET['id'] ?? null);
    $hasStatus = array_key_exists('status', $input);
    $hasShippingCost = array_key_exists('shippingCost', $input);
    $nextStatus = $input['status'] ?? null;
    $shippingCost = $hasShippingCost
        ? filter_var($input['shippingCost'], FILTER_VALIDATE_INT)
        : null;
    $note = trim(is_string($input['note'] ?? null) ? $input['note'] : '');

    $validStatuses = [
        'awaiting_shipping', 'pending_payment', 'paid',
        'processing', 'shipped', 'delivered', 'cancelled',
    ];

    if (
        (!$hasStatus && !$hasShippingCost) ||
        ($hasStatus && (!is_string($nextStatus) || !in_array($nextStatus, $validStatuses, true))) ||
        ($hasShippingCost && (!is_int($shippingCost) || $shippingCost < 0 || $shippingCost > 4294967295)) ||
        mb_strlen($note) > 500
    ) {
        adminSendResponse(422, ['success' => false, 'message' => 'اطلاعات تغییر سفارش معتبر نیست.']);
    }

    $transitions = [
        'awaiting_shipping' => ['pending_payment', 'paid', 'cancelled'],
        'pending_payment' => ['paid', 'cancelled'],
        'paid' => ['processing', 'cancelled'],
        'processing' => ['shipped', 'cancelled'],
        'shipped' => ['delivered'],
        'delivered' => [],
        'cancelled' => [],
    ];

    $pdo->beginTransaction();

    $stmt = $pdo->prepare(
        'SELECT id, status, subtotal, shipping_cost
         FROM orders WHERE id = :id FOR UPDATE'
    );
    $stmt->execute(['id' => $orderId]);
    $order = $stmt->fetch();

    if (!$order) {
        $pdo->rollBack();
        adminSendResponse(404, ['success' => false, 'message' => 'سفارش پیدا نشد.']);
    }

    $currentStatus = $order['status'];
    $statusChanged = $hasStatus && $nextStatus !== $currentStatus;

    if ($hasStatus && $statusChanged && !in_array($nextStatus, $transitions[$currentStatus] ?? [], true)) {
        $pdo->rollBack();
        adminSendResponse(409, ['success' => false, 'message' => 'این تغییر وضعیت با چرخه فعلی سفارش سازگار نیست.']);
    }

    if (
        $hasShippingCost &&
        (
            in_array($currentStatus, ['shipped', 'delivered', 'cancelled'], true) ||
            ($hasStatus && $nextStatus === 'cancelled')
        )
    ) {
        $pdo->rollBack();
        adminSendResponse(409, ['success' => false, 'message' => 'هزینه ارسال پس از ارسال یا نهایی‌شدن سفارش قابل تغییر نیست.']);
    }

    if ($hasShippingCost) {
        $finalTotal = (int) $order['subtotal'] + $shippingCost;
        if ($finalTotal > 4294967295) {
            $pdo->rollBack();
            adminSendResponse(422, ['success' => false, 'message' => 'مجموع مبلغ سفارش از محدوده مجاز بیشتر است.']);
        }
    }

    if ($statusChanged && in_array($nextStatus, ['cancelled', 'shipped'], true)) {
        $itemsStmt = $pdo->prepare(
            'SELECT oi.variant_id, oi.quantity, pv.stock, pv.size, pv.color_name,
                    p.name AS product_name
             FROM order_items oi
             INNER JOIN product_variants pv ON pv.id = oi.variant_id
             INNER JOIN products p ON p.id = pv.product_id
             WHERE oi.order_id = :order_id AND oi.variant_id IS NOT NULL
             ORDER BY oi.variant_id ASC
             FOR UPDATE'
        );
        $itemsStmt->execute(['order_id' => $orderId]);
        $items = $itemsStmt->fetchAll();

        if ($nextStatus === 'cancelled') {
            $release = $pdo->prepare(
                'UPDATE product_variants
                 SET reserved_stock = reserved_stock - :release_quantity
                 WHERE id = :variant_id
                   AND reserved_stock >= :minimum_quantity'
            );
            foreach ($items as $item) {
                $quantity = (int) $item['quantity'];
                $release->execute([
                    'release_quantity' => $quantity,
                    'variant_id' => (int) $item['variant_id'],
                    'minimum_quantity' => $quantity,
                ]);
                if ($release->rowCount() !== 1) {
                    throw new DomainException('موجودی رزروشده یکی از اقلام با اطلاعات سفارش مطابقت ندارد؛ لغو انجام نشد.');
                }
            }
        }

        if ($nextStatus === 'shipped') {
            $consume = $pdo->prepare(
                'UPDATE product_variants
                 SET stock = stock - :stock_deduction,
                     reserved_stock = reserved_stock - :reserved_deduction
                 WHERE id = :variant_id
                   AND stock >= :minimum_stock
                   AND reserved_stock >= :minimum_reserved'
            );
            $movement = $pdo->prepare(
                'INSERT INTO inventory_movements (
                    variant_id, admin_id, product_name_snapshot, variant_snapshot,
                    previous_stock, new_stock, change_amount, note
                 ) VALUES (
                    :variant_id, :admin_id, :product_name, :variant,
                    :previous_stock, :new_stock, :change_amount, :note
                 )'
            );

            foreach ($items as $item) {
                $quantity = (int) $item['quantity'];
                $previousStock = (int) $item['stock'];
                $consume->execute([
                    'stock_deduction' => $quantity,
                    'reserved_deduction' => $quantity,
                    'variant_id' => (int) $item['variant_id'],
                    'minimum_stock' => $quantity,
                    'minimum_reserved' => $quantity,
                ]);
                if ($consume->rowCount() !== 1) {
                    throw new DomainException('موجودی یکی از اقلام برای ارسال کافی یا رزرو معتبر نیست.');
                }

                $movement->execute([
                    'variant_id' => (int) $item['variant_id'],
                    'admin_id' => (int) $admin['id'],
                    'product_name' => $item['product_name'],
                    'variant' => $item['size'] . ' / ' . $item['color_name'],
                    'previous_stock' => $previousStock,
                    'new_stock' => $previousStock - $quantity,
                    'change_amount' => -$quantity,
                    'note' => 'کسر موجودی بابت ارسال سفارش ' . $order['public_code'],
                ]);
            }
        }
    }

    if ($statusChanged && $hasShippingCost) {
        $update = $pdo->prepare(
            'UPDATE orders
             SET status = :status, reservation_expires_at = NULL,
                 shipping_cost = :shipping_cost, total = :total
             WHERE id = :id'
        );
        $update->execute([
            'status' => $nextStatus,
            'shipping_cost' => $shippingCost,
            'total' => $finalTotal,
            'id' => $orderId,
        ]);
    } elseif ($statusChanged) {
        $update = $pdo->prepare(
            'UPDATE orders
             SET status = :status, reservation_expires_at = NULL
             WHERE id = :id'
        );
        $update->execute(['status' => $nextStatus, 'id' => $orderId]);
    } elseif ($hasShippingCost) {
        $update = $pdo->prepare(
            'UPDATE orders SET shipping_cost = :shipping_cost, total = :total WHERE id = :id'
        );
        $update->execute([
            'shipping_cost' => $shippingCost,
            'total' => $finalTotal,
            'id' => $orderId,
        ]);
    } else {
        $pdo->commit();
        adminSendResponse(200, ['success' => true, 'message' => 'سفارش تغییری نکرد.']);
    }

    $history = $pdo->prepare(
        'INSERT INTO order_status_history (order_id, admin_id, from_status, to_status, note)
         VALUES (:order_id, :admin_id, :from_status, :to_status, :note)'
    );
    $historyNote = $note !== ''
        ? $note
        : ($hasShippingCost ? 'هزینه ارسال به ' . $shippingCost . ' تومان تغییر کرد.' : null);

    $history->execute([
        'order_id' => $orderId,
        'admin_id' => (int) $admin['id'],
        'from_status' => $currentStatus,
        'to_status' => $statusChanged ? $nextStatus : $currentStatus,
        'note' => $historyNote,
    ]);

    $pdo->commit();
    adminSendResponse(200, [
        'success' => true,
        'message' => $statusChanged
            ? 'سفارش با موفقیت به‌روزرسانی شد.'
            : 'هزینه ارسال با موفقیت ثبت شد.',
    ]);

} catch (DomainException $exception) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    adminSendResponse(409, ['success' => false, 'message' => $exception->getMessage()]);
} catch (PDOException $exception) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    error_log('Admin orders database error: ' . $exception->getMessage());
    adminSendResponse(500, ['success' => false, 'message' => 'عملیات سفارش با خطا مواجه شد.']);
} catch (Throwable $exception) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    error_log('Admin orders API error: ' . $exception->getMessage());
    adminSendResponse(500, ['success' => false, 'message' => 'عملیات سفارش با خطا مواجه شد.']);
}
