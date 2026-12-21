const request = require('supertest');
const { app, connect, disconnect, clearDatabase, createCitizen, createOfficial, auth } = require('./helpers');

beforeAll(connect);
beforeEach(clearDatabase);
afterAll(disconnect);

describe('Auth API', () => {
  test('registers a citizen and returns a token', async () => {
    const { res } = await createCitizen({ email: 'asha@test.com' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.role).toBe('citizen');
    expect(res.body.password).toBeUndefined();
  });

  test('rejects a duplicate email', async () => {
    await createCitizen({ email: 'dup@test.com' });
    const { res } = await createCitizen({ email: 'dup@test.com' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already registered/i);
  });

  test('rejects an invalid email', async () => {
    const { res } = await createCitizen({ email: 'abc' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/valid email/i);
  });

  test('rejects a short password', async () => {
    const { res } = await createCitizen({ password: '123' });
    expect(res.status).toBe(400);
  });

  test('creates an official only with the correct code', async () => {
    const good = await createOfficial({ email: 'off@test.com' });
    expect(good.res.status).toBe(201);
    expect(good.res.body.role).toBe('official');

    const bad = await createOfficial({ email: 'off2@test.com', officialCode: 'WRONG' });
    expect(bad.res.status).toBe(403);
  });

  test('logs in with correct credentials', async () => {
    await createCitizen({ email: 'login@test.com' });
    const res = await request(app).post('/api/auth/login').send({ email: 'login@test.com', password: '123456' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('rejects a wrong password', async () => {
    await createCitizen({ email: 'wrong@test.com' });
    const res = await request(app).post('/api/auth/login').send({ email: 'wrong@test.com', password: 'nope' });
    expect(res.status).toBe(401);
  });

  test('/me needs a token and returns the user with one', async () => {
    const { token } = await createCitizen({ email: 'me@test.com' });

    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);

    const res = await request(app).get('/api/auth/me').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('me@test.com');
    expect(res.body.password).toBeUndefined();
  });
});