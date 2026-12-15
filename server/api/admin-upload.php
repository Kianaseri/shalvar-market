<?php
declare(strict_types=1);

require_once __DIR__ . '/admin-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    adminSendResponse(405, ['success' => false, 'message' => 'متد درخواست مجاز نیست.']);
}
adminVerifyCsrfToken();

if (!isset($_FILES['image']) || !is_array($_FILES['image'])) {
    adminSendResponse(422, ['success' => false, 'message' => 'فایلی برای بارگذاری انتخاب نشده است.']);
}

$file = $_FILES['image'];
if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    adminSendResponse(422, ['success' => false, 'message' => 'بارگذاری تصویر ناموفق بود.']);
}

if (
    !isset($file['tmp_name'], $file['size']) ||
    !is_uploaded_file($file['tmp_name']) ||
    (int) $file['size'] < 1 ||
    (int) $file['size'] > 5 * 1024 * 1024
) {
    adminSendResponse(422, ['success' => false, 'message' => 'حجم تصویر باید حداکثر ۵ مگابایت باشد.']);
}

$kind = $_POST['kind'] ?? 'products';
$directories = [
    'products' => 'products',
    'categories' => 'categories',
    'banners' => 'banners',
];
if (!is_string($kind) || !isset($directories[$kind])) {
    adminSendResponse(422, ['success' => false, 'message' => 'نوع تصویر معتبر نیست.']);
}

try {
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $extensions = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    $imageInfo = @getimagesize($file['tmp_name']);
    if (
        !isset($extensions[$mime]) ||
        $imageInfo === false ||
        $imageInfo[0] < 1 ||
        $imageInfo[1] < 1 ||
        $imageInfo[0] > 8000 ||
        $imageInfo[1] > 8000 ||
        ($imageInfo[0] * $imageInfo[1]) > 40000000
    ) {
        adminSendResponse(422, ['success' => false, 'message' => 'تصویر باید معتبر و حداکثر ۸۰۰۰ در ۸۰۰۰ پیکسل باشد.']);
    }

    $directory = dirname(__DIR__) . '/uploads/' . $directories[$kind];
    if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
        throw new RuntimeException('Unable to create upload directory.');
    }

    $filename = bin2hex(random_bytes(16)) . '.' . $extensions[$mime];
    $destination = $directory . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        throw new RuntimeException('Unable to move uploaded image.');
    }

    adminSendResponse(201, [
        'success' => true,
        'message' => 'تصویر با موفقیت بارگذاری شد.',
        'data' => [
            'image' => 'uploads/' . $directories[$kind] . '/' . $filename,
            'filename' => $filename,
            'mimeType' => $mime,
            'size' => (int) $file['size'],
        ],
    ]);
} catch (Throwable $exception) {
    error_log('Admin image upload error: ' . $exception->getMessage());
    adminSendResponse(500, ['success' => false, 'message' => 'ذخیره تصویر با خطا مواجه شد.']);
}
