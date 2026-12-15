<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/order-reservations.php';

releaseExpiredOrderReservations($pdo);

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    header('Allow: POST');

    echo json_encode([
        'success' => false,
        'message' => 'متد درخواست مجاز نیست.',
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

function sendResponse(int $statusCode, array $data): never
{
    http_response_code($statusCode);

    echo json_encode($data, JSON_UNESCAPED_UNICODE);

    exit;
}

function isValidText(mixed $value, int $maxLength): bool
{
    return is_string($value)
        && trim($value) !== ''
        && mb_strlen(trim($value)) <= $maxLength;
}

try {
    $input = json_decode(
        file_get_contents('php://input'),
        true,
        512,
        JSON_THROW_ON_ERROR
    );
} catch (JsonException $exception) {
    sendResponse(400, [
        'success' => false,
        'message' => 'اطلاعات ارسالی معتبر نیست.',
    ]);
}

if (!is_array($input)) {
    sendResponse(400, [
        'success' => false,
        'message' => 'ساختار اطلاعات ارسالی معتبر نیست.',
    ]);
}

$customerName = trim($input['customerName'] ?? '');
$customerPhone = trim($input['customerPhone'] ?? '');
$province = trim($input['province'] ?? '');
$city = trim($input['city'] ?? '');
$address = trim($input['address'] ?? '');
$postalCode = trim($input['postalCode'] ?? '');
$note = trim($input['note'] ?? '');
$items = $input['items'] ?? null;

if (
    !isValidText($customerName, 120) ||
    !preg_match('/^09\d{9}$/', $customerPhone) ||
    !isValidText($province, 80) ||
    !isValidText($city, 80) ||
    !isValidText($address, 600) ||
    ($postalCode !== '' && !preg_match('/^\d{10}$/', $postalCode)) ||
    mb_strlen($note) > 600 ||
    !is_array($items) ||
    count($items) === 0 ||
    count($items) > 50
) {
    sendResponse(422, [
        'success' => false,
        'message' => 'لطفاً اطلاعات سفارش را به‌درستی تکمیل کنید.',
    ]);
}

$requestedItems = [];

foreach ($items as $item) {
    if (
        !is_array($item) ||
        !isset($item['variantId'], $item['quantity']) ||
        !is_int($item['variantId']) ||
        !is_int($item['quantity']) ||
        $item['variantId'] <= 0 ||
        $item['quantity'] <= 0 ||
        $item['quantity'] > 99
    ) {
        sendResponse(422, [
            'success' => false,
            'message' => 'اطلاعات محصولات سفارش معتبر نیست.',
        ]);
    }

    $variantId = $item['variantId'];
    $quantity = $item['quantity'];

    $requestedItems[$variantId] =
        ($requestedItems[$variantId] ?? 0) + $quantity;

    if ($requestedItems[$variantId] > 99) {
        sendResponse(422, [
            'success' => false,
            'message' => 'تعداد درخواستی یک محصول بیش از حد مجاز است.',
        ]);
    }
}

ksort($requestedItems, SORT_NUMERIC);

try {
    $pdo->beginTransaction();

    $variantIds = array_keys($requestedItems);

    $placeholders = implode(
        ', ',
        array_fill(0, count($variantIds), '?')
    );

    $stmt = $pdo->prepare(
        "SELECT
            pv.id AS variant_id,
            pv.product_id,
            pv.size,
            pv.color_name,
            pv.stock,
            pv.reserved_stock,
            p.name AS product_name,
            p.price
         FROM product_variants pv
         INNER JOIN products p ON p.id = pv.product_id
         INNER JOIN categories c ON c.id = p.category_id
         WHERE pv.id IN ($placeholders)
           AND pv.is_active = 1
           AND p.is_active = 1
           AND c.is_active = 1
         ORDER BY pv.id ASC
         FOR UPDATE"
    );

    $stmt->execute($variantIds);

    $variants = $stmt->fetchAll();

    if (count($variants) !== count($requestedItems)) {
        throw new DomainException(
            'یکی از محصولات انتخاب‌شده دیگر در دسترس نیست.'
        );
    }

    $subtotal = 0;
    $orderItems = [];

    foreach ($variants as $variant) {
        $variantId = (int) $variant['variant_id'];
        $quantity = $requestedItems[$variantId];

        $availableStock =
            (int) $variant['stock'] -
            (int) $variant['reserved_stock'];

        if ($availableStock < $quantity) {
            throw new DomainException(
                'موجودی محصول «' .
                $variant['product_name'] .
                '» برای تعداد درخواستی کافی نیست.'
            );
        }

        $unitPrice = (int) $variant['price'];
        $itemTotal = $unitPrice * $quantity;

        if (
            $itemTotal > 4294967295 ||
            $subtotal > 4294967295 - $itemTotal
        ) {
            throw new DomainException(
                'مبلغ سفارش از محدوده مجاز بیشتر است.'
            );
        }

        $subtotal += $itemTotal;

        $orderItems[] = [
            'variant_id' => $variantId,
            'product_id' => (int) $variant['product_id'],
            'product_name' => $variant['product_name'],
            'size' => $variant['size'],
            'color_name' => $variant['color_name'],
            'unit_price' => $unitPrice,
            'quantity' => $quantity,
        ];
    }

    $publicCode = 'SM' . strtoupper(bin2hex(random_bytes(6)));

    $stmt = $pdo->prepare(
        "INSERT INTO orders (
            public_code,
            status,
            customer_name,
            customer_phone,
            province,
            city,
            address,
            postal_code,
            note,
            subtotal,
            reservation_expires_at
        ) VALUES (
            :public_code,
            'awaiting_shipping',
            :customer_name,
            :customer_phone,
            :province,
            :city,
            :address,
            :postal_code,
            :note,
            :subtotal,
            DATE_ADD(NOW(), INTERVAL 30 MINUTE)
        )"
    );

    $stmt->execute([
        'public_code' => $publicCode,
        'customer_name' => $customerName,
        'customer_phone' => $customerPhone,
        'province' => $province,
        'city' => $city,
        'address' => $address,
        'postal_code' => $postalCode !== '' ? $postalCode : null,
        'note' => $note !== '' ? $note : null,
        'subtotal' => $subtotal,
    ]);

    $orderId = (int) $pdo->lastInsertId();

    $historyStmt = $pdo->prepare(
        "INSERT INTO order_status_history (
            order_id, admin_id, from_status, to_status, note
         ) VALUES (
            :order_id, NULL, 'awaiting_shipping', 'awaiting_shipping', :note
         )"
    );
    $historyStmt->execute([
        'order_id' => $orderId,
        'note' => 'سفارش توسط مشتری ثبت شد.',
    ]);

    $insertItem = $pdo->prepare(
        'INSERT INTO order_items (
            order_id,
            product_id,
            variant_id,
            product_name,
            size,
            color_name,
            unit_price,
            quantity
        ) VALUES (
            :order_id,
            :product_id,
            :variant_id,
            :product_name,
            :size,
            :color_name,
            :unit_price,
            :quantity
        )'
    );

    $reserveStock = $pdo->prepare(
        'UPDATE product_variants
         SET reserved_stock = reserved_stock + :quantity
         WHERE id = :variant_id'
    );

    foreach ($orderItems as $item) {
        $insertItem->execute([
            'order_id' => $orderId,
            'product_id' => $item['product_id'],
            'variant_id' => $item['variant_id'],
            'product_name' => $item['product_name'],
            'size' => $item['size'],
            'color_name' => $item['color_name'],
            'unit_price' => $item['unit_price'],
            'quantity' => $item['quantity'],
        ]);

        $reserveStock->execute([
            'quantity' => $item['quantity'],
            'variant_id' => $item['variant_id'],
        ]);
    }

    $pdo->commit();

    sendResponse(201, [
        'success' => true,
        'message' => 'سفارش با موفقیت ثبت شد.',
        'data' => [
            'orderId' => $orderId,
            'orderCode' => $publicCode,
            'subtotal' => $subtotal,
            'status' => 'awaiting_shipping',
            'reservationExpiresInMinutes' => 30,
        ],
    ]);
} catch (DomainException $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    sendResponse(409, [
        'success' => false,
        'message' => $exception->getMessage(),
    ]);
} catch (Throwable $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log('Order creation error: ' . $exception->getMessage());

    sendResponse(500, [
        'success' => false,
        'message' => 'ثبت سفارش با خطا مواجه شد. لطفاً دوباره تلاش کنید.',
    ]);
}
