import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import "./forms.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) return setError("Passwords do not match.");

    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/auth/reset-password/${token}`, { password });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (message) {
    return (
      <div className="form-card narrow center">
        <h2>Password updated ✓</h2>
        <p className="muted">{message}</p>
        <Link to="/login" className="btn cart-btn">Login</Link>
      </div>
    );
  }

  return (
    <div className="form-card narrow">
      <h2>Choose a new password</h2>
      {error && <div className="alert error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <input type="password" placeholder="New password (min 6)" minLength={6} required
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <input type="password" placeholder="Confirm new password" minLength={6} required
          value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <button className="submit-btn" disabled={loading}>
          {loading ? "Saving..." : "Update password"}
        </button>
      </form>
    </div>
  );
}