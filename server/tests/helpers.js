const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');

const connect = () => mongoose.connect(process.env.MONGO_URI);
const disconnect = () => mongoose.disconnect();

const clearDatabase = async () => {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((c) => c.deleteMany({})));
};

const registerUser = async (overrides = {}) => {
  const body = {
    name: 'Test User',
    email: `user${Date.now()}${Math.floor(Math.random() * 1000)}@test.com`,
    password: '123456',
    ward: 'Ward 1',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(body);
  return { res, token: res.body.token, user: res.body };
};

const createCitizen = (overrides) => registerUser(overrides);
const createOfficial = (overrides) =>
  registerUser({ role: 'official', officialCode: process.env.OFFICIAL_SIGNUP_CODE, ...overrides });

const auth = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { app, connect, disconnect, clearDatabase, createCitizen, createOfficial, auth };