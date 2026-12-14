import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useCurrency } from "../context/CurrencyContext.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Cart() {
  const { items, total, discount, finalTotal, coupon, setCoupon, updateQty, removeFromCart } = useCart();
  const { user } = useAuth();
  const { format } = useCurrency();
  const navigate = useNavigate();

  const [code, setCode] = useState("");
  const [couponMsg, setCouponMsg] = useState({ type: "", text: "" });
  const [applying, setApplying] = useState(false);

  const applyCoupon = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    if (!user) return setCouponMsg({ type: "error", text: "Please log in to use a coupon." });

    setApplying(true);
    setCouponMsg({ type: "", text: "" });
    try {
      const { data } = await axios.post(
        `${API}/api/coupons/validate`,
        { code },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setCoupon({ code: data.code, percent: data.percent });
      setCode("");
      setCouponMsg({ type: "success", text: `${data.code} applied: ${data.percent}% off.` });
    } catch (err) {
      setCouponMsg({ type: "error", text: err.response?.data?.message || "Could not apply the coupon." });
    } finally {
      setApplying(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="cart-empty">
        <h1 className="section-title">Your cart is empty</h1>
        <p className="muted">Add some products to get started.</p>
        <Link to="/" className="btn cart-btn">Back to Home</Link>
        <Link to="/shop" className="btn-outline cart-btn">Browse Shop</Link>
      </section>
    );
  }

  return (
    <section className="cart">
      <Link to="/" className="back-link">← Continue Shopping</Link>
      <h1 className="section-title">Shopping Cart</h1>

      <div className="cart-layout">
        <div className="cart-list">
          {items.map(({ product, qty }) => (
            <div className="cart-item" key={product._id}>
              <img src={product.image} alt={product.name} />

              <div className="cart-item-info">
                <Link to={`/product/${product._id}`} className="cart-item-name">
                  {product.name}
                </Link>
                <span className="price small">{format(product.price)}</span>
              </div>

              <div className="qty-box">
                <button onClick={() => updateQty(product._id, qty - 1)} disabled={qty <= 1}>−</button>
                <span>{qty}</span>
                <button onClick={() => updateQty(product._id, qty + 1)}>+</button>
              </div>

              <strong className="line-total">{format(product.price * qty)}</strong>

              <button
                className="remove-btn"
                onClick={() => removeFromCart(product._id)}
                aria-label={`Remove ${product.name}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h2>Order Summary</h2>

          {coupon ? (
            <div className="coupon-applied">
              <span>🏷️ {coupon.code} (−{coupon.percent}%)</span>
              <button onClick={() => { setCoupon(null); setCouponMsg({ type: "", text: "" }); }}>Remove</button>
            </div>
          ) : (
            <form className="coupon-form" onSubmit={applyCoupon}>
              <input
                placeholder="Coupon code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={20}
              />
              <button disabled={applying}>{applying ? "..." : "Apply"}</button>
            </form>
          )}
          {couponMsg.text && <p className={`coupon-msg ${couponMsg.type}`}>{couponMsg.text}</p>}

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{format(total)}</span>
          </div>
          {discount > 0 && (
            <div className="summary-row discount-row">
              <span>Discount</span>
              <span>−{format(discount)}</span>
            </div>
          )}
          <div className="summary-row">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{format(finalTotal)}</span>
          </div>
          <button className="submit-btn" onClick={() => navigate("/checkout")}>
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </section>
  );
}