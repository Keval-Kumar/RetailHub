import API_BASE_URL from "./apiConfig";

const API_URL = `${API_BASE_URL}/cart`;

// Common function for communicating with the Cart API.
async function cartRequest(endpoint, options = {}) {
  const token = sessionStorage.getItem("retailhub_access_token");

  if (!token) {
    throw new Error("Please sign in to use your shopping cart.");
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
    if (response.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    if (response.status === 403) {
      throw new Error("You are not authorized to perform this action.");
    }

    throw new Error(data?.message || "Unable to process your cart request.");
  }

  return data;
}

// Retrieve the customer's cart.
export function getCart() {
  return cartRequest("");
}

// Add a product to the cart.
export function addToCart(productId, quantity = 1) {
  return cartRequest("/items", {
    method: "POST",
    body: JSON.stringify({
      productId,
      quantity,
    }),
  });
}

// Update the quantity of an existing cart item.
export function updateCartItem(productId, quantity) {
  return cartRequest(`/items/${productId}`, {
    method: "PUT",
    body: JSON.stringify({
      quantity,
    }),
  });
}

// Remove an individual product.
export function removeCartItem(productId) {
  return cartRequest(`/items/${productId}`, {
    method: "DELETE",
  });
}

// Remove all products from the cart.
export function clearCart() {
  return cartRequest("", {
    method: "DELETE",
  });
}
