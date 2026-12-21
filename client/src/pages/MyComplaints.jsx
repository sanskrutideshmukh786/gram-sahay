import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import StatusBadge from '../components/StatusBadge';

export default function MyComplaints() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/grievances/mine')
      .then(({ data }) => setItems(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div>
      <h2>My complaints</h2>
      {items.length === 0 ? (
        <p className="muted">
          You have not filed any complaints yet. <Link to="/complaints/new">File one now</Link>.
        </p>
      ) : (
        items.map((g) => (
          <Link key={g._id} to={`/complaints/${g._id}`} className="item">
            <div>
              <strong>{g.title}</strong>
              <div className="muted">
                {g.category} · {g.ward || 'No ward'} · {new Date(g.createdAt).toLocaleDateString('en-IN')}
              </div>
            </div>
            <StatusBadge status={g.status} />
          </Link>
        ))
      )}
    </div>
  );
}