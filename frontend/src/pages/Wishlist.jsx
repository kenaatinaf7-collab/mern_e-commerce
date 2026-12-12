import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import ProductCard from "../components/ProductCard.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Wishlist() {
  const { user } = useAuth();
  const { has } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    axios
      .get(`${API}/api/wishlist`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then((res) => setProducts(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="form-card narrow center">
        <h2>Please log in</h2>
        <p className="muted">Log in to see your wishlist.</p>
        <Link to="/login" className="btn cart-btn">Login</Link>
      </div>
    );
  }

  // Products removed with the heart disappear right away
  const visible = products.filter((p) => has(p._id));

  return (
    <section>
      <h1 className="section-title">My Wishlist</h1>
      {loading && <p className="muted">Loading...</p>}

      {!loading && visible.length === 0 && (
        <div className="empty">
          <p>Your wishlist is empty. Tap the ♡ on a product to save it.</p>
          <Link to="/shop" className="btn cart-btn">Browse Shop</Link>
        </div>
      )}

      <div className="grid">
        {visible.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </section>
  );
}