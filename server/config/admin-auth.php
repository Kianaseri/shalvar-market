<?php
declare(strict_types=1);

function adminStartSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.gc_maxlifetime', '1800');

    session_name('shalvar_admin_session');

    $isSecure = isset($_SERVER['HTTPS'])
        && $_SERVER['HTTPS'] !== ''
        && $_SERVER['HTTPS'] !== 'off';

    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/shalvar-market/server/',
        'secure' => $isSecure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    session_start();
}

function adminSendResponse(int $statusCode, array $data): never
{
    http_response_code($statusCode);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}

function adminCreateCsrfToken(): string
{
    if (
        !isset($_SESSION['admin_csrf_token']) ||
        !is_string($_SESSION['admin_csrf_token'])
    ) {
        $_SESSION['admin_csrf_token'] = bin2hex(random_bytes(32));
    }

    return $_SESSION['admin_csrf_token'];
}

function adminRequireAuthenticated(): array
{
    $admin = $_SESSION['admin'] ?? null;

    if (
        !is_array($admin) ||
        !isset($admin['id'], $admin['role']) ||
        $admin['role'] !== 'admin'
    ) {
        adminSendResponse(401, [
            'success' => false,
            'message' => 'برای دسترسی به این بخش باید وارد حساب مدیر شوید.',
        ]);
    }

    $lastActivity = $_SESSION['admin_last_activity'] ?? 0;

    if (
        !is_int($lastActivity) ||
        time() - $lastActivity > 1800
    ) {
        adminDestroySession();

        adminSendResponse(401, [
            'success' => false,
            'message' => 'نشست شما منقضی شده است. دوباره وارد شوید.',
        ]);
    }

    global $pdo;

    if ($pdo instanceof PDO) {
        $stmt = $pdo->prepare(
            'SELECT role, is_active FROM users WHERE id = :id LIMIT 1'
        );
        $stmt->execute(['id' => (int) $admin['id']]);
        $account = $stmt->fetch();

        if (
            !$account ||
            $account['role'] !== 'admin' ||
            (int) $account['is_active'] !== 1
        ) {
            adminDestroySession();
            adminSendResponse(401, [
                'success' => false,
                'message' => 'دسترسی این حساب مدیر غیرفعال شده است.',
            ]);
        }
    }

    global $pdo;

    if ($pdo instanceof PDO) {
        $stmt = $pdo->prepare(
            'SELECT role, is_active FROM users WHERE id = :id LIMIT 1'
        );
        $stmt->execute(['id' => (int) $admin['id']]);
        $account = $stmt->fetch();

        if (
            !$account ||
            $account['role'] !== 'admin' ||
            (int) $account['is_active'] !== 1
        ) {
            adminDestroySession();
            adminSendResponse(401, [
                'success' => false,
                'message' => 'دسترسی این حساب مدیر غیرفعال شده است.',
            ]);
        }
    }

    $_SESSION['admin_last_activity'] = time();

    return $admin;
}

function adminVerifyCsrfToken(): void
{
    $sessionToken = $_SESSION['admin_csrf_token'] ?? '';
    $requestToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';

    if (
        !is_string($sessionToken) ||
        !is_string($requestToken) ||
        $sessionToken === '' ||
        $requestToken === '' ||
        !hash_equals($sessionToken, $requestToken)
    ) {
        adminSendResponse(403, [
            'success' => false,
            'message' => 'درخواست معتبر نیست. صفحه را تازه‌سازی کنید.',
        ]);
    }
}

function adminDestroySession(): void
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        return;
    }

    $cookieParams = session_get_cookie_params();

    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        setcookie(session_name(), '', [
            'expires' => time() - 42000,
            'path' => $cookieParams['path'],
            'domain' => $cookieParams['domain'],
            'secure' => $cookieParams['secure'],
            'httponly' => $cookieParams['httponly'],
            'samesite' => $cookieParams['samesite'] ?? 'Lax',
        ]);
    }

    session_destroy();
}
