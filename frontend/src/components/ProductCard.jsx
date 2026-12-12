import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCurrency } from "../context/CurrencyContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { Stars } from "./Reviews.jsx";

export default function ProductCard({ product }) {
  const { format } = useCurrency();
  const { user } = useAuth();
  const { has, toggle } = useWishlist();
  const navigate = useNavigate();
  const saved = has(product._id);

  const handleHeart = () => {
    if (!user) return navigate("/login");
    toggle(product._id).catch(() => {});
  };

  return (
    <article className="card">
      <div className="card-img">
        <img src={product.image} alt={product.name} loading="lazy" />
        <button
          className={saved ? "heart-btn on" : "heart-btn"}
          onClick={handleHeart}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          title={saved ? "Remove from wishlist" : "Add to wishlist"}
        >
          {saved ? "♥" : "♡"}
        </button>
      </div>
      <div className="card-body">
        <h3 title={product.name}>{product.name}</h3>

        <div className="card-rating">
          {product.numReviews > 0 ? (
            <>
              <Stars value={product.rating} size="0.95rem" />
              <span className="muted small">
                {product.rating.toFixed(1)} ({product.numReviews})
              </span>
            </>
          ) : (
            <span className="muted small">No reviews yet</span>
          )}
        </div>

        <p className="price">{format(product.price)}</p>
        <Link to={`/product/${product._id}`} className="btn">
          View Details
        </Link>
      </div>
    </article>
  );
}