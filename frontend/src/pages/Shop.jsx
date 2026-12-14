import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const PAGE_SIZE = 12;

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [sort, setSort] = useState("newest");
  const [shown, setShown] = useState(PAGE_SIZE);

  useEffect(() => {
    axios
      .get(`${API}/api/products`)
      .then((res) => setProducts(res.data))
      .catch(() => setError("Could not load products. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  // Start again from the first page whenever a filter changes
  useEffect(() => {
    setShown(PAGE_SIZE);
  }, [search, category, brand, sort]);

  // Filter options are built from the products that exist
  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );
  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean))],
    [products]
  );

  const visible = useMemo(() => {
    let list = products.filter(
      (p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) &&
        (!category || p.category === category) &&
        (!brand || p.brand === brand)
    );
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, search, category, brand, sort]);

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setBrand("");
    setSort("newest");
  };

  return (
    <section className="shop">
      <h1 className="section-title">Shop</h1>

      <div className="filters">
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={brand} onChange={(e) => setBrand(e.target.value)}>
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>

      {loading && <p className="muted">Loading products...</p>}
      {error && <p className="alert error">{error}</p>}

      {!loading && !error && (
        <>
          <p className="muted result-count">
            Showing {Math.min(shown, visible.length)} of {visible.length} products
          </p>

          {visible.length === 0 ? (
            <div className="empty">
              <p>No products found.</p>
              <button className="btn-outline" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid">
                {visible.slice(0, shown).map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {shown < visible.length && (
                <div className="load-more">
                  <button className="btn-outline" onClick={() => setShown((n) => n + PAGE_SIZE)}>
                    Load more
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}