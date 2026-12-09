import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <strong>ShopNest</strong>
          <span>Premium E-Commerce Platform.</span>
        </div>
        <div className="footer-links">
          <Link to="/about">About Us</Link>
          <Link to="/returns">Return Policy</Link>
          <Link to="/disclaimer">Disclaimer</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <span className="muted footer-copy">
          © {new Date().getFullYear()} ShopNest. All rights reserved.
        </span>
      </div>
    </footer>
  );
}