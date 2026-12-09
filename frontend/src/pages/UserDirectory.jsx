import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/adminApi';

export default function UserDirectory() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/users')
      .then(setUsers)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="admin">
      <Link to="/admin" className="back-link">← Back to dashboard</Link>
      <h1 className="section-title">User Directory</h1>

      {error && <div className="dash-error">{error}</div>}
      {loading && <p className="muted">Loading users…</p>}
      {!loading && users.length === 0 && !error && <p className="empty">No users yet.</p>}

      {users.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isAdmin = u.role === 'admin' || u.isAdmin === true;
                return (
                  <tr key={u._id}>
                    <td title={u._id}>{u._id.slice(0, 8)}…</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`role-badge ${isAdmin ? 'admin-role' : 'user-role'}`}>
                        {isAdmin ? 'ADMIN' : 'USER'}
                      </span>
                    </td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}