import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../utils/adminApi';

export default function Profile() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem('user')) || {};
  } catch {
    user = {};
  }
  const isAdmin = user.role === 'admin' || user.isAdmin === true;

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    api('/orders/mine')
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Full reload so the navbar and cart reset too
    window.location.href = '/login';
  };

  return (
    <section className="profile">
      <div className="profile-card">
        <div className="page-head">
          <h1 className="section-title">My Profile</h1>
          <button className="danger-btn" onClick={logout}>Logout</button>
        </div>
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <span className={`role-badge ${isAdmin ? 'admin-role' : 'user-role'}`}>
          Account Type: {isAdmin ? 'ADMIN' : 'USER'}
        </span>
        {isAdmin && (
          <p style={{ marginTop: 14 }}>
            <Link to="/admin" className="btn-add">Go to Admin Dashboard</Link>
          </p>
        )}
      </div>

      <h2 className="profile-sub">Order History</h2>
      {loading && <p className="muted">Fetching your orders…</p>}
      {error && <div className="dash-error">{error}</div>}
      {!loading && !error && orders.length === 0 && (
        <p className="empty">
          No orders yet. <Link to="/shop" className="back-link">Start shopping</Link>
        </p>
      )}

      <div className="order-list">
        {orders.map((o) => (
          <div className="order-card" key={o._id}>
            <div className="order-head">
              <div>
                <span className="muted small">Order ID</span>
                <span className="order-id">{o._id}</span>
              </div>
              <div>
                <span className="muted small">Placed On</span>
                <span>{new Date(o.createdAt).toLocaleDateString()}</span>
              </div>
              <div>
                <span className="muted small">Total</span>
                <span>{money(o.totalPrice)}</span>
              </div>
              <span className={`status ${o.status}`}>
                {o.status[0].toUpperCase() + o.status.slice(1)}
              </span>
            </div>
            <ul className="order-items">
              {(o.orderItems || []).map((i, idx) => (
                <li key={idx}>
                  {i.image ? <img src={i.image} alt="" /> : <span />}
                  <span className="order-item-name">{i.name}</span>
                  <span className="muted">×{i.qty}</span>
                  <span>{money(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}