const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Login / Register (simple: find or create)
router.post('/login', async (req, res) => {
  try {
    const { name, role } = req.body;
    if (!name || !role) {
      return res.status(400).json({ error: 'Name and role are required' });
    }

    let user = await User.findOne({ name, role });
    if (!user) {
      user = await User.create({ name, role });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all users
router.get('/', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get engineers only
router.get('/engineers', async (req, res) => {
  try {
    const engineers = await User.find({ role: 'Engineer' }).sort({ name: 1 });
    res.json(engineers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
