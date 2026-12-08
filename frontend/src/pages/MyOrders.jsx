import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useCurrency } from "../context/CurrencyContext.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function MyOrders() {
  const { user } = useAuth();
  const { format } = useCurrency();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    axios
      .get(`${API}/api/orders/mine`, {
        headers: { Authorization: `Bearer ${user.token}` },
      })
      .then((res) => setOrders(res.data))
      .catch(() => setError("Could not load your orders."))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="form-card narrow center">
        <h2>Please log in</h2>
        <p className="muted">Log in to see your orders.</p>
        <Link to="/login" className="btn cart-btn">Login</Link>
      </div>
    );
  }

  return (
    <section className="my-orders">
      <h1 className="section-title">My Orders</h1>

      {loading && <p className="muted">Loading orders...</p>}
      {error && <p className="alert error">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="empty">
          <p>You haven't placed any orders yet.</p>
          <Link to="/shop" className="btn cart-btn">Start Shopping</Link>
        </div>
      )}

      <div className="order-list">
        {orders.map((o) => (
          <article className="order-card" key={o._id}>
            <header className="order-head">
              <div>
                <span className="muted small">Order</span>
                <strong className="order-id">#{o._id.slice(-6).toUpperCase()}</strong>
              </div>
              <div>
                <span className="muted small">Placed</span>
                <strong>{new Date(o.createdAt).toLocaleDateString()}</strong>
              </div>
              <div>
                <span className="muted small">Total</span>
                <strong>{format(o.totalPrice)}</strong>
              </div>
              <span className={`status ${o.status.toLowerCase()}`}>{o.status}</span>
            </header>

            <ul className="order-items">
              {o.orderItems.map((i, idx) => (
                <li key={idx}>
                  <img src={i.image} alt="" />
                  <span className="order-item-name">{i.name}</span>
                  <span className="muted">× {i.qty}</span>
                  <span>{format(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>

            <footer className="muted small">
              Ship to: {o.shippingAddress.address}, {o.shippingAddress.city}
              {" · "}Payment: {o.paymentMethod}
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}