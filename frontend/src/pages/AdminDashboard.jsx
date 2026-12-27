import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllOrders, updateOrderStatus } from "../services/orderService";
import "./Admin.css";

const nextStatuses = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["OUT_FOR_DELIVERY", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

function formatStatus(status) {
  return status.replaceAll("_", " ");
}

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);

  // Load orders when the dashboard opens.
  useEffect(() => {
    let cancelled = false;

    async function fetchOrders() {
      try {
        const data = await getAllOrders();

        if (!cancelled) {
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load customer orders.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh orders.
  async function handleRefresh() {
    try {
      setRefreshing(true);
      setError("");

      const data = await getAllOrders();

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to refresh orders.");
    } finally {
      setRefreshing(false);
    }
  }

  // Update delivery status.
  async function handleStatusChange(orderId, status) {
    try {
      setUpdatingOrder(orderId);
      setError("");

      const updatedOrder = await updateOrderStatus(orderId, status);

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.orderId === orderId ? updatedOrder : order,
        ),
      );
    } catch (err) {
      setError(err.message || "Unable to update order status.");

      // Reload the latest order information.
      try {
        const data = await getAllOrders();

        setOrders(Array.isArray(data) ? data : []);
      } catch (refreshError) {
        setError(refreshError.message);
      }
    } finally {
      setUpdatingOrder(null);
    }
  }

  // Calculate dashboard statistics.
  const activeOrders = orders.filter(
    (order) => !["DELIVERED", "CANCELLED"].includes(order.status),
  );

  const deliveredOrders = orders.filter(
    (order) => order.status === "DELIVERED",
  );

  const totalOrderValue = orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((total, order) => total + Number(order.totalAmount), 0);

  return (
    <main className="admin-page">
      {/* Dashboard Header */}
      <header className="admin-header">
        <div>
          <h1>RetailHub Admin</h1>
          <p>Order and delivery management</p>
        </div>

        {/* Header Navigation */}
        <div className="admin-header-actions">
          <Link to="/" className="admin-store-link">
            View Store
          </Link>

          <Link to="/admin/products" className="admin-store-link">
            Manage Products
          </Link>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing || loading}
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </header>

      <section className="admin-content">
        {/* Dashboard Statistics */}
        <div className="admin-stats">
          <article>
            <span>Total Orders</span>
            <strong>{orders.length}</strong>
          </article>

          <article>
            <span>Active Orders</span>
            <strong>{activeOrders.length}</strong>
          </article>

          <article>
            <span>Delivered Orders</span>
            <strong>{deliveredOrders.length}</strong>
          </article>

          <article>
            <span>Total Order Value</span>
            <strong>₹{totalOrderValue.toFixed(2)}</strong>
          </article>
        </div>

        {/* Customer Orders */}
        <div className="admin-orders-heading">
          <div>
            <h2>Customer Orders</h2>
            <p>Manage customer orders and delivery progress.</p>
          </div>
        </div>

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}

        {loading && <p className="admin-message">Loading customer orders...</p>}

        {!loading && orders.length === 0 && !error && (
          <p className="admin-message">No customer orders found.</p>
        )}

        {/* Order Cards */}
        <div className="admin-order-list">
          {orders.map((order) => {
            const availableStatuses = nextStatuses[order.status] || [];

            return (
              <article className="admin-order-card" key={order.orderId}>
                {/* Order Details */}
                <div className="admin-order-heading">
                  <div>
                    <h3>Order #{order.orderId}</h3>

                    <p>{new Date(order.createdAt).toLocaleString("en-IN")}</p>
                  </div>

                  <span className="admin-status">
                    {formatStatus(order.status)}
                  </span>
                </div>

                {/* Ordered Products */}
                <div className="admin-order-details">
                  <h4>Ordered Products</h4>

                  {order.items.map((item, index) => (
                    <p key={`${item.productId}-${index}`}>
                      {item.productName} × {item.quantity}
                      {" — ₹"}
                      {Number(item.lineTotal).toFixed(2)}
                    </p>
                  ))}
                </div>

                {/* Delivery Information */}
                <div className="admin-delivery-details">
                  <p>
                    <strong>Delivery Address:</strong> {order.deliveryAddress},{" "}
                    {order.city}, {order.state} - {order.postalCode}
                  </p>

                  <p>
                    <strong>Phone:</strong> {order.phone}
                  </p>

                  <p>
                    <strong>Payment:</strong> Cash on Delivery
                  </p>
                </div>

                {/* Order Total and Status Update */}
                <div className="admin-order-footer">
                  <strong>
                    Total: ₹{Number(order.totalAmount).toFixed(2)}
                  </strong>

                  {availableStatuses.length > 0 ? (
                    <select
                      value=""
                      disabled={updatingOrder === order.orderId}
                      onChange={(event) => {
                        const selectedStatus = event.target.value;

                        if (selectedStatus) {
                          handleStatusChange(order.orderId, selectedStatus);
                        }
                      }}
                    >
                      <option value="">
                        {updatingOrder === order.orderId
                          ? "Updating..."
                          : "Update Status"}
                      </option>

                      {availableStatuses.map((status) => (
                        <option value={status} key={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="admin-final-status">
                      {order.status === "DELIVERED"
                        ? "Order Delivered"
                        : "Order Cancelled"}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default AdminDashboard;
