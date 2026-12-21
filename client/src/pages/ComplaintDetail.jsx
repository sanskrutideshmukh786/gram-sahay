import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { STATUSES } from '../constants';

export default function ComplaintDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [g, setG] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [status, setStatus] = useState('');
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/grievances/${id}`);
      setG(data);
      setStatus(data.status);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdateError('');
    setMessage('');
    setSaving(true);
    try {
      await api.patch(`/grievances/${id}/status`, { status, remark });
      setRemark('');
      setMessage('Status updated');
      await load();
    } catch (err) {
      setUpdateError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="panel">
      <Link to={user.role === 'official' ? '/dashboard' : '/complaints/mine'}>&larr; Back</Link>

      <div className="row">
        <h2>{g.title}</h2>
        <StatusBadge status={g.status} />
      </div>
      <p className="muted">
        {g.category} · {g.ward || 'No ward'} · filed by {g.createdBy?.name} on{' '}
        {new Date(g.createdAt).toLocaleDateString('en-IN')}
      </p>
      <p>{g.description}</p>

      <h3>Updates from the panchayat</h3>
      {g.remarks.length === 0 ? (
        <p className="muted">No updates yet.</p>
      ) : (
        g.remarks.map((r) => (
          <div key={r._id} className="remark">
            <div>{r.text}</div>
            <div className="muted">
              {r.official?.name || 'Official'} · {new Date(r.createdAt).toLocaleString('en-IN')}
            </div>
          </div>
        ))
      )}

      {user.role === 'official' && (
        <form onSubmit={handleUpdate} className="update-form">
          <h3>Update status</h3>
          {updateError && <div className="error">{updateError}</div>}
          {message && <div className="success">{message}</div>}

          <label>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <label>Remark (required when rejecting)</label>
          <textarea rows={3} value={remark} onChange={(e) => setRemark(e.target.value)} />

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save update'}
          </button>
        </form>
      )}
    </div>
  );
}