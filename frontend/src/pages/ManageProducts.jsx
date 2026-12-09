import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../utils/adminApi';

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/products')
      .then(setProducts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    setError('');
    try {
      await api(`/products/${id}`, { method: 'DELETE' });
      setProducts((list) => list.filter((p) => p._id !== id));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section className="admin">
      <Link to="/admin" className="back-link">← Back to dashboard</Link>
      <div className="page-head">
        <h1 className="section-title">Manage Products</h1>
        <Link to="/admin/add-product" className="btn-add">+ Add Product</Link>
      </div>

      {error && <div className="dash-error">{error}</div>}
      {loading && <p className="muted">Loading products…</p>}
      {!loading && products.length === 0 && <p className="empty">No products yet.</p>}

      {products.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th></th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.image && <img className="thumb" src={p.image} alt="" />}</td>
                  <td>
                    {p.name}
                    {p.brand && <div className="muted small">{p.brand}</div>}
                  </td>
                  <td>{p.category}</td>
                  <td>{money(p.price)}</td>
                  <td>{p.countInStock ?? 0}</td>
                  <td>
                    <div className="row-actions">
                      <Link to={`/admin/edit-product/${p._id}`} className="edit-btn">Edit</Link>
                      <button className="danger-btn" onClick={() => remove(p._id, p.name)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}