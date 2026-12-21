import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES } from '../constants';

export default function FileComplaint() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    category: CATEGORIES[0],
    ward: user.ward || '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/grievances', form);
      navigate('/complaints/mine');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>File a complaint</h2>
      {error && <div className="error">{error}</div>}

      <label>Title</label>
      <input name="title" value={form.title} onChange={handleChange} maxLength={120} required />

      <label>Category</label>
      <select name="category" value={form.category} onChange={handleChange}>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <label>Ward</label>
      <input name="ward" value={form.ward} onChange={handleChange} placeholder="e.g. Ward 3" />

      <label>Description</label>
      <textarea
        name="description"
        rows={5}
        value={form.description}
        onChange={handleChange}
        maxLength={1000}
        required
      />

      <button type="submit" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit complaint'}
      </button>
    </form>
  );
}