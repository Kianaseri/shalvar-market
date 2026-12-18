const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:7070/shalvar-market/server/api";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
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

const withQuery = (endpoint, params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString();
  return suffix ? `${endpoint}?${suffix}` : endpoint;
};

export function resolveImageUrl(image) {
  if (!image || typeof image !== "string") return "";
  if (/^(https?:)?\/\//i.test(image)) return image;
  const serverBase = API_BASE_URL.replace(/\/api\/?$/, "");
  return `${serverBase}/${image.replace(/^\/+/, "")}`;
}

export function fetchProducts() {
  return request("products.php");
}

export function fetchCategories() {
  return request("categories.php");
}

export function fetchBanners() {
  return request("banners.php");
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
    headers: { "X-CSRF-Token": csrfToken },
  });
}

// Admin dashboard and catalog

export function fetchAdminDashboard() {
  return request("admin-dashboard.php", { credentials: "include" });
}

export function fetchAdminProducts() {
  return request("admin-products.php", { credentials: "include" });
}

export function createAdminProduct(productData, csrfToken) {
  return request("admin-products.php", {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRF-Token": csrfToken },
    body: JSON.stringify(productData),
  });
}

export function updateAdminProduct(productId, productData, csrfToken) {
  return request(`admin-products.php?id=${encodeURIComponent(productId)}`, {
    method: "PUT",
    credentials: "include",
    headers: { "X-CSRF-Token": csrfToken },
    body: JSON.stringify(productData),
  });
}

export function updateAdminProductStatus(productId, isActive, csrfToken) {
  return request(`admin-products.php?id=${encodeURIComponent(productId)}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ isActive }),
  });
}

export function uploadAdminImage(file, kind, csrfToken) {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("kind", kind);
  return request("admin-upload.php", {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRF-Token": csrfToken },
    body: formData,
  });
}

// Categories

export function fetchAdminCategories() {
  return request("admin-categories.php", { credentials: "include" });
}

export function saveAdminCategory(category, csrfToken, categoryId = null) {
  return request(
    categoryId
      ? `admin-categories.php?id=${encodeURIComponent(categoryId)}`
      : "admin-categories.php",
    {
      method: categoryId ? "PUT" : "POST",
      credentials: "include",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(category),
    },
  );
}

export function updateAdminCategoryStatus(categoryId, isActive, csrfToken) {
  return request(`admin-categories.php?id=${encodeURIComponent(categoryId)}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ isActive }),
  });
}

// Orders

export function fetchAdminOrders(filters = {}) {
  return request(withQuery("admin-orders.php", filters), {
    credentials: "include",
  });
}

export function fetchAdminOrder(orderId) {
  return request(`admin-orders.php?id=${encodeURIComponent(orderId)}`, {
    credentials: "include",
  });
}

export function updateAdminOrderStatus(orderId, data, csrfToken) {
  return request(`admin-orders.php?id=${encodeURIComponent(orderId)}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "X-CSRF-Token": csrfToken },
    body: JSON.stringify(data),
  });
}

// Inventory

export function fetchAdminInventory(search = "") {
  return request(withQuery("admin-inventory.php", { search }), {
    credentials: "include",
  });
}

export function adjustAdminInventory(data, csrfToken) {
  return request("admin-inventory.php", {
    method: "PATCH",
    credentials: "include",
    headers: { "X-CSRF-Token": csrfToken },
    body: JSON.stringify(data),
  });
}

// Customers and reports

export function fetchAdminCustomers(search = "") {
  return request(withQuery("admin-customers.php", { search }), {
    credentials: "include",
  });
}

export function fetchAdminCustomer(phone) {
  return request(withQuery("admin-customers.php", { phone }), {
    credentials: "include",
  });
}

export function fetchAdminReports(from, to) {
  return request(withQuery("admin-reports.php", { from, to }), {
    credentials: "include",
  });
}

// Homepage banners

export function fetchAdminBanners() {
  return request("admin-banners.php", { credentials: "include" });
}

export function saveAdminBanner(banner, csrfToken, bannerId = null) {
  return request(
    bannerId
      ? `admin-banners.php?id=${encodeURIComponent(bannerId)}`
      : "admin-banners.php",
    {
      method: bannerId ? "PUT" : "POST",
      credentials: "include",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(banner),
    },
  );
}

export function updateAdminBannerStatus(bannerId, isActive, csrfToken) {
  return request(`admin-banners.php?id=${encodeURIComponent(bannerId)}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ isActive }),
  });
}

export function deleteAdminBanner(bannerId, csrfToken) {
  return request(`admin-banners.php?id=${encodeURIComponent(bannerId)}`, {
    method: "DELETE",
    credentials: "include",
    headers: { "X-CSRF-Token": csrfToken },
  });
}

// Admin account security

export function changeAdminPassword(data, csrfToken) {
  return request("admin-account.php", {
    method: "PATCH",
    credentials: "include",
    headers: { "X-CSRF-Token": csrfToken },
    body: JSON.stringify(data),
  });
}

export function trackOrder(orderCode, phone) {
  return request("track-order.php", {
    method: "POST",
    body: JSON.stringify({ orderCode, phone }),
  });
}
