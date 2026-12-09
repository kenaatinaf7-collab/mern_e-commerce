import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const CURRENCY = 'Br'; // change to 'ETB ' or '$' if you want

// Reads the logged-in user and token from localStorage.
// If your app stores them under other names, change these two lines.
const getToken = () => localStorage.getItem('token');
const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user')) || {};
  } catch {
    return {};
  }
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const user = getUser();

  useEffect(() => {
    fetch(`${API}/admin/stats`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error('Could not load dashboard stats.');
        return r.json();
      })
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  const cards = [
    { label: 'Total Orders', value: stats?.totalOrders },
    { label: 'Total Products', value: stats?.totalProducts },
    { label: 'Total Users', value: stats?.totalUsers },
    {
      label: 'Total Revenue',
      value:
        stats && `${CURRENCY}${Number(stats.totalRevenue).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
    },
  ];

  return (
    <div className="dash">
      <p className="dash-welcome">
        Welcome back, <strong>{user.name || 'Admin'}</strong>
      </p>

      {error && <div className="dash-error">{error}</div>}

      <div className="dash-stats">
        {cards.map((c) => (
          <div className="dash-stat" key={c.label}>
            <span className="dash-stat-label">{c.label}</span>
            <span className="dash-stat-value">{c.value ?? '–'}</span>
          </div>
        ))}
      </div>

      <section className="dash-controls">
        <h2>Administrative Controls</h2>
        <div className="dash-actions">
          <Link to="/admin/add-product" className="dash-btn dash-btn-primary">
            + Add Product
          </Link>
          <Link to="/admin/products" className="dash-btn">
            📦 Manage Products
          </Link>
          <Link to="/admin/orders" className="dash-btn">
            🚚 Manage Orders
          </Link>
          <Link to="/admin/users" className="dash-btn">
            👥 Users Directory
          </Link>
        </div>
      </section>
    </div>
  );
}
