import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useCurrency } from "../context/CurrencyContext.jsx";
import "./forms.css";
import ImageUpload from "../components/ImageUpload.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const SPEC_KEYS = ["ram", "storage", "processor", "screenSize", "battery"];

export default function EditProduct() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toUSD } = useCurrency();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [priceCurrency, setPriceCurrency] = useState("USD");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
<ImageUpload onUploaded={(url) => setForm((prev) => ({ ...prev, image: url }))} />
  // Load the product and fill the form
  useEffect(() => {
    axios
      .get(`${API}/api/products/${id}`)
      .then(({ data }) => {
        const specs = {};
        SPEC_KEYS.forEach((k) => (specs[k] = data.specifications?.[k] || ""));
        setForm({
          name: data.name,
          brand: data.brand || "",
          category: data.category,
          price: data.price, // stored in USD
          countInStock: data.countInStock,
          image: data.image,
          description: data.description,
          specifications: specs,
        });
      })
      .catch(() => setMessage({ type: "error", text: "Product not found." }));
  }, [id]);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSpecChange = (e) =>
    setForm((prev) => ({
      ...prev,
      specifications: { ...prev.specifications, [e.target.name]: e.target.value },
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    const specifications = Object.fromEntries(
      Object.entries(form.specifications).filter(([, v]) => v.trim() !== "")
    );

    try {
      await axios.put(
        `${API}/api/products/${id}`,
        {
          ...form,
          specifications,
          // Always store the price in USD
          price: Math.round(toUSD(Number(form.price), priceCurrency) * 100) / 100,
          countInStock: Number(form.countInStock),
        },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      navigate("/admin");
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to update product.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!form) {
    return message.text ? (
      <p className="alert error">{message.text}</p>
    ) : (
      <p className="muted detail-msg">Loading...</p>
    );
  }

  return (
    <div className="form-card">
      <Link to="/admin" className="back-link">← Back to Dashboard</Link>
      <h2>Edit Product</h2>
      {message.text && <div className={`alert ${message.type}`}>{message.text}</div>}

      <form onSubmit={handleSubmit}>
        <div className="grid-3">
          <input name="name" placeholder="Product Name" required
            value={form.name} onChange={handleChange} />
          <input name="brand" placeholder="Brand" required
            value={form.brand} onChange={handleChange} />
          <select name="category" value={form.category} onChange={handleChange}>
            <option value="Laptops">Laptops</option>
            <option value="Smartphones">Smartphones</option>
            <option value="Tablets">Tablets</option>
            <option value="Accessories">Accessories</option>
            <option value="Monitors">Monitors</option>
          </select>
        </div>

        <div className="grid-3">
          <div className="price-field">
            <input type="number" name="price" placeholder="Price" min="0" step="0.01" required
              value={form.price} onChange={handleChange} />
            <select value={priceCurrency} onChange={(e) => setPriceCurrency(e.target.value)}>
              <option value="USD">USD</option>
              <option value="ETB">ETB</option>
            </select>
          </div>
          <input type="number" name="countInStock" placeholder="Count In Stock" min="0" required
            value={form.countInStock} onChange={handleChange} />
          <input type="url" name="image" placeholder="Image URL" required
            value={form.image} onChange={handleChange} />
        </div>

        {form.image && (
          <div className="image-preview">
            <img src={form.image} alt="Preview"
              onError={(e) => (e.target.style.display = "none")} />
          </div>
        )}

        <hr className="divider" />
        <h3>Specifications</h3>
        <div className="grid-5">
          {SPEC_KEYS.map((k) => (
            <input key={k} name={k} placeholder={k}
              value={form.specifications[k]} onChange={handleSpecChange} />
          ))}
        </div>

        <textarea name="description" rows="4" placeholder="Product Description" required
          value={form.description} onChange={handleChange} />

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}