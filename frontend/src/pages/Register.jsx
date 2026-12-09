import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import "./forms.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      return setError("Please enter your name.");
    }
    if (form.password !== form.confirm) {
      return setError("Passwords do not match.");
    }

    setLoading(true);
    try {
      const { name, email, password } = form;
      const { data } = await axios.post(`${API}/api/auth/register`, { name, email, password });
      login(data);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const passType = showPassword ? "text" : "password";

  return (
    <div className="form-card narrow">
      <h2>Create account</h2>
      {error && <div className="alert error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <input type="text" name="name" placeholder="Name" required
          value={form.name} onChange={handleChange} />
        <input type="email" name="email" placeholder="Email" required
          value={form.email} onChange={handleChange} />
        <input type={passType} name="password" placeholder="Password (min 6)"
          minLength={6} required value={form.password} onChange={handleChange} />
        <input type={passType} name="confirm" placeholder="Confirm password"
          minLength={6} required value={form.confirm} onChange={handleChange} />

        <label className="show-pass">
          <input type="checkbox" checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)} />
          Show password
        </label>

        <button className="submit-btn" disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="form-foot">Already have an account? <Link to="/login">Login</Link></p>
    </div>
  );
}