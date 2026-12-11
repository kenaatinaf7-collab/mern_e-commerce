import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext.jsx";
import { useCurrency } from "../context/CurrencyContext.jsx";
import Reviews from "../components/Reviews.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { format } = useCurrency();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    axios
      .get(`${API}/api/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch(() => setError("Product not found."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="muted detail-msg">Loading...</p>;
  if (error || !product)
    return (
      <div className="detail-msg">
        <p className="alert error">{error || "Product not found."}</p>
        <Link to="/shop" className="btn-outline">Back to Shop</Link>
      </div>
    );

  const specs = Object.entries(product.specifications || {});
  const inStock = product.countInStock > 0;

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <section className="detail">
      <Link to="/shop" className="back-link">← Back to Shop</Link>

      <div className="detail-grid">
        <div className="detail-img">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="detail-info">
          {product.brand && <span className="chip">{product.brand}</span>}
          <h1>{product.name}</h1>
          <p className="price big">{format(product.price)}</p>

          <p className={inStock ? "stock ok" : "stock out"}>
            {inStock ? `In stock (${product.countInStock})` : "Out of stock"}
          </p>

          <p className="detail-desc">{product.description}</p>

          {inStock && (
            <div className="qty-row">
              <label htmlFor="qty">Qty</label>
              <select id="qty" value={qty} onChange={(e) => setQty(Number(e.target.value))}>
                {[...Array(Math.min(product.countInStock, 10)).keys()].map((n) => (
                  <option key={n + 1} value={n + 1}>{n + 1}</option>
                ))}
              </select>
            </div>
          )}

          <button className="btn add-btn" disabled={!inStock} onClick={handleAdd}>
            {added ? "Added to cart ✓" : "Add to Cart"}
          </button>

          {added && <Link to="/cart" className="back-link">Go to cart →</Link>}
        </div>
      </div>

      {specs.length > 0 && (
        <div className="specs">
          <h2>Specifications</h2>
          <table>
            <tbody>
              {specs.map(([key, value]) => (
                <tr key={key}>
                  <th>{key}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Reviews productId={product._id} />
    </section>
  );
}