import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  getCart,
  addToCart as addProductToCart,
  updateCartItem,
  removeCartItem,
  clearCart as clearBackendCart,
} from "./services/cartService";

import "./App.css";
import API_BASE_URL from "./services/apiConfig";

// const API_URL = "http://localhost:8080/api/products";
const API_URL = `${API_BASE_URL}/products`;

const categories = [
  {
    name: "Groceries",
    description: "Pantry staples",
    image: "/images/groceries-category.png",
  },
  {
    name: "Personal Care",
    description: "Daily care essentials",
    image: "/images/personal-care-category.png",
  },
  {
    name: "Household Items",
    description: "Cleaning and laundry",
    image: "/images/household-category.png",
  },
];

const productImages = [
  { keyword: "rice", image: "/images/rice-5kg.png" },
  { keyword: "sugar", image: "/images/sugar-1kg.png" },
  { keyword: "wheat flour", image: "/images/wheat-flour-5kg.png" },
  { keyword: "shampoo", image: "/images/shampoo-650ml.png" },
  { keyword: "bath soap", image: "/images/bath-soap-pack.png" },
  { keyword: "detergent", image: "/images/detergent-1kg.png" },
];

const displayOrder = [
  "rice 5kg",
  "sugar 1kg",
  "wheat flour 5kg",
  "shampoo 650ml",
  "bath soap pack",
  "detergent 1kg",
];

function getProductImage(product) {
  const name = product.name.toLowerCase();

  const matchingImage = productImages.find((item) =>
    name.includes(item.keyword),
  );

  return matchingImage?.image || product.imageUrl || "";
}

function formatPrice(price) {
  return Number(price).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
}

// Convert backend cart response into frontend format.
function mapCartItems(cartResponse) {
  return (cartResponse?.items || []).map((item) => ({
    id: item.productId,
    name: item.productName,
    price: Number(item.unitPrice),
    quantity: item.quantity,
    imageUrl: item.imageUrl || "",
    lineTotal: Number(item.lineTotal),
  }));
}

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartError, setCartError] = useState("");
  const [cartBusy, setCartBusy] = useState(false);

  const [newsletterMessage, setNewsletterMessage] = useState("");

  // Read current customer or admin from sessionStorage.
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const token = sessionStorage.getItem("retailhub_access_token");
      const savedUser = sessionStorage.getItem("retailhub_user");

      return token && savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Load products from Spring Boot.
  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load products.");
        }

        const data = await response.json();

        if (!cancelled) {
          setProducts(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load persistent cart when a customer is logged in.
  useEffect(() => {
    let cancelled = false;

    async function loadCustomerCart() {
      if (!currentUser || currentUser.role !== "CUSTOMER") {
        setCartItems([]);
        return;
      }

      try {
        setCartError("");

        const response = await getCart();

        if (!cancelled) {
          setCartItems(mapCartItems(response));
        }
      } catch (err) {
        if (!cancelled) {
          setCartError(err.message);
        }
      }
    }

    loadCustomerCart();

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  // Product search and category filtering.
  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.category?.name || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        product.category?.name === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    return result.sort((a, b) => {
      const aIndex = displayOrder.indexOf(a.name.toLowerCase());
      const bIndex = displayOrder.indexOf(b.name.toLowerCase());

      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
    });
  }, [products, searchTerm, selectedCategory]);

  // Add product using backend API.
  async function handleAddToCart(product) {
    if (!currentUser || currentUser.role !== "CUSTOMER") {
      setCartError("Please sign in with a customer account before shopping.");

      setCartOpen(true);
      return;
    }

    if (cartBusy) return;

    try {
      setCartBusy(true);
      setCartError("");

      const response = await addProductToCart(product.id, 1);

      setCartItems(mapCartItems(response));
      setCartOpen(true);
    } catch (err) {
      setCartError(err.message);
      setCartOpen(true);
    } finally {
      setCartBusy(false);
    }
  }

  // Increase or decrease quantity using backend APIs.
  async function handleCartQuantityChange(productId, newQuantity) {
    if (cartBusy) return;

    try {
      setCartBusy(true);
      setCartError("");

      const response =
        newQuantity <= 0
          ? await removeCartItem(productId)
          : await updateCartItem(productId, newQuantity);

      setCartItems(mapCartItems(response));
    } catch (err) {
      setCartError(err.message);
    } finally {
      setCartBusy(false);
    }
  }

  // Remove one product.
  async function handleRemoveCartItem(productId) {
    if (cartBusy) return;

    try {
      setCartBusy(true);
      setCartError("");

      const response = await removeCartItem(productId);

      setCartItems(mapCartItems(response));
    } catch (err) {
      setCartError(err.message);
    } finally {
      setCartBusy(false);
    }
  }

  // Clear the entire cart.
  async function handleClearCart() {
    if (cartBusy) return;

    try {
      setCartBusy(true);
      setCartError("");

      const response = await clearBackendCart();

      setCartItems(mapCartItems(response));
    } catch (err) {
      setCartError(err.message);
    } finally {
      setCartBusy(false);
    }
  }

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  // Clear browser authentication session.
  function handleLogout() {
    sessionStorage.removeItem("retailhub_access_token");
    sessionStorage.removeItem("retailhub_user");

    setCurrentUser(null);
    setCartItems([]);
    setCartError("");
    setCartOpen(false);

    window.location.assign("/login");
  }

  function handleNewsletterSubmit(event) {
    event.preventDefault();

    setNewsletterMessage(
      "Newsletter registration will be connected in a later step.",
    );
  }

  return (
    <div className="store" id="top">
      {/* Announcement */}
      <div className="announcement">
        Everyday essentials for your home and family
      </div>

      {/* Header */}
      <header className="header">
        <a className="brand" href="#top">
          Retail<span>Hub</span>
        </a>

        <nav className="main-nav">
          <a href="#top">Home</a>
          <a href="#shop">Shop</a>
          <a href="#categories">Categories</a>
        </nav>

        <div className="header-actions">
          {/* Search */}
          <label className="search-box">
            <img src="/images/search.svg" alt="" />

            <input
              type="search"
              placeholder="Search essentials..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </label>

          {/* Customer and Admin navigation */}
          {currentUser ? (
            <>
              <div className="account-link">
                <img src="/images/user.svg" alt="" />
                <span>Hello, {currentUser.fullName}</span>
              </div>

              {currentUser.role === "ADMIN" ? (
                <Link to="/admin" className="account-link">
                  Admin Dashboard
                </Link>
              ) : (
                <Link to="/orders" className="account-link">
                  My Orders
                </Link>
              )}

              <button
                className="logout-button"
                type="button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <Link className="account-link" to="/login">
              <img src="/images/user.svg" alt="" />
              <span>Sign In</span>
            </Link>
          )}

          {/* Cart */}
          {currentUser?.role === "CUSTOMER" && (
            <button
              className="cart-button"
              onClick={() => {
                setCartOpen(!cartOpen);
                setCartError("");
              }}
              aria-label={`Open cart, ${cartCount} items`}
            >
              <img src="/images/cart.svg" alt="" />
              <span>Cart</span>
              <span className="cart-count">{cartCount}</span>
            </button>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">THE EVERYDAY EDIT</p>

          <h1>Everyday essentials, done better.</h1>

          <p className="hero-description">
            Discover the everyday products you need, all in one convenient
            shopping destination.
          </p>

          <a className="primary-button" href="#shop">
            Shop essentials
            <img src="/images/arrow-right.svg" alt="" />
          </a>

          <p className="hero-note">Simple shopping for everyday living.</p>
        </div>

        <div className="hero-image">
          <img
            src="/images/hero-shopping-bag.png"
            alt="Shopping bag filled with everyday essentials"
          />
        </div>
      </section>

      {/* Benefits */}
      <section className="benefits">
        <div className="benefit">
          <img src="/images/truck.svg" alt="" />
          <div>
            <h3>Local delivery</h3>
            <p>Everyday essentials at your doorstep</p>
          </div>
        </div>

        <div className="benefit">
          <img src="/images/box.svg" alt="" />
          <div>
            <h3>Everyday essentials</h3>
            <p>Products for your daily needs</p>
          </div>
        </div>

        <div className="benefit">
          <img src="/images/shield.svg" alt="" />
          <div>
            <h3>Cash on delivery</h3>
            <p>A convenient payment option</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section" id="categories">
        <div className="section-heading">
          <div>
            <p className="eyebrow">EXPLORE OUR STORE</p>
            <h2>Shop by category</h2>
          </div>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <button
              className={`category-card ${
                selectedCategory === category.name ? "active" : ""
              }`}
              key={category.name}
              onClick={() => {
                setSelectedCategory(category.name);

                document.getElementById("shop")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              <div className="category-content">
                <h3>{category.name}</h3>
                <p>{category.description}</p>

                <span>
                  Explore <img src="/images/arrow-right.svg" alt="" />
                </span>
              </div>

              <img
                className="category-image"
                src={category.image}
                alt={category.name}
              />
            </button>
          ))}
        </div>
      </section>

      {/* Products */}
      <main className="products-section" id="shop">
        <div className="section-heading">
          <div>
            <p className="eyebrow">HANDPICKED FOR EVERYDAY</p>
            <h2>Popular essentials</h2>
          </div>

          <button
            className="text-button"
            onClick={() => setSelectedCategory("All")}
          >
            View all products
          </button>
        </div>

        <div className="filter-row">
          {["All", "Groceries", "Personal Care", "Household Items"].map(
            (category) => (
              <button
                key={category}
                className={`filter-button ${
                  selectedCategory === category ? "selected" : ""
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category === "All" ? "All products" : category}
              </button>
            ),
          )}
        </div>

        {loading && <p className="status-message">Loading products...</p>}

        {error && <p className="error">{error}</p>}

        {!loading && !error && filteredProducts.length === 0 && (
          <p className="status-message">No matching products found.</p>
        )}

        <div className="product-grid">
          {filteredProducts.map((product) => {
            const stock = Number(product.stock);

            const stockLabel =
              stock <= 0
                ? "Out of stock"
                : stock <= 5
                  ? "Low stock"
                  : "In stock";

            return (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  {getProductImage(product) ? (
                    <img src={getProductImage(product)} alt={product.name} />
                  ) : (
                    <span>No image available</span>
                  )}
                </div>

                <div className="product-details">
                  <p className="category">
                    {product.category?.name || "General"}
                  </p>

                  <h3>{product.name}</h3>

                  <div className="product-meta">
                    <strong>{formatPrice(product.price)}</strong>

                    <span
                      className={`stock-badge ${stock <= 5 ? "low-stock" : ""}`}
                    >
                      {stockLabel}
                    </span>
                  </div>

                  <button
                    className="add-cart-button"
                    disabled={
                      stock <= 0 ||
                      cartBusy ||
                      !currentUser ||
                      currentUser.role !== "CUSTOMER"
                    }
                    onClick={() => handleAddToCart(product)}
                  >
                    <img src="/images/plus.svg" alt="" />

                    {stock <= 0
                      ? "Unavailable"
                      : !currentUser
                        ? "Sign in to shop"
                        : cartBusy
                          ? "Please wait..."
                          : "Add to Cart"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Newsletter */}
      <section className="newsletter">
        <div>
          <p className="eyebrow">STAY IN THE LOOP</p>
          <h2>Good finds, straight to your inbox.</h2>
          <p>Keep up with updates from RetailHub.</p>
        </div>

        <form onSubmit={handleNewsletterSubmit}>
          <div className="newsletter-input">
            <input
              type="email"
              placeholder="Enter your email address"
              required
            />

            <button type="submit">Subscribe</button>
          </div>

          {newsletterMessage && (
            <p className="newsletter-message">{newsletterMessage}</p>
          )}
        </form>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="brand" href="#top">
              Retail<span>Hub</span>
            </a>
            <p>Your everyday shopping destination.</p>
          </div>

          <div>
            <h3>Shop</h3>
            <a href="#shop">All products</a>
            <a href="#categories">Categories</a>
          </div>

          <div id="help">
            <h3>Help</h3>
            <a href="#top">Customer support</a>
            <a href="#top">Delivery information</a>
          </div>

          <div id="account">
            <h3>Account</h3>

            {currentUser ? (
              currentUser.role === "ADMIN" ? (
                <Link to="/admin">Admin Dashboard</Link>
              ) : (
                <Link to="/orders">My Orders</Link>
              )
            ) : (
              <Link to="/login">Sign in and orders</Link>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 RetailHub. Everyday shopping made simple.
        </div>
      </footer>

      {/* Persistent Cart Panel */}
      {cartOpen && (
        <div className="cart-overlay">
          <section className="cart-panel">
            <div className="cart-heading">
              <h2>Your cart ({cartCount})</h2>

              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                ×
              </button>
            </div>

            {cartError && (
              <p className="error" role="alert">
                {cartError}
              </p>
            )}

            {cartItems.length === 0 && !cartError && (
              <p>Your cart is empty. Start shopping!</p>
            )}

            {cartItems.length > 0 && (
              <>
                <div className="cart-list">
                  {cartItems.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <div>
                        <h3>{item.name}</h3>
                        <p>{formatPrice(item.price)}</p>
                      </div>

                      <div className="quantity-controls">
                        <button
                          type="button"
                          disabled={cartBusy}
                          onClick={() =>
                            handleCartQuantityChange(item.id, item.quantity - 1)
                          }
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          disabled={cartBusy}
                          onClick={() =>
                            handleCartQuantityChange(item.id, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>

                      <button
                        className="text-button"
                        type="button"
                        disabled={cartBusy}
                        onClick={() => handleRemoveCartItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div className="cart-total">
                  <span>Subtotal</span>
                  <strong>{formatPrice(cartTotal)}</strong>
                </div>

                <button
                  className="text-button"
                  type="button"
                  disabled={cartBusy}
                  onClick={handleClearCart}
                >
                  Clear cart
                </button>

                <Link to="/checkout" className="checkout-link">
                  Proceed to Checkout
                </Link>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
