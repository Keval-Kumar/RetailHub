import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deactivateProduct,
} from "../services/productService";

import "./AdminProducts.css";

const initialForm = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  stock: "",
  categoryId: "1",
};

const categories = [
  { id: 1, name: "Groceries" },
  { id: 2, name: "Personal Care" },
  { id: 3, name: "Household Items" },
];

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load products when the page opens.
  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      try {
        const data = await getAdminProducts();

        if (!cancelled) {
          setProducts(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load products.");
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

  // Refresh product list.
  async function handleRefresh() {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminProducts();

      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to refresh products.");
    } finally {
      setLoading(false);
    }
  }

  // Handle input changes.
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // Reset the form.
  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  // Load selected product into the form.
  function handleEdit(product) {
    setEditingId(product.id);

    setForm({
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      imageUrl: product.imageUrl || "",
      stock: String(product.stock),
      categoryId: String(product.category.id),
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Add or update product.
  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        imageUrl: form.imageUrl.trim(),
        stock: Number(form.stock),
        categoryId: Number(form.categoryId),
      };

      if (
        !productData.name ||
        !Number.isFinite(productData.price) ||
        productData.price <= 0 ||
        !Number.isInteger(productData.stock) ||
        productData.stock < 0
      ) {
        throw new Error("Please enter valid product details.");
      }

      if (editingId !== null) {
        await updateProduct(editingId, productData);
        setSuccess("Product updated successfully.");
      } else {
        await createProduct(productData);
        setSuccess("Product added successfully.");
      }

      resetForm();

      const updatedProducts = await getAdminProducts();

      setProducts(Array.isArray(updatedProducts) ? updatedProducts : []);
    } catch (err) {
      setError(err.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  }

  // Deactivate product without permanently deleting its record.
  async function handleDeactivate(product) {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${product.name}?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deactivateProduct(product.id);

      if (editingId === product.id) {
        resetForm();
      }

      const updatedProducts = await getAdminProducts();

      setProducts(Array.isArray(updatedProducts) ? updatedProducts : []);

      setSuccess("Product deactivated successfully.");
    } catch (err) {
      setError(err.message || "Unable to deactivate product.");
    }
  }

  return (
    <main className="admin-products-page">
      {/* Page Header */}
      <header className="admin-products-header">
        <div>
          <h1>Product Management</h1>
          <p>Add products and manage inventory.</p>
        </div>

        <Link to="/admin">Back to Dashboard</Link>
      </header>

      <section className="admin-products-content">
        {/* Product Form */}
        <section className="product-form-card">
          <h2>{editingId !== null ? "Edit Product" : "Add New Product"}</h2>

          <form onSubmit={handleSubmit} className="admin-product-form">
            <label htmlFor="product-name">Product Name</label>

            <input
              id="product-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={150}
              required
            />

            <label htmlFor="product-description">Description</label>

            <textarea
              id="product-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              maxLength={500}
            />

            <div className="product-form-row">
              <div>
                <label htmlFor="product-price">Price (₹)</label>

                <input
                  id="product-price"
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="product-stock">Stock</label>

                <input
                  id="product-stock"
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <label htmlFor="product-image">Image URL</label>

            <input
              id="product-image"
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              maxLength={255}
              placeholder="Optional image URL"
            />

            <label htmlFor="product-category">Category</label>

            <select
              id="product-category"
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              required
            >
              {categories.map((category) => (
                <option value={category.id} key={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {error && (
              <p className="admin-product-error" role="alert">
                {error}
              </p>
            )}

            {success && <p className="admin-product-success">{success}</p>}

            <div className="product-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Product"
                    : "Add Product"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="product-cancel-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Product List */}
        <section className="admin-product-list-section">
          <div className="admin-product-list-heading">
            <h2>All Products ({products.length})</h2>

            <button type="button" onClick={handleRefresh} disabled={loading}>
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loading && <p>Loading products...</p>}

          {!loading && products.length === 0 && <p>No products found.</p>}

          <div className="admin-product-list">
            {products.map((product) => (
              <article className="admin-product-card" key={product.id}>
                <div>
                  <h3>{product.name}</h3>

                  <p>{product.category?.name || "General"}</p>

                  <p>Price: ₹{Number(product.price).toFixed(2)}</p>

                  <p>Stock: {product.stock}</p>

                  <span
                    className={
                      product.active ? "product-active" : "product-inactive"
                    }
                  >
                    {product.active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="admin-product-actions">
                  <button type="button" onClick={() => handleEdit(product)}>
                    Edit
                  </button>

                  {product.active && (
                    <button
                      type="button"
                      className="product-deactivate-button"
                      onClick={() => handleDeactivate(product)}
                    >
                      Deactivate
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}

export default AdminProducts;
