import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCart } from "../services/cartService";
import { placeOrder } from "../services/orderService";
import "./Checkout.css";

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [formData, setFormData] = useState({
    deliveryAddress: "",
    city: "",
    state: "",
    postalCode: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCart() {
      try {
        const data = await getCart();
        setCart(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadCart();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!cart?.items?.length) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setSubmitting(true);

      const order = await placeOrder(formData);

      navigate("/orders", {
        replace: true,
        state: { successOrderId: order.orderId },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <main className="checkout-page">Loading your cart...</main>;
  }

  return (
    <main className="checkout-page">
      <section className="checkout-card">
        <Link to="/" className="checkout-brand">
          RetailHub
        </Link>

        <h1>Checkout</h1>
        <p>Enter your delivery information to place your order.</p>

        {cart?.items?.length ? (
          <>
            <div className="checkout-summary">
              <h2>Order Summary</h2>

              {cart.items.map((item) => (
                <div className="checkout-item" key={item.productId}>
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <strong>₹{Number(item.lineTotal).toFixed(2)}</strong>
                </div>
              ))}

              <div className="checkout-total">
                <span>Total</span>
                <strong>₹{Number(cart.total).toFixed(2)}</strong>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="checkout-form">
              <h2>Delivery Details</h2>

              <label>Delivery Address</label>
              <textarea
                name="deliveryAddress"
                value={formData.deliveryAddress}
                onChange={handleChange}
                placeholder="House number, street and area"
                maxLength={500}
                required
              />

              <label>City</label>
              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
              />

              <label>State</label>
              <input
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
              />

              <label>Postal Code</label>
              <input
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                maxLength={10}
                required
              />

              <label>Contact Phone</label>
              <input
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                maxLength={20}
                required
              />

              <div className="payment-information">
                **Payment Method: Cash on Delivery**
              </div>

              {error && <p className="checkout-error">{error}</p>}

              <button type="submit" disabled={submitting}>
                {submitting ? "Placing Order..." : "Place Order"}
              </button>
            </form>
          </>
        ) : (
          <div>
            <p>Your cart is empty.</p>
            <Link to="/">Continue shopping</Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default Checkout;
