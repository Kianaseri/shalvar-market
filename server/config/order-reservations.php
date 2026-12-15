<?php
declare(strict_types=1);

function releaseExpiredOrderReservations(PDO $pdo): int
{
    $pdo->beginTransaction();

    try {
        $stmt = $pdo->query(
            "SELECT id
             FROM orders
             WHERE status = 'awaiting_shipping'
               AND reservation_expires_at IS NOT NULL
               AND reservation_expires_at <= NOW()
             ORDER BY id ASC
             FOR UPDATE"
        );
        $orderIds = $stmt->fetchAll(PDO::FETCH_COLUMN);

        $itemsStmt = $pdo->prepare(
            'SELECT variant_id, SUM(quantity) AS quantity
             FROM order_items
             WHERE order_id = :order_id AND variant_id IS NOT NULL
             GROUP BY variant_id
             ORDER BY variant_id ASC'
        );
        $release = $pdo->prepare(
            'UPDATE product_variants
             SET reserved_stock = reserved_stock - :quantity
             WHERE id = :variant_id AND reserved_stock >= :quantity'
        );
        $cancel = $pdo->prepare(
            "UPDATE orders
             SET status = 'cancelled', reservation_expires_at = NULL
             WHERE id = :id AND status = 'awaiting_shipping'"
        );
        $history = $pdo->prepare(
            "INSERT INTO order_status_history (order_id, admin_id, from_status, to_status, note)
             VALUES (:order_id, NULL, 'awaiting_shipping', 'cancelled', :note)"
        );

        foreach ($orderIds as $orderId) {
            $itemsStmt->execute(['order_id' => $orderId]);
            foreach ($itemsStmt->fetchAll() as $item) {
                $release->execute([
                    'quantity' => (int) $item['quantity'],
                    'variant_id' => (int) $item['variant_id'],
                ]);
                if ($release->rowCount() !== 1) {
                    throw new RuntimeException('Reserved stock mismatch for expired order ' . $orderId);
                }
            }

            $cancel->execute(['id' => $orderId]);
            if ($cancel->rowCount() === 1) {
                $history->execute([
                    'order_id' => $orderId,
                    'note' => 'مهلت ۳۰ دقیقه‌ای رزرو سفارش به پایان رسید.',
                ]);
            }
        }

        $pdo->commit();
        return count($orderIds);
    } catch (Throwable $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('Order reservation cleanup error: ' . $exception->getMessage());
        return 0;
    }
}
