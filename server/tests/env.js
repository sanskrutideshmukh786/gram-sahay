require('dotenv').config();

if (!process.env.MONGO_URI_TEST || !process.env.MONGO_URI_TEST.includes('test')) {
  throw new Error('Set MONGO_URI_TEST in .env (database name must contain "test")');
}

// tests must never touch the real database
process.env.MONGO_URI = process.env.MONGO_URI_TEST;