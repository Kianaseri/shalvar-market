<?php
declare(strict_types=1);

require_once __DIR__ . '/admin-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'PATCH') {
    header('Allow: PATCH');
    adminSendResponse(405, ['success' => false, 'message' => 'متد درخواست مجاز نیست.']);
}
adminVerifyCsrfToken();

$input = adminReadJson();
$currentPassword = $input['currentPassword'] ?? null;
$newPassword = $input['newPassword'] ?? null;

if (
    !is_string($currentPassword) || $currentPassword === '' || strlen($currentPassword) > 200 ||
    !is_string($newPassword) || strlen($newPassword) < 12 || strlen($newPassword) > 200
) {
    adminSendResponse(422, [
        'success' => false,
        'message' => 'رمز جدید باید حداقل ۱۲ و حداکثر ۲۰۰ نویسه باشد.',
    ]);
}

try {
    $stmt = $pdo->prepare(
        'SELECT password_hash FROM users WHERE id = :id AND role = :role AND is_active = 1 LIMIT 1'
    );
    $stmt->execute(['id' => (int) $admin['id'], 'role' => 'admin']);
    $account = $stmt->fetch();

    if (!$account || !password_verify($currentPassword, $account['password_hash'])) {
        adminSendResponse(403, ['success' => false, 'message' => 'رمز عبور فعلی صحیح نیست.']);
    }

    $algorithm = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
    $hash = password_hash($newPassword, $algorithm);
    if (!is_string($hash)) {
        throw new RuntimeException('Password hashing failed.');
    }

    $update = $pdo->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
    $update->execute(['hash' => $hash, 'id' => (int) $admin['id']]);

    session_regenerate_id(true);
    $_SESSION['admin_csrf_token'] = bin2hex(random_bytes(32));
    $_SESSION['admin_last_activity'] = time();

    adminSendResponse(200, [
        'success' => true,
        'message' => 'رمز عبور با موفقیت تغییر کرد.',
        'data' => ['csrfToken' => $_SESSION['admin_csrf_token']],
    ]);
} catch (Throwable $exception) {
    error_log('Admin password update error: ' . $exception->getMessage());
    adminSendResponse(500, ['success' => false, 'message' => 'تغییر رمز عبور با خطا مواجه شد.']);
}
