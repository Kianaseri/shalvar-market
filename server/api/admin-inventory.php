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
    if ($method === 'GET') {
        $search = trim(is_string($_GET['search'] ?? null) ? $_GET['search'] : '');
        $sql = 'SELECT pv.id AS variant_id, pv.product_id, p.name AS product_name,
                       p.slug, pv.sku, pv.size, pv.color_name, pv.color_hex,
                       pv.stock, pv.reserved_stock,
                       (pv.stock - pv.reserved_stock) AS available_stock,
                       pv.is_active
                FROM product_variants pv
                INNER JOIN products p ON p.id = pv.product_id';
        $params = [];
        if ($search !== '') {
            $sql .= ' WHERE p.name LIKE :search_product OR pv.sku LIKE :search_sku
                      OR pv.size LIKE :search_size OR pv.color_name LIKE :search_color';
            $term = '%' . $search . '%';
            $params['search_product'] = $term;
            $params['search_sku'] = $term;
            $params['search_size'] = $term;
            $params['search_color'] = $term;
        }
        $sql .= ' ORDER BY p.name ASC, pv.size ASC, pv.color_name ASC LIMIT 1000';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        $movements = $pdo->query(
            'SELECT m.id, m.variant_id, m.product_name_snapshot, m.variant_snapshot,
                    m.previous_stock, m.new_stock, m.change_amount, m.note,
                    m.created_at, u.full_name AS admin_name
             FROM inventory_movements m
             LEFT JOIN users u ON u.id = m.admin_id
             ORDER BY m.created_at DESC, m.id DESC
             LIMIT 30'
        )->fetchAll();

        adminSendResponse(200, [
            'success' => true,
            'data' => ['variants' => $stmt->fetchAll(), 'movements' => $movements],
        ]);
    }

    $input = adminReadJson();
    $variantId = adminValidatePositiveId($input['variantId'] ?? null);
    $newStock = filter_var($input['stock'] ?? null, FILTER_VALIDATE_INT);
    $note = trim(is_string($input['note'] ?? null) ? $input['note'] : '');

    if (!is_int($newStock) || $newStock < 0 || $newStock > 4294967295 || mb_strlen($note) > 500) {
        adminSendResponse(422, ['success' => false, 'message' => 'مقدار موجودی یا توضیحات معتبر نیست.']);
    }

    $pdo->beginTransaction();
    $stmt = $pdo->prepare(
        'SELECT pv.id, pv.stock, pv.reserved_stock, pv.size, pv.color_name,
                p.name AS product_name
         FROM product_variants pv
         INNER JOIN products p ON p.id = pv.product_id
         WHERE pv.id = :id FOR UPDATE'
    );
    $stmt->execute(['id' => $variantId]);
    $variant = $stmt->fetch();

    if (!$variant) {
        $pdo->rollBack();
        adminSendResponse(404, ['success' => false, 'message' => 'تنوع محصول پیدا نشد.']);
    }

    if ($newStock < (int) $variant['reserved_stock']) {
        $pdo->rollBack();
        adminSendResponse(409, ['success' => false, 'message' => 'موجودی جدید نمی‌تواند کمتر از موجودی رزروشده باشد.']);
    }

    $oldStock = (int) $variant['stock'];
    if ($newStock === $oldStock) {
        $pdo->commit();
        adminSendResponse(200, ['success' => true, 'message' => 'موجودی تغییری نکرد.']);
    }

    $update = $pdo->prepare('UPDATE product_variants SET stock = :stock WHERE id = :id');
    $update->execute(['stock' => $newStock, 'id' => $variantId]);

    $movement = $pdo->prepare(
        'INSERT INTO inventory_movements (
            variant_id, admin_id, product_name_snapshot, variant_snapshot,
            previous_stock, new_stock, change_amount, note
         ) VALUES (
            :variant_id, :admin_id, :product_name, :variant,
            :previous_stock, :new_stock, :change_amount, :note
         )'
    );
    $movement->execute([
        'variant_id' => $variantId,
        'admin_id' => (int) $admin['id'],
        'product_name' => $variant['product_name'],
        'variant' => $variant['size'] . ' / ' . $variant['color_name'],
        'previous_stock' => $oldStock,
        'new_stock' => $newStock,
        'change_amount' => $newStock - $oldStock,
        'note' => $note !== '' ? $note : null,
    ]);

    $pdo->commit();
    adminSendResponse(200, ['success' => true, 'message' => 'موجودی با موفقیت به‌روزرسانی شد.']);
} catch (Throwable $exception) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    error_log('Admin inventory API error: ' . $exception->getMessage());
    adminSendResponse(500, ['success' => false, 'message' => 'به‌روزرسانی موجودی با خطا مواجه شد.']);
}
