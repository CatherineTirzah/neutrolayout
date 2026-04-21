const mongoose = require('mongoose');

const blockSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    trim: true
  },
  complexity: {
    type: String,
    enum: ['Simple', 'Medium', 'Complex', 'Critical'],
    default: 'Simple'
  },
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'],
    default: 'Not Started'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  estimatedEffort: {
    type: Number,
    default: 4
  },
  approvalComment: {
    type: String,
    default: ''
  },
  workflowHistory: [{
    fromStage: String,
    toStage: String,
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Auto-set estimated effort based on complexity
blockSchema.pre('save', function(next) {
  const effortMap = { Simple: 4, Medium: 8, Complex: 12, Critical: 20 };
  this.estimatedEffort = effortMap[this.complexity] || 4;
  this.updatedAt = new Date();
  next();
});

blockSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate();
  if (update.complexity) {
    const effortMap = { Simple: 4, Medium: 8, Complex: 12, Critical: 20 };
    update.estimatedEffort = effortMap[update.complexity] || 4;
  }
  update.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Block', blockSchema);
