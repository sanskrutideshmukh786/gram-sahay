const request = require('supertest');
const { app, connect, disconnect, clearDatabase, createCitizen, createOfficial, auth } = require('./helpers');

beforeAll(connect);
beforeEach(clearDatabase);
afterAll(disconnect);

const complaint = {
  title: 'Streetlight not working',
  description: 'Streetlight near the school is off',
  category: 'Electricity',
};

const fileComplaint = (token, body = complaint) =>
  request(app).post('/api/grievances').set(auth(token)).send(body);

describe('Grievance API', () => {
  test('a citizen can file a complaint, which starts as Submitted', async () => {
    const { token } = await createCitizen();
    const res = await fileComplaint(token);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('Submitted');
  });

  test('rejects an invalid category and a missing title', async () => {
    const { token } = await createCitizen();
    const badCat = await fileComplaint(token, { ...complaint, category: 'Music' });
    expect(badCat.status).toBe(400);

    const noTitle = await fileComplaint(token, { ...complaint, title: '' });
    expect(noTitle.status).toBe(400);
  });

  test('requests without a token are rejected', async () => {
    const res = await request(app).get('/api/grievances/mine');
    expect(res.status).toBe(401);
  });

  test('a citizen sees only their own complaints', async () => {
    const a = await createCitizen();
    const b = await createCitizen();
    await fileComplaint(a.token);
    await fileComplaint(b.token, { ...complaint, title: 'Other complaint' });

    const res = await request(app).get('/api/grievances/mine').set(auth(a.token));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe(complaint.title);
  });

  test('a citizen cannot list all complaints, but an official can', async () => {
    const citizen = await createCitizen();
    const official = await createOfficial();
    await fileComplaint(citizen.token);

    const denied = await request(app).get('/api/grievances').set(auth(citizen.token));
    expect(denied.status).toBe(403);

    const ok = await request(app).get('/api/grievances').set(auth(official.token));
    expect(ok.status).toBe(200);
    expect(ok.body).toHaveLength(1);
  });

  test('an official can filter complaints by category', async () => {
    const citizen = await createCitizen();
    const official = await createOfficial();
    await fileComplaint(citizen.token);
    await fileComplaint(citizen.token, { ...complaint, title: 'Pipe leak', category: 'Water' });

    const res = await request(app).get('/api/grievances?category=Water').set(auth(official.token));
    expect(res.body).toHaveLength(1);
    expect(res.body[0].category).toBe('Water');
  });

  test('an official can update the status and add a remark', async () => {
    const citizen = await createCitizen();
    const official = await createOfficial();
    const { body: g } = await fileComplaint(citizen.token);

    const res = await request(app)
      .patch(`/api/grievances/${g._id}/status`)
      .set(auth(official.token))
      .send({ status: 'In Progress', remark: 'Electrician assigned' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('In Progress');
    expect(res.body.remarks).toHaveLength(1);
  });

  test('rejecting needs a remark, and an invalid status is refused', async () => {
    const citizen = await createCitizen();
    const official = await createOfficial();
    const { body: g } = await fileComplaint(citizen.token);

    const noRemark = await request(app)
      .patch(`/api/grievances/${g._id}/status`)
      .set(auth(official.token))
      .send({ status: 'Rejected' });
    expect(noRemark.status).toBe(400);

    const badStatus = await request(app)
      .patch(`/api/grievances/${g._id}/status`)
      .set(auth(official.token))
      .send({ status: 'Done' });
    expect(badStatus.status).toBe(400);
  });

  test('a citizen cannot change a status', async () => {
    const citizen = await createCitizen();
    const { body: g } = await fileComplaint(citizen.token);
    const res = await request(app)
      .patch(`/api/grievances/${g._id}/status`)
      .set(auth(citizen.token))
      .send({ status: 'Resolved' });
    expect(res.status).toBe(403);
  });

  test("a citizen cannot open another citizen's complaint", async () => {
    const owner = await createCitizen();
    const other = await createCitizen();
    const { body: g } = await fileComplaint(owner.token);

    const res = await request(app).get(`/api/grievances/${g._id}`).set(auth(other.token));
    expect(res.status).toBe(403);
  });

  test('an invalid id returns 400', async () => {
    const official = await createOfficial();
    const res = await request(app).get('/api/grievances/not-an-id').set(auth(official.token));
    expect(res.status).toBe(400);
  });

  test('stats count complaints by status', async () => {
    const citizen = await createCitizen();
    const official = await createOfficial();
    await fileComplaint(citizen.token);
    await fileComplaint(citizen.token);

    const res = await request(app).get('/api/grievances/stats').set(auth(official.token));
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.byStatus.find((s) => s._id === 'Submitted').count).toBe(2);
  });
});