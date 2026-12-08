import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useCurrency } from "../context/CurrencyContext.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const STATUSES = ["Pending", "Shipped", "Delivered", "Cancelled"];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { format } = useCurrency();
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  const auth = { headers: { Authorization: `Bearer ${user.token}` } };

  const load = useCallback(async () => {
    try {
      const [s, p, o, u] = await Promise.all([
        axios.get(`${API}/api/admin/stats`, auth),
        axios.get(`${API}/api/products`),
        axios.get(`${API}/api/orders`, auth),
        axios.get(`${API}/api/admin/users`, auth),
      ]);
      setStats(s.data);
      setProducts(p.data);
      setOrders(o.data);
      setUsers(u.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load dashboard data.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.token]);

  useEffect(() => {
    load();
  }, [load]);

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await axios.delete(`${API}/api/products/${id}`, auth);
    setProducts((prev) => prev.filter((p) => p._id !== id));
  };

  const changeStatus = async (id, status) => {
    const { data } = await axios.put(`${API}/api/orders/${id}/status`, { status }, auth);
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status: data.status } : o)));
  };

  const deleteOrder = async (id) => {
    if (!window.confirm("Delete this order?")) return;
    await axios.delete(`${API}/api/orders/${id}`, auth);
    setOrders((prev) => prev.filter((o) => o._id !== id));
  };

  const tabs = [
    ["overview", "Overview"],
    ["products", "Manage Products"],
    ["orders", "Manage Orders"],
    ["users", "Users Directory"],
  ];

  return (
    <section className="admin">
      <h1 className="section-title">Admin Dashboard</h1>
      <p className="muted">Welcome back, {user.name}</p>

      <div className="admin-tabs">
        <Link to="/admin/add-product" className="btn-add">+ Add Product</Link>
        {tabs.map(([key, label]) => (
          <button
            key={key}
            className={tab === key ? "tab active" : "tab"}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="alert error">{error}</p>}

      {tab === "overview" && (
        <div className="stat-grid">
          {!stats ? (
            <p className="muted">Loading metrics...</p>
          ) : (
            <>
              <div className="stat"><span>Revenue</span><strong>{format(stats.revenue)}</strong></div>
              <div className="stat"><span>Orders</span><strong>{stats.orders}</strong></div>
              <div className="stat"><span>Products</span><strong>{stats.products}</strong></div>
              <div className="stat"><span>Users</span><strong>{stats.users}</strong></div>
            </>
          )}
        </div>
      )}

      {tab === "products" && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th></th><th>Name</th><th>Brand</th><th>Price</th><th>Stock</th><th></th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td><img src={p.image} alt="" className="thumb" /></td>
                  <td>{p.name}</td>
                  <td>{p.brand}</td>
                  <td>{format(p.price)}</td>
                  <td>{p.countInStock}</td>
                  <td className="row-actions"></td>
  <Link to={`/admin/edit-product/${p._id}`} className="edit-btn">Edit</Link>
  <button className="danger-btn" onClick={() => deleteProduct(p._id)}>Delete</button>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan="6" className="muted">No products yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === "orders" && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>{o.user?.name || "Deleted user"}<br /><span className="muted small">{o.shippingAddress?.city}, {o.shippingAddress?.phone}</span></td>
                  <td>{o.orderItems.map((i) => `${i.name} × ${i.qty}`).join(", ")}</td>
                  <td>{format(o.totalPrice)}</td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>
                    <select value={o.status} onChange={(e) => changeStatus(o._id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td><button className="danger-btn" onClick={() => deleteOrder(o._id)}>Delete</button></td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan="6" className="muted">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === "users" && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}