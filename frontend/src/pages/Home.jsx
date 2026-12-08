import { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const SAMPLE = [
  { _id: "1", name: "Wireless Noise-Cancelling Headphones", price: 299.99, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600" },
  { _id: "2", name: "Minimalist Modern Chair", price: 150, image: "https://images.unsplash.com/photo-1503602642458-232111445657?w=600" },
  { _id: "3", name: "Professional DSLR Camera", price: 1199.99, image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600" },
  { _id: "4", name: "Classic White Sneakers", price: 85, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600" },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API}/api/products?limit=4`)
      .then((res) => setProducts(res.data))
      .catch(() => setProducts(SAMPLE))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero">
        <h1>Welcome to ShopNest</h1>
        <p>Discover the best products at unbeatable prices.</p>
      </section>

      <section>
        <h2 className="section-title">Featured Products</h2>
        {loading ? (
          <p className="muted">Loading products...</p>
        ) : (
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}