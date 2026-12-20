const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  ward: user.ward,
  token: generateToken(user._id),
});

// POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password, role, ward, officialCode } = req.body;

  if (await User.findOne({ email })) {
    res.status(400);
    throw new Error('Email is already registered');
  }

  let userRole = 'citizen';
  if (role === 'official') {
    if (!officialCode || officialCode !== process.env.OFFICIAL_SIGNUP_CODE) {
      res.status(403);
      throw new Error('Invalid official signup code');
    }
    userRole = 'official';
  }

  const user = await User.create({ name, email, password, role: userRole, ward });
  res.status(201).json(userResponse(user));
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json(userResponse(user));
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json(req.user);
};

module.exports = { register, login, getMe };