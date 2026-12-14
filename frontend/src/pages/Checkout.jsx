import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useCurrency } from "../context/CurrencyContext.jsx";
import "./forms.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Checkout() {
  const { user } = useAuth();
  const { items, total, discount, finalTotal, coupon, setCoupon, clearCart } = useCart();
  const { format } = useCurrency();

  const [form, setForm] = useState({ address: "", city: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post(
        `${API}/api/orders`,
        {
          items: items.map((i) => ({ product: i.product._id, qty: i.qty })),
          shippingAddress: form,
          paymentMethod: "Cash on Delivery",
          couponCode: coupon?.code,
        },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      clearCart();
      setOrderId(data._id);
    } catch (err) {
      const message = err.response?.data?.message || "Could not place the order.";
      // An expired or used-up coupon is removed so the customer can try again
      if (message === "This coupon is not valid.") setCoupon(null);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (orderId) {
    return (
      <div className="form-card narrow center">
        <h2>Order placed 🎉</h2>
        <p className="muted">Order ID: #{orderId.slice(-6).toUpperCase()}</p>
        <p className="form-foot">Payment: Cash on Delivery</p>
        <Link to="/orders" className="btn cart-btn">View My Orders</Link>
        <Link to="/" className="btn-outline cart-btn">Back to Home</Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="form-card narrow center">
        <h2>Please log in</h2>
        <p className="muted">You need an account to place an order.</p>
        <Link to="/login" className="btn cart-btn">Login</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="form-card narrow center">
        <h2>Your cart is empty</h2>
        <Link to="/shop" className="btn cart-btn">Browse Shop</Link>
      </div>
    );
  }

  return (
    <div className="form-card">
      <Link to="/cart" className="back-link">← Back to Cart</Link>
      <h2>Checkout</h2>
      {error && <div className="alert error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <input name="address" placeholder="Street address" required
          value={form.address} onChange={handleChange} />
        <div className="grid-3">
          <input name="city" placeholder="City" required
            value={form.city} onChange={handleChange} />
          <input name="phone" placeholder="Phone number" required
            value={form.phone} onChange={handleChange} />
          <input value="Cash on Delivery" disabled readOnly />
        </div>

        <hr className="divider" />
        <h3>Your items</h3>
        {items.map(({ product, qty }) => (
          <div className="summary-row" key={product._id}>
            <span>{product.name} × {qty}</span>
            <span>{format(product.price * qty)}</span>
          </div>
        ))}

        {discount > 0 && (
          <>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{format(total)}</span>
            </div>
            <div className="summary-row discount-row">
              <span>Coupon {coupon.code} (−{coupon.percent}%)</span>
              <span>−{format(discount)}</span>
            </div>
          </>
        )}
        <div className="summary-row total">
          <span>Total</span>
          <span>{format(finalTotal)}</span>
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "Placing order..." : "Place Order"}
        </button>
      </form>
    </div>
  );
}