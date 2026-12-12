import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./forms.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const { data } = await axios.post(`${API}/api/auth/forgot-password`, { email });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card narrow">
      <h2>Forgot password</h2>
      <p className="muted small">Enter your email and we will send you a reset link.</p>
      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert success">{message}</div>}
      <form onSubmit={handleSubmit}>
        <input type="email" placeholder="Email" required value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <button className="submit-btn" disabled={loading}>
          {loading ? "Sending..." : "Send reset link"}
        </button>
      </form>
      <p className="form-foot"><Link to="/login">Back to login</Link></p>
    </div>
  );
}