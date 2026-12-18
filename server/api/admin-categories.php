<?php
declare(strict_types=1);

require_once __DIR__ . '/admin-common.php';

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if (!in_array($method, ['GET', 'POST', 'PUT', 'PATCH'], true)) {
    header('Allow: GET, POST, PUT, PATCH');
    adminSendResponse(405, ['success' => false, 'message' => 'متد درخواست مجاز نیست.']);
}
adminRequireCsrfForWrite($method);

try {
    if ($method === 'GET') {
        $stmt = $pdo->query(
            "SELECT c.id, c.parent_id, p.name AS parent_name,
                    c.name, c.slug, c.image, c.sort_order, c.is_active,
                    c.created_at,
                    (SELECT COUNT(*) FROM products pr WHERE pr.category_id = c.id) AS products_count
             FROM categories c
             LEFT JOIN categories p ON p.id = c.parent_id
             WHERE c.parent_id IS NULL AND c.slug IN ('pants', 'clothing')
             ORDER BY c.sort_order ASC, c.id ASC"
        );
        adminSendResponse(200, ['success' => true, 'data' => $stmt->fetchAll()]);
    }

    $input = adminReadJson();
    if ($method === 'POST') {
        adminSendResponse(409, ['success' => false, 'message' => 'فروشگاه فقط دو دسته‌بندی اصلی شلوار و لباس دارد.']);
    }
    if ($method === 'PATCH') {
        $id = adminValidatePositiveId($_GET['id'] ?? null);
        $isActive = $input['isActive'] ?? null;
        if (!is_bool($isActive)) {
            adminSendResponse(422, ['success' => false, 'message' => 'وضعیت دسته‌بندی معتبر نیست.']);
        }
        if (!$isActive) {
            adminSendResponse(409, ['success' => false, 'message' => 'دو دسته‌بندی اصلی فروشگاه باید فعال باقی بمانند.']);
        }

        $stmt = $pdo->prepare(
            'UPDATE categories SET is_active = :active WHERE id = :id'
        );
        $stmt->execute(['active' => $isActive ? 1 : 0, 'id' => $id]);
        if ($stmt->rowCount() === 0) {
            $check = $pdo->prepare('SELECT id FROM categories WHERE id = :id');
            $check->execute(['id' => $id]);
            if (!$check->fetch()) {
                adminSendResponse(404, ['success' => false, 'message' => 'دسته‌بندی پیدا نشد.']);
            }
        }

        adminSendResponse(200, ['success' => true, 'message' => 'وضعیت دسته‌بندی تغییر کرد.']);
    }

    $name = trim(is_string($input['name'] ?? null) ? $input['name'] : '');
    $slug = trim(is_string($input['slug'] ?? null) ? $input['slug'] : '');
    $image = $input['image'] ?? null;
    $parentId = $input['parentId'] ?? null;
    $sortOrder = filter_var($input['sortOrder'] ?? 0, FILTER_VALIDATE_INT);
    $id = $method === 'PUT' ? adminValidatePositiveId($_GET['id'] ?? null) : null;

    if ($method === 'PUT') {
        $allowed = $pdo->prepare("SELECT id, slug FROM categories WHERE id = :id AND parent_id IS NULL AND slug IN ('pants', 'clothing')");
        $allowed->execute(['id' => $id]);
        $existingCategory = $allowed->fetch();
        if (!$existingCategory) {
            adminSendResponse(404, ['success' => false, 'message' => 'فقط دسته‌بندی‌های اصلی شلوار و لباس قابل ویرایش هستند.']);
        }
        if ($slug !== $existingCategory['slug']) {
            adminSendResponse(422, ['success' => false, 'message' => 'نامک دو دسته‌بندی اصلی قابل تغییر نیست.']);
        }
    }

    if ($parentId === '' || $parentId === 0 || $parentId === '0') {
        $parentId = null;
    } elseif ($parentId !== null) {
        $parentId = filter_var($parentId, FILTER_VALIDATE_INT);
    }

    if (
        $name === '' || mb_strlen($name) > 100 ||
        $slug === '' || strlen($slug) > 120 ||
        !preg_match('/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/', $slug) ||
        !is_int($sortOrder) || $sortOrder < 0 || $sortOrder > 65535 ||
        ($image !== null && (!is_string($image) || strlen($image) > 255)) ||
        ($parentId !== null && (!$parentId || $parentId < 1))
    ) {
        adminSendResponse(422, ['success' => false, 'message' => 'اطلاعات دسته‌بندی معتبر نیست.']);
    }

    if ($parentId !== null) {
        adminSendResponse(422, ['success' => false, 'message' => 'دسته‌بندی زیرمجموعه در فروشگاه پشتیبانی نمی‌شود.']);
        $parent = $pdo->prepare('SELECT id FROM categories WHERE id = :id AND is_active = 1');
        $parent->execute(['id' => $parentId]);
        if (!$parent->fetch() || $parentId === $id) {
            adminSendResponse(422, ['success' => false, 'message' => 'دسته‌بندی والد معتبر نیست.']);
        }

        if ($id !== null) {
            $cycle = $pdo->prepare(
                'WITH RECURSIVE descendants AS (
                    SELECT id FROM categories WHERE parent_id = :root
                    UNION ALL
                    SELECT c.id FROM categories c
                    INNER JOIN descendants d ON c.parent_id = d.id
                 )
                 SELECT id FROM descendants WHERE id = :parent LIMIT 1'
            );
            $cycle->execute(['root' => $id, 'parent' => $parentId]);
            if ($cycle->fetch()) {
                adminSendResponse(422, ['success' => false, 'message' => 'ساختار والد و فرزند باعث ایجاد چرخه می‌شود.']);
            }
        }
    }

    if (!in_array($slug, ['pants', 'clothing'], true)) {
        adminSendResponse(422, ['success' => false, 'message' => 'نامک دسته‌بندی باید pants یا clothing باشد.']);
    }

    $data = [
        'parent_id' => null,
        'name' => $name,
        'slug' => $slug,
        'image' => $image !== '' ? $image : null,
        'sort_order' => $sortOrder,
    ];

    if ($method === 'POST') {
        $stmt = $pdo->prepare(
            'INSERT INTO categories (parent_id, name, slug, image, sort_order, is_active)
             VALUES (:parent_id, :name, :slug, :image, :sort_order, 1)'
        );
        $stmt->execute($data);
        adminSendResponse(201, [
            'success' => true,
            'message' => 'دسته‌بندی ایجاد شد.',
            'data' => ['id' => (int) $pdo->lastInsertId()],
        ]);
    }

    $stmt = $pdo->prepare(
        'UPDATE categories
         SET parent_id = :parent_id, name = :name, slug = :slug,
             image = :image, sort_order = :sort_order
         WHERE id = :id'
    );
    $stmt->execute([...$data, 'id' => $id]);
    if ($stmt->rowCount() === 0) {
        $check = $pdo->prepare('SELECT id FROM categories WHERE id = :id');
        $check->execute(['id' => $id]);
        if (!$check->fetch()) {
            adminSendResponse(404, ['success' => false, 'message' => 'دسته‌بندی پیدا نشد.']);
        }
    }
    adminSendResponse(200, ['success' => true, 'message' => 'دسته‌بندی ویرایش شد.']);
} catch (PDOException $exception) {
    error_log('Admin categories database error: ' . $exception->getMessage());
    if ($exception->getCode() === '23000') {
        adminSendResponse(409, ['success' => false, 'message' => 'اسلاگ دسته‌بندی تکراری است یا دسته‌بندی در اطلاعات دیگری استفاده شده است.']);
    }
    adminSendResponse(500, ['success' => false, 'message' => 'ذخیره دسته‌بندی با خطا مواجه شد.']);
} catch (Throwable $exception) {
    error_log('Admin categories API error: ' . $exception->getMessage());
    adminSendResponse(500, ['success' => false, 'message' => 'عملیات دسته‌بندی با خطا مواجه شد.']);
}
