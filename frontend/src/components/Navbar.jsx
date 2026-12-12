import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useCurrency } from "../context/CurrencyContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { count: wishCount } = useWishlist();
  const { currency, changeCurrency } = useCurrency();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">🛍️</span> ShopNest<span className="brand-dot">.</span>
        </Link>

        <nav className="nav-links">
          <Link to="/shop">Shop</Link>
          <Link to="/cart">Cart ({count})</Link>

          <select
            className="currency-select"
            value={currency}
            onChange={(e) => changeCurrency(e.target.value)}
            aria-label="Currency"
          >
            <option value="USD">USD ($)</option>
            <option value="ETB">ETB (Br)</option>
          </select>

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle dark or light mode"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {user ? (
            <>
              <Link to="/wishlist">♡ Wishlist{wishCount > 0 ? ` (${wishCount})` : ""}</Link>
              <Link to="/profile">Hi, {user.name}</Link>
              <Link to="/orders">My Orders</Link>
              {user.role === "admin" && <Link to="/admin">Admin</Link>}
              <button className="link-danger" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}