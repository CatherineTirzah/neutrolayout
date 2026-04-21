const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true
    // e.g. 'BLOCK_CREATED', 'BLOCK_ASSIGNED', 'STATUS_CHANGED', 'APPROVED', 'REJECTED'
  },
  blockId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Block'
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  details: {
    type: String,
    default: ''
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Log', logSchema);
