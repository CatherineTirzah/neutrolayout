require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const { MongoMemoryServer } = require('mongodb-memory-server');

const userRoutes = require('./routes/users');
const blockRoutes = require('./routes/blocks');
const logRoutes = require('./routes/logs');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/blocks', blockRoutes);
app.use('/api/logs', logRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'NeutroLayout backend is running!' });
});

// Start with in-memory MongoDB
const PORT = process.env.PORT || 5000;

async function start() {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  console.log('📦 In-memory MongoDB started at:', uri);

  await mongoose.connect(uri);
  console.log('✅ Connected to MongoDB (in-memory)');

  // Seed mock engineers
  const User = require('./models/User');
  const engineers = ['Alice Smith', 'Bob Jones', 'Charlie Brown'];
  for (const name of engineers) {
    await User.findOneAndUpdate(
      { name, role: 'Engineer' },
      { name, role: 'Engineer' },
      { upsert: true, new: true }
    );
  }
  console.log('👥 Mock engineers seeded');

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

start().catch(err => {
  console.error('❌ Failed to start:', err.message);
  process.exit(1);
});
