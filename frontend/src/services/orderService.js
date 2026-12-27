import API_BASE_URL from "./apiConfig";
const API_URL = API_BASE_URL;

async function orderRequest(endpoint, options = {}) {
  const token = sessionStorage.getItem("retailhub_access_token");

  if (!token) {
    throw new Error("Please sign in to continue.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || `Request failed with status ${response.status}`,
    );
  }

  return data;
}

// Customer: place an order.
export function placeOrder(orderDetails) {
  return orderRequest("/orders", {
    method: "POST",
    body: JSON.stringify(orderDetails),
  });
}

// Customer: retrieve personal order history.
export function getMyOrders() {
  return orderRequest("/orders");
}

// Customer: retrieve one order.
export function getMyOrder(orderId) {
  return orderRequest(`/orders/${orderId}`);
}

// Admin: retrieve all customer orders.
export function getAllOrders() {
  return orderRequest("/admin/orders");
}

// Admin: update delivery status.
export function updateOrderStatus(orderId, status) {
  return orderRequest(`/admin/orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
