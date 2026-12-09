import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../utils/adminApi';

const STATUSES = ['pending', 'shipped', 'delivered', 'cancelled'];

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/orders')
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const changeStatus = async (id, status) => {
    setError('');
    try {
      const updated = await api(`/orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setOrders((list) => list.map((o) => (o._id === id ? { ...o, status: updated.status } : o)));
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this order?')) return;
    setError('');
    try {
      await api(`/orders/${id}`, { method: 'DELETE' });
      setOrders((list) => list.filter((o) => o._id !== id));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section className="admin">
      <Link to="/admin" className="back-link">← Back to dashboard</Link>
      <h1 className="section-title">Manage Orders</h1>

      {error && <div className="dash-error">{error}</div>}
      {loading && <p className="muted">Loading orders…</p>}
      {!loading && orders.length === 0 && <p className="empty">No orders yet.</p>}

      {orders.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>User</th>
                <th>Items</th>
                <th>Total</th>
                <th>Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td title={o._id}>{o._id.slice(0, 8)}…</td>
                  <td>
                    {o.user?.name || 'Deleted User'}
                    {o.user?.email && <div className="muted small">{o.user.email}</div>}
                  </td>
                  <td className="small">
                    {(o.orderItems || []).map((i) => `${i.name} ×${i.qty}`).join(', ')}
                  </td>
                  <td>{money(o.totalPrice)}</td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>
                    <select value={o.status} onChange={(e) => changeStatus(o._id, e.target.value)}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s[0].toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button className="danger-btn" onClick={() => remove(o._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}