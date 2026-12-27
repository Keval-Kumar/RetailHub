import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getMyOrders } from "../services/orderService";
import "./Orders.css";

function MyOrders() {
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await getMyOrders();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  function formatStatus(status) {
    return status.replaceAll("_", " ");
  }

  return (
    <main className="orders-page">
      <header className="orders-header">
        <Link to="/" className="orders-brand">
          RetailHub
        </Link>
        <Link to="/">Continue Shopping</Link>
      </header>

      <section className="orders-content">
        <h1>My Orders</h1>
        <p>View your purchases and delivery progress.</p>

        {location.state?.successOrderId && (
          <p className="orders-success">
            Your order #{location.state.successOrderId} was placed successfully!
          </p>
        )}

        {loading && <p>Loading your orders...</p>}

        {error && <p className="orders-error">{error}</p>}

        {!loading && !error && orders.length === 0 && (
          <p>You have not placed any orders yet.</p>
        )}

        {orders.map((order) => (
          <article className="order-card" key={order.orderId}>
            <div className="order-heading">
              <div>
                <h2>Order #{order.orderId}</h2>
                <p>{new Date(order.createdAt).toLocaleString("en-IN")}</p>
              </div>

              <span className="order-status">{formatStatus(order.status)}</span>
            </div>

            <div className="order-products">
              {order.items.map((item, index) => (
                <div
                  className="order-product"
                  key={`${item.productId}-${index}`}
                >
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <strong>₹{Number(item.lineTotal).toFixed(2)}</strong>
                </div>
              ))}
            </div>

            <div className="order-information">
              <p>Payment: Cash on Delivery</p>
              <p>
                Delivery: {order.city}, {order.state} - {order.postalCode}
              </p>
              <p>Contact: {order.phone}</p>
            </div>

            <div className="order-total">
              <span>Order Total</span>
              <strong>₹{Number(order.totalAmount).toFixed(2)}</strong>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

export default MyOrders;
