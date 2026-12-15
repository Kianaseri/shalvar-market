<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/admin-auth.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');

    adminSendResponse(405, [
        'success' => false,
        'message' => 'متد درخواست مجاز نیست.',
    ]);
}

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

$phoneInput = $input['phone'] ?? null;
$phone = is_string($phoneInput) ? trim($phoneInput) : '';
$password = $input['password'] ?? '';

if (
    !preg_match('/^09\d{9}$/', $phone) ||
    !is_string($password) ||
    $password === '' ||
    strlen($password) > 200
) {
    adminSendResponse(422, [
        'success' => false,
        'message' => 'شماره موبایل یا رمز عبور معتبر نیست.',
    ]);
}

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

if (!is_string($ip) || strlen($ip) > 45) {
    $ip = 'unknown';
}

try {
    $stmt = $pdo->prepare(
        'SELECT
            (
                SELECT COUNT(*)
                FROM login_attempts
                WHERE ip = :ip
                  AND attempted_at >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)
            ) AS ip_attempts,
            (
                SELECT COUNT(*)
                FROM login_attempts
                WHERE identifier = :identifier
                  AND attempted_at >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)
            ) AS identifier_attempts'
    );

    $stmt->execute([
        'ip' => $ip,
        'identifier' => $phone,
    ]);

    $attempts = $stmt->fetch();

    if (
        (int) $attempts['ip_attempts'] >= 5 ||
        (int) $attempts['identifier_attempts'] >= 5
    ) {
        adminSendResponse(429, [
            'success' => false,
            'message' => 'تعداد تلاش‌های ورود بیش از حد مجاز است. ۱۵ دقیقه دیگر تلاش کنید.',
        ]);
    }

    $stmt = $pdo->prepare(
        'SELECT id, full_name, phone, password_hash, role, is_active
         FROM users
         WHERE phone = :phone
         LIMIT 1'
    );

    $stmt->execute([
        'phone' => $phone,
    ]);

    $user = $stmt->fetch();

    $isValidUser = $user
        && $user['role'] === 'admin'
        && (int) $user['is_active'] === 1
        && password_verify($password, $user['password_hash']);

    if (!$isValidUser) {
        $stmt = $pdo->prepare(
            'INSERT INTO login_attempts (ip, identifier)
             VALUES (:ip, :identifier)'
        );

        $stmt->execute([
            'ip' => $ip,
            'identifier' => $phone,
        ]);

        adminSendResponse(401, [
            'success' => false,
            'message' => 'شماره موبایل یا رمز عبور اشتباه است.',
        ]);
    }

    adminStartSession();

    session_regenerate_id(true);

    $_SESSION['admin'] = [
        'id' => (int) $user['id'],
        'name' => $user['full_name'],
        'phone' => $user['phone'],
        'role' => 'admin',
    ];

    $_SESSION['admin_last_activity'] = time();

    $csrfToken = adminCreateCsrfToken();

    $stmt = $pdo->prepare(
        'DELETE FROM login_attempts
         WHERE ip = :ip
           AND identifier = :identifier'
    );

    $stmt->execute([
        'ip' => $ip,
        'identifier' => $phone,
    ]);

    $pdo->exec(
        'DELETE FROM login_attempts
         WHERE attempted_at < DATE_SUB(NOW(), INTERVAL 30 DAY)'
    );

    adminSendResponse(200, [
        'success' => true,
        'message' => 'ورود مدیر با موفقیت انجام شد.',
        'data' => [
            'admin' => $_SESSION['admin'],
            'csrfToken' => $csrfToken,
        ],
    ]);
} catch (Throwable $exception) {
    error_log('Admin login error: ' . $exception->getMessage());

    adminSendResponse(500, [
        'success' => false,
        'message' => 'ورود با خطا مواجه شد. لطفاً دوباره تلاش کنید.',
    ]);
}
