const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:7070/shalvar-market/server/api";

async function request(endpoint) {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`);
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "خطا در دریافت اطلاعات از سرور.");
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