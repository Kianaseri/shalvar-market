<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/admin-auth.php';

header('Cache-Control: no-store');

adminStartSession();
$admin = adminRequireAuthenticated();

$method = $_SERVER['REQUEST_METHOD'] ?? '';

if (!in_array($method, ['GET', 'POST', 'PUT', 'PATCH'], true)) {
    header('Allow: GET, POST, PUT, PATCH');

    adminSendResponse(405, [
        'success' => false,
        'message' => 'متد درخواست مجاز نیست.',
    ]);
}

if ($method !== 'GET') {
    adminVerifyCsrfToken();
}

function adminProductInput(): array
{
    try {
        $input = json_decode(
            file_get_contents('php://input'),
            true,
            512,
            JSON_THROW_ON_ERROR
        );
    } catch (JsonException $exception) {
        adminSendResponse(400, [
            'success' => false,
            'message' => 'اطلاعات ارسالی معتبر نیست.',
        ]);
    }

    if (!is_array($input)) {
        adminSendResponse(400, [
            'success' => false,
            'message' => 'ساختار اطلاعات ارسالی معتبر نیست.',
        ]);
    }

    return $input;
}

function adminValidateProduct(array $input): array
{
    $categoryId = filter_var(
        $input['categoryId'] ?? null,
        FILTER_VALIDATE_INT
    );

    $name = trim(is_string($input['name'] ?? null) ? $input['name'] : '');
    $slug = trim(is_string($input['slug'] ?? null) ? $input['slug'] : '');
    $description = $input['description'] ?? null;
    $price = filter_var(
        $input['price'] ?? null,
        FILTER_VALIDATE_INT
    );

    if (
        !$categoryId ||
        $categoryId < 1 ||
        $name === '' ||
        mb_strlen($name) > 150 ||
        $slug === '' ||
        strlen($slug) > 160 ||
        !preg_match('/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/', $slug) ||
        !is_int($price) ||
        $price < 1 ||
        $price > 4294967295 ||
        (!is_string($description) && $description !== null) ||
        (is_string($description) && mb_strlen($description) > 65535)
    ) {
        adminSendResponse(422, [
            'success' => false,
            'message' => 'اطلاعات اصلی محصول معتبر نیست.',
        ]);
    }

    return [
        'category_id' => $categoryId,
        'name' => $name,
        'slug' => $slug,
        'description' => $description,
        'price' => $price,
    ];
}

function adminValidateVariants(array $variants): array
{
    $validated = [];

    foreach ($variants as $variant) {
        if (!is_array($variant)) {
            adminSendResponse(422, [
                'success' => false,
                'message' => 'اطلاعات تنوع محصول معتبر نیست.',
            ]);
        }

        $id = isset($variant['id'])
            ? filter_var($variant['id'], FILTER_VALIDATE_INT)
            : null;

        $size = trim(is_string($variant['size'] ?? null) ? $variant['size'] : '');
        $colorName = trim(
            is_string($variant['colorName'] ?? null)
                ? $variant['colorName']
                : ''
        );
        $colorHex = strtoupper(
            trim(is_string($variant['colorHex'] ?? null) ? $variant['colorHex'] : '')
        );
        $sku = isset($variant['sku']) && is_string($variant['sku'])
            ? trim($variant['sku'])
            : null;

        $stock = filter_var(
            $variant['stock'] ?? null,
            FILTER_VALIDATE_INT
        );

        $isActive = $variant['isActive'] ?? true;

        if (
            ($id !== null && (!$id || $id < 1)) ||
            $size === '' ||
            mb_strlen($size) > 30 ||
            $colorName === '' ||
            mb_strlen($colorName) > 60 ||
            !preg_match('/^#[0-9A-F]{6}$/', $colorHex) ||
            ($sku !== null && ($sku === '' || strlen($sku) > 80)) ||
            !is_int($stock) ||
            $stock < 0 ||
            $stock > 4294967295 ||
            !is_bool($isActive)
        ) {
            adminSendResponse(422, [
                'success' => false,
                'message' => 'اطلاعات یکی از تنوع‌های محصول معتبر نیست.',
            ]);
        }

        $validated[] = [
            'id' => $id,
            'sku' => $sku,
            'size' => $size,
            'color_name' => $colorName,
            'color_hex' => $colorHex,
            'stock' => $stock,
            'is_active' => $isActive ? 1 : 0,
        ];
    }

    return $validated;
}

function adminValidateImages(array $images): array
{
    $validated = [];
    $primaryCount = 0;

    foreach ($images as $index => $image) {
        if (!is_array($image)) {
            adminSendResponse(422, [
                'success' => false,
                'message' => 'اطلاعات تصاویر محصول معتبر نیست.',
            ]);
        }

        $path = trim(is_string($image['image'] ?? null) ? $image['image'] : '');
        $isPrimary = $image['isPrimary'] ?? ($index === 0);
        $sortOrder = $image['sortOrder'] ?? $index;

        if (
            $path === '' ||
            strlen($path) > 255 ||
            !is_bool($isPrimary) ||
            !is_int($sortOrder) ||
            $sortOrder < 0 ||
            $sortOrder > 65535
        ) {
            adminSendResponse(422, [
                'success' => false,
                'message' => 'اطلاعات یکی از تصاویر محصول معتبر نیست.',
            ]);
        }

        if ($isPrimary) {
            $primaryCount++;
        }

        $validated[] = [
            'image' => $path,
            'sort_order' => $sortOrder,
            'is_primary' => $isPrimary ? 1 : 0,
        ];
    }

    if ($primaryCount > 1) {
        adminSendResponse(422, [
            'success' => false,
            'message' => 'هر محصول فقط می‌تواند یک تصویر اصلی داشته باشد.',
        ]);
    }

    if (count($validated) > 0 && $primaryCount === 0) {
        $validated[0]['is_primary'] = 1;
    }

    return $validated;
}

function adminSaveVariants(
    PDO $pdo,
    int $productId,
    int $adminId,
    string $productName,
    array $variants
): void {
    foreach ($variants as $variant) {
        if ($variant['id'] !== null) {
            $stmt = $pdo->prepare(
                'SELECT id, stock, reserved_stock, size, color_name
                 FROM product_variants
                 WHERE id = :id AND product_id = :product_id
                 FOR UPDATE'
            );

            $stmt->execute([
                'id' => $variant['id'],
                'product_id' => $productId,
            ]);

            $existing = $stmt->fetch();

            if (!$existing) {
                throw new DomainException('تنوع محصول موردنظر پیدا نشد.');
            }

            if ($variant['stock'] < (int) $existing['reserved_stock']) {
                throw new DomainException(
                    'موجودی نمی‌تواند کمتر از تعداد رزروشده باشد.'
                );
            }

            $stmt = $pdo->prepare(
                'UPDATE product_variants
                 SET sku = :sku,
                     size = :size,
                     color_name = :color_name,
                     color_hex = :color_hex,
                     stock = :stock,
                     is_active = :is_active
                 WHERE id = :id AND product_id = :product_id'
            );

            $stmt->execute([
                'sku' => $variant['sku'],
                'size' => $variant['size'],
                'color_name' => $variant['color_name'],
                'color_hex' => $variant['color_hex'],
                'stock' => $variant['stock'],
                'is_active' => $variant['is_active'],
                'id' => $variant['id'],
                'product_id' => $productId,
            ]);

            if ((int) $existing['stock'] !== $variant['stock']) {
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
                    'variant_id' => $variant['id'],
                    'admin_id' => $adminId,
                    'product_name' => $productName,
                    'variant' => $variant['size'] . ' / ' . $variant['color_name'],
                    'previous_stock' => (int) $existing['stock'],
                    'new_stock' => $variant['stock'],
                    'change_amount' => $variant['stock'] - (int) $existing['stock'],
                    'note' => 'اصلاح موجودی هنگام ویرایش محصول',
                ]);
            }
        } else {
            $stmt = $pdo->prepare(
                'INSERT INTO product_variants (
                    product_id, sku, size, color_name,
                    color_hex, stock, is_active
                 ) VALUES (
                    :product_id, :sku, :size, :color_name,
                    :color_hex, :stock, :is_active
                 )'
            );

            $stmt->execute([
                'product_id' => $productId,
                'sku' => $variant['sku'],
                'size' => $variant['size'],
                'color_name' => $variant['color_name'],
                'color_hex' => $variant['color_hex'],
                'stock' => $variant['stock'],
                'is_active' => $variant['is_active'],
            ]);

            $newVariantId = (int) $pdo->lastInsertId();
            if ($variant['stock'] > 0) {
                $movement = $pdo->prepare(
                    'INSERT INTO inventory_movements (
                        variant_id, admin_id, product_name_snapshot, variant_snapshot,
                        previous_stock, new_stock, change_amount, note
                     ) VALUES (
                        :variant_id, :admin_id, :product_name, :variant,
                        0, :new_stock, :change_amount, :note
                     )'
                );
                $movement->execute([
                    'variant_id' => $newVariantId,
                    'admin_id' => $adminId,
                    'product_name' => $productName,
                    'variant' => $variant['size'] . ' / ' . $variant['color_name'],
                    'new_stock' => $variant['stock'],
                    'change_amount' => $variant['stock'],
                    'note' => 'ثبت موجودی اولیه تنوع محصول',
                ]);
            }
        }
    }
}

function adminSaveImages(
    PDO $pdo,
    int $productId,
    array $images
): void {
    $stmt = $pdo->prepare(
        'DELETE FROM product_images WHERE product_id = :product_id'
    );

    $stmt->execute(['product_id' => $productId]);

    $stmt = $pdo->prepare(
        'INSERT INTO product_images (
            product_id, image, sort_order, is_primary
         ) VALUES (
            :product_id, :image, :sort_order, :is_primary
         )'
    );

    foreach ($images as $image) {
        $stmt->execute([
            'product_id' => $productId,
            'image' => $image['image'],
            'sort_order' => $image['sort_order'],
            'is_primary' => $image['is_primary'],
        ]);
    }
}

try {
    if ($method === 'GET') {
        $productsStmt = $pdo->query(
            'SELECT
                p.id,
                p.category_id,
                c.name AS category_name,
                c.slug AS category_slug,
                p.name,
                p.slug,
                p.description,
                p.price,
                p.is_active,
                p.created_at,
                p.updated_at,
                (
                    SELECT pi.image
                    FROM product_images pi
                    WHERE pi.product_id = p.id
                    ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
                    LIMIT 1
                ) AS image,
                (
                    SELECT COUNT(*)
                    FROM product_variants pv
                    WHERE pv.product_id = p.id AND pv.is_active = 1
                ) AS variants_count
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             ORDER BY p.created_at DESC, p.id DESC'
        );

        $products = $productsStmt->fetchAll();
        $variantsStmt = $pdo->query(
            'SELECT id, product_id, sku, size, color_name, color_hex,
                    stock, reserved_stock, is_active
             FROM product_variants
             ORDER BY product_id ASC, size ASC, color_name ASC'
        );
        $variantsByProduct = [];
        foreach ($variantsStmt->fetchAll() as $variant) {
            $variantsByProduct[(int) $variant['product_id']][] = $variant;
        }

        $imagesStmt = $pdo->query(
            'SELECT id, product_id, image, sort_order, is_primary
             FROM product_images
             ORDER BY product_id ASC, is_primary DESC, sort_order ASC, id ASC'
        );
        $imagesByProduct = [];
        foreach ($imagesStmt->fetchAll() as $image) {
            $imagesByProduct[(int) $image['product_id']][] = $image;
        }

        foreach ($products as &$product) {
            $productId = (int) $product['id'];
            $product['variants'] = $variantsByProduct[$productId] ?? [];
            $product['images'] = $imagesByProduct[$productId] ?? [];
        }
        unset($product);

        $categoriesStmt = $pdo->query(
            "SELECT id, parent_id, name, slug, is_active
             FROM categories
             WHERE parent_id IS NULL AND slug IN ('pants', 'clothing')
             ORDER BY sort_order ASC, id ASC"
        );

        adminSendResponse(200, [
            'success' => true,
            'data' => [
                'products' => $products,
                'categories' => $categoriesStmt->fetchAll(),
            ],
        ]);
    }

    $input = adminProductInput();

    if ($method === 'PATCH') {
        $productId = filter_var(
            $_GET['id'] ?? null,
            FILTER_VALIDATE_INT
        );

        $isActive = $input['isActive'] ?? null;

        if (!$productId || $productId < 1 || !is_bool($isActive)) {
            adminSendResponse(422, [
                'success' => false,
                'message' => 'اطلاعات تغییر وضعیت محصول معتبر نیست.',
            ]);
        }

        $stmt = $pdo->prepare(
            'UPDATE products
             SET is_active = :is_active
             WHERE id = :id'
        );

        $stmt->execute([
            'is_active' => $isActive ? 1 : 0,
            'id' => $productId,
        ]);

        if ($stmt->rowCount() === 0) {
            $checkStmt = $pdo->prepare(
                'SELECT id FROM products WHERE id = :id'
            );
            $checkStmt->execute(['id' => $productId]);

            if (!$checkStmt->fetch()) {
                adminSendResponse(404, [
                    'success' => false,
                    'message' => 'محصول موردنظر پیدا نشد.',
                ]);
            }
        }

        adminSendResponse(200, [
            'success' => true,
            'message' => 'وضعیت محصول با موفقیت تغییر کرد.',
        ]);
    }

    $productData = adminValidateProduct($input);

    $variants = null;
    $images = null;

    if (array_key_exists('variants', $input)) {
        if (!is_array($input['variants'])) {
            adminSendResponse(422, [
                'success' => false,
                'message' => 'ساختار تنوع‌های محصول معتبر نیست.',
            ]);
        }

        $variants = adminValidateVariants($input['variants']);
    }

    if (array_key_exists('images', $input)) {
        if (!is_array($input['images'])) {
            adminSendResponse(422, [
                'success' => false,
                'message' => 'ساختار تصاویر محصول معتبر نیست.',
            ]);
        }

        $images = adminValidateImages($input['images']);
    }

    $categoryStmt = $pdo->prepare(
        "SELECT id FROM categories
         WHERE id = :id AND is_active = 1
           AND parent_id IS NULL AND slug IN ('pants', 'clothing')"
    );

    $categoryStmt->execute([
        'id' => $productData['category_id'],
    ]);

    if (!$categoryStmt->fetch()) {
        adminSendResponse(422, [
            'success' => false,
            'message' => 'دسته‌بندی انتخاب‌شده معتبر یا فعال نیست.',
        ]);
    }

    $pdo->beginTransaction();

    if ($method === 'POST') {
        $stmt = $pdo->prepare(
            'INSERT INTO products (
                category_id, name, slug, description, price, is_active
             ) VALUES (
                :category_id, :name, :slug, :description, :price, 1
             )'
        );

        $stmt->execute($productData);
        $productId = (int) $pdo->lastInsertId();

        if ($variants !== null) {
            adminSaveVariants($pdo, $productId, (int) $admin['id'], $productData['name'], $variants);
        }

        if ($images !== null) {
            adminSaveImages($pdo, $productId, $images);
        }

        $pdo->commit();

        adminSendResponse(201, [
            'success' => true,
            'message' => 'محصول با موفقیت ایجاد شد.',
            'data' => [
                'id' => $productId,
            ],
        ]);
    }

    $productId = filter_var(
        $_GET['id'] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$productId || $productId < 1) {
        $pdo->rollBack();

        adminSendResponse(422, [
            'success' => false,
            'message' => 'شناسه محصول معتبر نیست.',
        ]);
    }

    $checkStmt = $pdo->prepare(
        'SELECT id FROM products WHERE id = :id FOR UPDATE'
    );

    $checkStmt->execute(['id' => $productId]);

    if (!$checkStmt->fetch()) {
        $pdo->rollBack();

        adminSendResponse(404, [
            'success' => false,
            'message' => 'محصول موردنظر پیدا نشد.',
        ]);
    }

    $stmt = $pdo->prepare(
        'UPDATE products
         SET category_id = :category_id,
             name = :name,
             slug = :slug,
             description = :description,
             price = :price
         WHERE id = :id'
    );

    $stmt->execute([
        ...$productData,
        'id' => $productId,
    ]);

    if ($variants !== null) {
        adminSaveVariants($pdo, $productId, (int) $admin['id'], $productData['name'], $variants);
    }

    if ($images !== null) {
        adminSaveImages($pdo, $productId, $images);
    }

    $pdo->commit();

    adminSendResponse(200, [
        'success' => true,
        'message' => 'اطلاعات محصول با موفقیت ویرایش شد.',
        'data' => [
            'id' => $productId,
        ],
    ]);
} catch (DomainException $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    adminSendResponse(422, [
        'success' => false,
        'message' => $exception->getMessage(),
    ]);
} catch (PDOException $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log('Admin product database error: ' . $exception->getMessage());

    if ($exception->getCode() === '23000') {
        adminSendResponse(409, [
            'success' => false,
            'message' => 'اسلاگ، شناسه تنوع یا ترکیب سایز و رنگ تکراری است.',
        ]);
    }

    adminSendResponse(500, [
        'success' => false,
        'message' => 'ذخیره اطلاعات محصول با خطا مواجه شد.',
    ]);
} catch (Throwable $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log('Admin products API error: ' . $exception->getMessage());

    adminSendResponse(500, [
        'success' => false,
        'message' => 'عملیات مدیریت محصول با خطا مواجه شد.',
    ]);
}
