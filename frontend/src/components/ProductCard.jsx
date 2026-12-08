import { Link } from "react-router-dom";
import { useCurrency } from "../context/CurrencyContext.jsx";

export default function ProductCard({ product }) {
  const { format } = useCurrency();
  return (
    <article className="card">
      <div className="card-img">
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>
      <div className="card-body">
        <h3 title={product.name}>{product.name}</h3>
        <p className="price">{format(product.price)}</p>
        <Link to={`/product/${product._id}`} className="btn">
          View Details
        </Link>
      </div>
    </article>
  );
}