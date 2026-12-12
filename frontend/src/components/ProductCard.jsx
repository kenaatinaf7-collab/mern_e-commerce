import { Link } from "react-router-dom";
import { useCurrency } from "../context/CurrencyContext.jsx";
import { Stars } from "./Reviews.jsx";

export default function ProductCard({ product }) {
  const { format } = useCurrency();

  return (
    <article className="card">
      <div className="card-img">
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>
      <div className="card-body">
        <h3 title={product.name}>{product.name}</h3>

        <div className="card-rating">
          {product.numReviews > 0 ? (
            <>
              <Stars value={product.rating} />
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