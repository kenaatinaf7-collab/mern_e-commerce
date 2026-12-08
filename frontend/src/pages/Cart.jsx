import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useCurrency } from "../context/CurrencyContext.jsx";

export default function Cart() {
  const { items, total, updateQty, removeFromCart } = useCart();
  const { format } = useCurrency();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <section className="cart-empty">
        <h1 className="section-title">Your cart is empty</h1>
        <p className="muted">Add some products to get started.</p>
        <Link to="/" className="btn cart-btn">Back to Home</Link>
        <Link to="/shop" className="btn-outline cart-btn">Browse Shop</Link>
      </section>
    );
  }

  return (
    <section className="cart">
      <Link to="/" className="back-link">← Continue Shopping</Link>
      <h1 className="section-title">Shopping Cart</h1>

      <div className="cart-layout">
        <div className="cart-list">
          {items.map(({ product, qty }) => (
            <div className="cart-item" key={product._id}>
              <img src={product.image} alt={product.name} />

              <div className="cart-item-info">
                <Link to={`/product/${product._id}`} className="cart-item-name">
                  {product.name}
                </Link>
                <span className="price small">{format(product.price)}</span>
              </div>

              <div className="qty-box">
                <button onClick={() => updateQty(product._id, qty - 1)} disabled={qty <= 1}>−</button>
                <span>{qty}</span>
                <button onClick={() => updateQty(product._id, qty + 1)}>+</button>
              </div>

              <strong className="line-total">{format(product.price * qty)}</strong>

              <button
                className="remove-btn"
                onClick={() => removeFromCart(product._id)}
                aria-label={`Remove ${product.name}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{format(total)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{format(total)}</span>
          </div>
          <button className="submit-btn" onClick={() => navigate("/checkout")}>
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </section>
  );
}