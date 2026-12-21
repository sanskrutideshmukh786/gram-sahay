import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { EXPENSE_CATEGORIES, SOURCES } from '../constants';

const rupees = (n) => `Rs. ${Number(n || 0).toLocaleString('en-IN')}`;

const emptyBudget = { schemeName: '', source: 'Central', amount: '', dateReceived: '' };
const emptyExpense = {
  budgetEntry: '',
  purpose: '',
  category: 'Roads',
  amount: '',
  vendor: '',
  date: '',
  linkedGrievance: '',
};

export default function BudgetTransparency() {
  const { user } = useAuth();
  const isOfficial = user.role === 'official';

  const [summary, setSummary] = useState(null);
  const [entries, setEntries] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [grievances, setGrievances] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [budgetForm, setBudgetForm] = useState(emptyBudget);
  const [budgetError, setBudgetError] = useState('');
  const [budgetMsg, setBudgetMsg] = useState('');

  const [expenseForm, setExpenseForm] = useState(emptyExpense);
  const [expenseError, setExpenseError] = useState('');
  const [expenseMsg, setExpenseMsg] = useState('');

  const load = useCallback(async () => {
    try {
      const params = category ? { category } : {};
      const requests = [
        api.get('/budget/summary'),
        api.get('/budget'),
        api.get('/expenses', { params }),
      ];
      if (isOfficial) requests.push(api.get('/grievances'));

      const [s, b, e, g] = await Promise.all(requests);
      setSummary(s.data);
      setEntries(b.data);
      setExpenses(e.data);
      if (g) setGrievances(g.data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [category, isOfficial]);

  useEffect(() => {
    load();
  }, [load]);

  const submitBudget = async (e) => {
    e.preventDefault();
    setBudgetError('');
    setBudgetMsg('');
    try {
      await api.post('/budget', { ...budgetForm, amount: Number(budgetForm.amount) });
      setBudgetForm(emptyBudget);
      setBudgetMsg('Budget entry added');
      await load();
    } catch (err) {
      setBudgetError(getErrorMessage(err));
    }
  };

  const submitExpense = async (e) => {
    e.preventDefault();
    setExpenseError('');
    setExpenseMsg('');
    try {
      const payload = { ...expenseForm, amount: Number(expenseForm.amount) };
      if (!payload.linkedGrievance) delete payload.linkedGrievance;
      await api.post('/expenses', payload);
      setExpenseForm(emptyExpense);
      setExpenseMsg('Expense recorded');
      await load();
    } catch (err) {
      setExpenseError(getErrorMessage(err));
    }
  };

  const handleBudget = (e) => setBudgetForm({ ...budgetForm, [e.target.name]: e.target.value });
  const handleExpense = (e) => setExpenseForm({ ...expenseForm, [e.target.name]: e.target.value });

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2>Village budget transparency</h2>
      <p className="muted">
        Funds received by the Gram Panchayat and how they were spent. Anyone can see this.
      </p>
      {error && <div className="error">{error}</div>}

      {summary && (
        <>
          <div className="stats">
            <div className="stat">
              <div className="num">{rupees(summary.totalReceived)}</div>
              <div className="muted">Received</div>
            </div>
            <div className="stat">
              <div className="num">{rupees(summary.totalSpent)}</div>
              <div className="muted">Spent</div>
            </div>
            <div className="stat">
              <div className="num">{rupees(summary.remaining)}</div>
              <div className="muted">Remaining</div>
            </div>
          </div>

          <div className="panel wide">
            <h3>Spending by category</h3>
            {summary.byCategory.length === 0 ? (
              <p className="muted">No expenses recorded yet.</p>
            ) : (
              summary.byCategory.map((c) => (
                <div className="bar-row" key={c._id}>
                  <span className="bar-label">{c._id}</span>
                  <div className="bar">
                    <div
                      className="bar-fill"
                      style={{ width: `${(c.total / summary.totalSpent) * 100}%` }}
                    />
                  </div>
                  <span className="bar-value">{rupees(c.total)}</span>
                </div>
              ))
            )}
          </div>
        </>
      )}

      <div className="panel wide">
        <h3>Funds received</h3>
        {entries.length === 0 ? (
          <p className="muted">No funds recorded yet.</p>
        ) : (
          entries.map((en) => (
            <div className="scheme" key={en._id}>
              <div className="row">
                <strong>{en.schemeName}</strong>
                <span className="muted">
                  {en.source} · {new Date(en.dateReceived).toLocaleDateString('en-IN')}
                </span>
              </div>
              <div className="progress">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(100, (en.spent / en.amount) * 100)}%` }}
                />
              </div>
              <div className="muted">
                {rupees(en.spent)} spent of {rupees(en.amount)} · {rupees(en.remaining)} left
              </div>
            </div>
          ))
        )}
      </div>

      <div className="panel wide">
        <div className="row">
          <h3>Where the money was spent</h3>
          <select
            className="inline-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {expenses.length === 0 ? (
          <p className="muted">No expenses to show.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Purpose</th>
                <th>Scheme</th>
                <th>Category</th>
                <th>Vendor</th>
                <th>Amount</th>
                <th>Related complaint</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((ex) => (
                <tr key={ex._id}>
                  <td>{new Date(ex.date).toLocaleDateString('en-IN')}</td>
                  <td>{ex.purpose}</td>
                  <td>{ex.budgetEntry?.schemeName}</td>
                  <td>{ex.category}</td>
                  <td>{ex.vendor || '-'}</td>
                  <td>{rupees(ex.amount)}</td>
                  <td>
                    {ex.linkedGrievance ? (
                      isOfficial ? (
                        <Link to={`/complaints/${ex.linkedGrievance._id}`}>
                          {ex.linkedGrievance.title}
                        </Link>
                      ) : (
                        ex.linkedGrievance.title
                      )
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isOfficial && (
        <div className="grid-2">
          <form className="panel" onSubmit={submitBudget}>
            <h3>Add funds received</h3>
            {budgetError && <div className="error">{budgetError}</div>}
            {budgetMsg && <div className="success">{budgetMsg}</div>}

            <label>Scheme name</label>
            <input name="schemeName" value={budgetForm.schemeName} onChange={handleBudget} required />

            <label>Source</label>
            <select name="source" value={budgetForm.source} onChange={handleBudget}>
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <label>Amount (Rs.)</label>
            <input
              name="amount"
              type="number"
              min="1"
              value={budgetForm.amount}
              onChange={handleBudget}
              required
            />

            <label>Date received</label>
            <input
              name="dateReceived"
              type="date"
              value={budgetForm.dateReceived}
              onChange={handleBudget}
              required
            />

            <button type="submit">Add funds</button>
          </form>

          <form className="panel" onSubmit={submitExpense}>
            <h3>Record an expense</h3>
            {expenseError && <div className="error">{expenseError}</div>}
            {expenseMsg && <div className="success">{expenseMsg}</div>}

            <label>Scheme</label>
            <select name="budgetEntry" value={expenseForm.budgetEntry} onChange={handleExpense} required>
              <option value="">Select a scheme</option>
              {entries.map((en) => (
                <option key={en._id} value={en._id}>
                  {en.schemeName} ({rupees(en.remaining)} left)
                </option>
              ))}
            </select>

            <label>Purpose</label>
            <input name="purpose" value={expenseForm.purpose} onChange={handleExpense} required />

            <label>Category</label>
            <select name="category" value={expenseForm.category} onChange={handleExpense}>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <label>Amount (Rs.)</label>
            <input
              name="amount"
              type="number"
              min="1"
              value={expenseForm.amount}
              onChange={handleExpense}
              required
            />

            <label>Vendor / contractor</label>
            <input name="vendor" value={expenseForm.vendor} onChange={handleExpense} />

            <label>Date</label>
            <input name="date" type="date" value={expenseForm.date} onChange={handleExpense} required />

            <label>Related complaint (optional)</label>
            <select name="linkedGrievance" value={expenseForm.linkedGrievance} onChange={handleExpense}>
              <option value="">None</option>
              {grievances.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.title}
                </option>
              ))}
            </select>

            <button type="submit">Record expense</button>
          </form>
        </div>
      )}
    </div>
  );
}