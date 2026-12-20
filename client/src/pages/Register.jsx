import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    ward: '',
    role: 'citizen',
    officialCode: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card" onSubmit={handleSubmit}>
        <h1>Create account</h1>
        {error && <div className="error">{error}</div>}

        <label>Full name</label>
        <input name="name" value={form.name} onChange={handleChange} required />

        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} required />

        <label>Password (min 6 characters)</label>
        <input name="password" type="password" value={form.password} onChange={handleChange} required />

        <label>Ward</label>
        <input name="ward" value={form.ward} onChange={handleChange} placeholder="e.g. Ward 3" />

        <label>I am a</label>
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="citizen">Citizen (villager)</option>
          <option value="official">Panchayat official</option>
        </select>

        {form.role === 'official' && (
          <>
            <label>Official signup code</label>
            <input name="officialCode" value={form.officialCode} onChange={handleChange} required />
          </>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Register'}
        </button>
        <p className="muted">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}