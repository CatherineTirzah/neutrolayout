const express = require('express');
const router = express.Router();
const Log = require('../models/Log');

// Get all logs (most recent first)
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const logs = await Log.find()
      .populate('blockId', 'name')
      .populate('userId', 'name role')
      .sort({ timestamp: -1 })
      .limit(limit);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
