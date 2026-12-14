import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import "./forms.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ManageCoupons() {
  const { user } = useAuth();
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({ code: "", percent: "", expiresAt: "", usageLimit: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const headers = { headers: { Authorization: `Bearer ${user.token}` } };

  const load = useCallback(() => {
    axios
      .get(`${API}/api/coupons`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then((res) => setCoupons(res.data))
      .catch(() => setError("Could not load coupons."));
  }, [user.token]);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await axios.post(`${API}/api/coupons`, form, headers);
      setForm({ code: "", percent: "", expiresAt: "", usageLimit: "" });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create the coupon.");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (id) => {
    await axios.put(`${API}/api/coupons/${id}/toggle`, {}, headers);
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this coupon?")) return;
    await axios.delete(`${API}/api/coupons/${id}`, headers);
    load();
  };

  return (
    <div className="form-card">
      <Link to="/admin" className="back-link">← Back to Dashboard</Link>
      <h2>Coupons</h2>
      {error && <div className="alert error">{error}</div>}

      <form onSubmit={create}>
        <div className="grid-3">
          <input name="code" placeholder="Code (e.g. WELCOME10)" required maxLength={20}
            value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
          <input name="percent" type="number" min="1" max="90" placeholder="Discount % (1-90)" required
            value={form.percent} onChange={handleChange} />
          <input name="usageLimit" type="number" min="0" placeholder="Max uses (0 = unlimited)"
            value={form.usageLimit} onChange={handleChange} />
        </div>
        <label className="muted small">Expires on (optional)</label>
        <input name="expiresAt" type="date" value={form.expiresAt} onChange={handleChange} />
        <button className="submit-btn" disabled={saving}>{saving ? "Saving..." : "Create coupon"}</button>
      </form>

      <hr className="divider" />

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr><th>Code</th><th>Off</th><th>Used</th><th>Expires</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c._id}>
                <td><strong>{c.code}</strong></td>
                <td>{c.percent}%</td>
                <td>{c.used}{c.usageLimit > 0 ? ` / ${c.usageLimit}` : ""}</td>
                <td>{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : "Never"}</td>
                <td>
                  <button className="edit-btn" onClick={() => toggle(c._id)}>
                    {c.active ? "Active" : "Off"}
                  </button>
                </td>
                <td><button className="danger-btn" onClick={() => remove(c._id)}>Delete</button></td>
              </tr>
            ))}
            {coupons.length === 0 && <tr><td colSpan="6" className="muted">No coupons yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}