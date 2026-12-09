import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCurrency } from "../context/CurrencyContext.jsx";
import "./forms.css";
import ImageUpload from "../components/ImageUpload.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const emptyForm = {
  name: "",
  brand: "",
  category: "Laptops",
  price: "",
  countInStock: "",
  image: "",
  description: "",
  specifications: { ram: "", storage: "", processor: "", screenSize: "", battery: "" },
};

export default function AddProduct() {
  const { user } = useAuth();
  const { toUSD } = useCurrency();

  const [formData, setFormData] = useState(emptyForm);
  const [priceCurrency, setPriceCurrency] = useState("USD");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSpecChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      specifications: { ...prev.specifications, [name]: value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    // Skip empty specs
    const specifications = Object.fromEntries(
      Object.entries(formData.specifications).filter(([, v]) => v.trim() !== "")
    );

    const payload = {
      ...formData,
      specifications,
      // Always store the price in USD
      price: Math.round(toUSD(Number(formData.price), priceCurrency) * 100) / 100,
      countInStock: Number(formData.countInStock),
    };

    try {
      const response = await fetch(`${API}/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to add product.");

      setMessage({ type: "success", text: "Product added successfully!" });
      setFormData(emptyForm);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card">
      <h2>Add New Product</h2>
      {message.text && <div className={`alert ${message.type}`}>{message.text}</div>}

      <form onSubmit={handleSubmit}>
        <div className="grid-3">
          <input type="text" name="name" placeholder="Product Name"
            value={formData.name} onChange={handleChange} required />
          <input type="text" name="brand" placeholder="Brand (e.g., Samsung, Dell)"
            value={formData.brand} onChange={handleChange} required />
          <select name="category" value={formData.category} onChange={handleChange}>
            <option value="Laptops">Laptops</option>
            <option value="Smartphones">Smartphones</option>
            <option value="Tablets">Tablets</option>
            <option value="Accessories">Accessories</option>
            <option value="Monitors">Monitors</option>
          </select>
        </div>

        <div className="grid-3">
          <div className="price-field">
            <input type="number" name="price" placeholder="Price" min="0" step="0.01"
              value={formData.price} onChange={handleChange} required />
            <select value={priceCurrency} onChange={(e) => setPriceCurrency(e.target.value)}>
              <option value="USD">USD</option>
              <option value="ETB">ETB</option>
            </select>
          </div>
          <input type="number" name="countInStock" placeholder="Count In Stock" min="0"
            value={formData.countInStock} onChange={handleChange} required />
          <input type="url" name="image" placeholder="Image URL (https://...)"
            value={formData.image} onChange={handleChange} required />
        </div>
        <ImageUpload onUploaded={(url) => setFormData((prev) => ({ ...prev, image: url }))} />

        {formData.image && (
          <div className="image-preview">
            <img src={formData.image} alt="Preview"
              onError={(e) => (e.target.style.display = "none")} />
          </div>
        )}

        <hr className="divider" />
        <h3>Specifications</h3>
        <div className="grid-5">
          <input type="text" name="ram" placeholder="RAM (e.g., 16GB)"
            value={formData.specifications.ram} onChange={handleSpecChange} />
          <input type="text" name="storage" placeholder="Storage (e.g., 512GB)"
            value={formData.specifications.storage} onChange={handleSpecChange} />
          <input type="text" name="processor" placeholder="Processor (e.g., i7)"
            value={formData.specifications.processor} onChange={handleSpecChange} />
          <input type="text" name="screenSize" placeholder="Screen Size (e.g., 15.6 inch)"
            value={formData.specifications.screenSize} onChange={handleSpecChange} />
          <input type="text" name="battery" placeholder="Battery (e.g., 5000mAh)"
            value={formData.specifications.battery} onChange={handleSpecChange} />
        </div>

        <textarea name="description" rows="4" placeholder="Product Description"
          value={formData.description} onChange={handleChange} required />

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "Adding Product..." : "Add Product"}
        </button>
      </form>
    </div>
  );
}