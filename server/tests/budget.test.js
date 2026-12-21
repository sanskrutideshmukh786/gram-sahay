const request = require('supertest');
const { app, connect, disconnect, clearDatabase, createCitizen, createOfficial, auth } = require('./helpers');

beforeAll(connect);
beforeEach(clearDatabase);
afterAll(disconnect);

const scheme = { schemeName: 'Jal Jeevan Mission', source: 'Central', amount: 500000, dateReceived: '2026-04-01' };

const addScheme = (token, body = scheme) =>
  request(app).post('/api/budget').set(auth(token)).send(body);

const addExpense = (token, budgetEntry, amount, extra = {}) =>
  request(app)
    .post('/api/expenses')
    .set(auth(token))
    .send({ budgetEntry, purpose: 'Pipeline repair', category: 'Water', amount, date: '2026-05-10', ...extra });

describe('Budget and expense API', () => {
  test('an official can add a budget entry', async () => {
    const official = await createOfficial();
    const res = await addScheme(official.token);
    expect(res.status).toBe(201);
    expect(res.body.amount).toBe(500000);
  });

  test('a citizen cannot add a budget entry', async () => {
    const citizen = await createCitizen();
    const res = await addScheme(citizen.token);
    expect(res.status).toBe(403);
  });

  test('rejects a negative amount', async () => {
    const official = await createOfficial();
    const res = await addScheme(official.token, { ...scheme, amount: -5 });
    expect(res.status).toBe(400);
  });

  test('an expense cannot exceed the remaining balance', async () => {
    const official = await createOfficial();
    const { body: entry } = await addScheme(official.token);

    const ok = await addExpense(official.token, entry._id, 40000);
    expect(ok.status).toBe(201);

    const tooBig = await addExpense(official.token, entry._id, 900000);
    expect(tooBig.status).toBe(400);
    expect(tooBig.body.message).toMatch(/exceeds remaining balance/i);
  });

  test('public endpoints show spent and remaining without a login', async () => {
    const official = await createOfficial();
    const { body: entry } = await addScheme(official.token);
    await addExpense(official.token, entry._id, 40000);

    const list = await request(app).get('/api/budget');
    expect(list.status).toBe(200);
    expect(list.body[0].spent).toBe(40000);
    expect(list.body[0].remaining).toBe(460000);

    const summary = await request(app).get('/api/budget/summary');
    expect(summary.body.totalReceived).toBe(500000);
    expect(summary.body.totalSpent).toBe(40000);
    expect(summary.body.remaining).toBe(460000);
    expect(summary.body.byCategory[0]._id).toBe('Water');

    const expenses = await request(app).get('/api/expenses');
    expect(expenses.body).toHaveLength(1);
  });

  test('an expense can be linked to a real complaint but not a fake one', async () => {
    const citizen = await createCitizen();
    const official = await createOfficial();
    const { body: entry } = await addScheme(official.token);
    const { body: g } = await request(app)
      .post('/api/grievances')
      .set(auth(citizen.token))
      .send({ title: 'Broken road', description: 'Big pothole', category: 'Roads' });

    const linked = await addExpense(official.token, entry._id, 10000, { category: 'Roads', linkedGrievance: g._id });
    expect(linked.status).toBe(201);

    const fake = await addExpense(official.token, entry._id, 10000, {
      linkedGrievance: '507f1f77bcf86cd799439011',
    });
    expect(fake.status).toBe(400);
  });

  test('a citizen cannot record an expense', async () => {
    const official = await createOfficial();
    const citizen = await createCitizen();
    const { body: entry } = await addScheme(official.token);
    const res = await addExpense(citizen.token, entry._id, 1000);
    expect(res.status).toBe(403);
  });
    test.failing('two simultaneous expenses cannot overspend a scheme', async () => {
    const official = await createOfficial();
    const { body: entry } = await addScheme(official.token); // scheme of 500000

    const results = await Promise.all([
      addExpense(official.token, entry._id, 300000),
      addExpense(official.token, entry._id, 300000),
    ]);

    const created = results.filter((r) => r.status === 201).length;
    expect(created).toBe(1); // only one of the two should be accepted
  });
});