import API_BASE_URL from "./apiConfig";
const API_URL = `${API_BASE_URL}/admin/products`;

async function productRequest(endpoint, options = {}) {
  const token = sessionStorage.getItem("retailhub_access_token");

  if (!token) {
    throw new Error("Please sign in as administrator.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail ||
        data?.message ||
        `Product request failed: ${response.status}`,
    );
  }

  return data;
}

export function getAdminProducts() {
  return productRequest("");
}

export function createProduct(product) {
  return productRequest("", {
    method: "POST",
    body: JSON.stringify(product),
  });
}

export function updateProduct(id, product) {
  return productRequest(`/${id}`, {
    method: "PUT",
    body: JSON.stringify(product),
  });
}

export function deactivateProduct(id) {
  return productRequest(`/${id}`, {
    method: "DELETE",
  });
}
