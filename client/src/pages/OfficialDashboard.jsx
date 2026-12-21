import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { CATEGORIES, STATUSES } from '../constants';

const countOf = (list, key) => list?.find((x) => x._id === key)?.count || 0;

export default function OfficialDashboard() {
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ status: '', category: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/grievances/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.category) params.category = filters.category;

    setLoading(true);
    api
      .get('/grievances', { params })
      .then(({ data }) => setItems(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [filters]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div>
      <h2>Dashboard</h2>
      {error && <div className="error">{error}</div>}

      {stats && (
        <div className="stats">
          <div className="stat">
            <div className="num">{stats.total}</div>
            <div className="muted">Total</div>
          </div>
          {STATUSES.map((s) => (
            <div className="stat" key={s}>
              <div className="num">{countOf(stats.byStatus, s)}</div>
              <div className="muted">{s}</div>
            </div>
          ))}
        </div>
      )}

      <div className="filters">
        <select name="status" value={filters.status} onChange={handleFilter}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select name="category" value={filters.category} onChange={handleFilter}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <p className="muted">No complaints match these filters.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Ward</th>
              <th>Citizen</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {items.map((g) => (
              <tr key={g._id}>
                <td>
                  <Link to={`/complaints/${g._id}`}>{g.title}</Link>
                </td>
                <td>{g.category}</td>
                <td>{g.ward || '-'}</td>
                <td>{g.createdBy?.name}</td>
                <td>
                  <StatusBadge status={g.status} />
                </td>
                <td>{new Date(g.createdAt).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}