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
            'SELECT id, image, link, sort_order, is_active, created_at
             FROM banners ORDER BY sort_order ASC, id DESC'
        );
        adminSendResponse(200, ['success' => true, 'data' => $stmt->fetchAll()]);
    }

    $input = adminReadJson();
    if ($method === 'PATCH') {
        $id = adminValidatePositiveId($_GET['id'] ?? null);
        $active = $input['isActive'] ?? null;
        if (!is_bool($active)) {
            adminSendResponse(422, ['success' => false, 'message' => 'وضعیت بنر معتبر نیست.']);
        }
        $stmt = $pdo->prepare('UPDATE banners SET is_active = :active WHERE id = :id');
        $stmt->execute(['active' => $active ? 1 : 0, 'id' => $id]);
        if ($stmt->rowCount() === 0) {
            $check = $pdo->prepare('SELECT id FROM banners WHERE id = :id');
            $check->execute(['id' => $id]);
            if (!$check->fetch()) adminSendResponse(404, ['success' => false, 'message' => 'بنر پیدا نشد.']);
        }
        adminSendResponse(200, ['success' => true, 'message' => 'وضعیت بنر تغییر کرد.']);
    }

    $image = trim(is_string($input['image'] ?? null) ? $input['image'] : '');
    $link = $input['link'] ?? null;
    $sortOrder = filter_var($input['sortOrder'] ?? 0, FILTER_VALIDATE_INT);
    $id = $method === 'PUT' ? adminValidatePositiveId($_GET['id'] ?? null) : null;

    if (
        $image === '' || strlen($image) > 255 ||
        ($link !== null && (!is_string($link) || strlen($link) > 500)) ||
        !is_int($sortOrder) || $sortOrder < 0 || $sortOrder > 65535
    ) {
        adminSendResponse(422, ['success' => false, 'message' => 'اطلاعات بنر معتبر نیست.']);
    }

    if ($link !== null && $link !== '') {
        $parsed = parse_url($link);
        if (
            !is_array($parsed) ||
            !in_array($parsed['scheme'] ?? '', ['http', 'https'], true) ||
            !isset($parsed['host'])
        ) {
            adminSendResponse(422, ['success' => false, 'message' => 'لینک بنر باید یک آدرس معتبر HTTP یا HTTPS باشد.']);
        }
    }

    if ($method === 'POST') {
        $stmt = $pdo->prepare(
            'INSERT INTO banners (image, link, sort_order, is_active)
             VALUES (:image, :link, :sort_order, 1)'
        );
        $stmt->execute(['image' => $image, 'link' => $link ?: null, 'sort_order' => $sortOrder]);
        adminSendResponse(201, ['success' => true, 'message' => 'بنر ثبت شد.', 'data' => ['id' => (int) $pdo->lastInsertId()]]);
    }

    $stmt = $pdo->prepare(
        'UPDATE banners SET image = :image, link = :link, sort_order = :sort_order WHERE id = :id'
    );
    $stmt->execute(['image' => $image, 'link' => $link ?: null, 'sort_order' => $sortOrder, 'id' => $id]);
    if ($stmt->rowCount() === 0) {
        $check = $pdo->prepare('SELECT id FROM banners WHERE id = :id');
        $check->execute(['id' => $id]);
        if (!$check->fetch()) adminSendResponse(404, ['success' => false, 'message' => 'بنر پیدا نشد.']);
    }
    adminSendResponse(200, ['success' => true, 'message' => 'بنر ویرایش شد.']);
} catch (Throwable $exception) {
    error_log('Admin banners API error: ' . $exception->getMessage());
    adminSendResponse(500, ['success' => false, 'message' => 'عملیات بنر با خطا مواجه شد.']);
}
