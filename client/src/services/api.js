const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:7070/shalvar-market/server/api";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("پاسخ معتبری از سرور دریافت نشد.");
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "درخواست با خطا مواجه شد.");
  }

  return result.data;
}

export function fetchProducts() {
  return request("products.php");
}

export function fetchCategories() {
  return request("categories.php");
}

export function fetchProduct(slug) {
  return request(`product.php?slug=${encodeURIComponent(slug)}`);
}

export function createOrder(orderData) {
  return request("orders.php", {
    method: "POST",
    body: JSON.stringify(orderData),
  });
}

// Admin authentication

export function loginAdmin(credentials) {
  return request("admin-login.php", {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(credentials),
  });
}

export function fetchAdminSession() {
  return request("admin-session.php", {
    method: "GET",
    credentials: "include",
  });
}

export function logoutAdmin(csrfToken) {
  return request("admin-logout.php", {
    method: "POST",
    credentials: "include",
    headers: {
      "X-CSRF-Token": csrfToken,
    },
  });
}

// Admin product management

export function fetchAdminProducts() {
  return request("admin-products.php", {
    method: "GET",
    credentials: "include",
  });
}

export function createAdminProduct(productData, csrfToken) {
  return request("admin-products.php", {
    method: "POST",
    credentials: "include",
    headers: {
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify(productData),
  });
}

export function updateAdminProduct(productId, productData, csrfToken) {
  return request(`admin-products.php?id=${productId}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify(productData),
  });
}

export function updateAdminProductStatus(productId, isActive, csrfToken) {
  return request(`admin-products.php?id=${productId}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ isActive }),
  });
}
