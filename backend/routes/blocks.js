const express = require('express');
const router = express.Router();
const Block = require('../models/Block');
const User = require('../models/User');
const Log = require('../models/Log');

// Get all blocks (populated)
router.get('/', async (req, res) => {
  try {
    const blocks = await Block.find()
      .populate('assignedTo', 'name role')
      .populate('workflowHistory.changedBy', 'name role')
      .sort({ updatedAt: -1 });
    res.json(blocks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const blocks = await Block.find().populate('assignedTo', 'name role');
    const engineers = await User.find({ role: 'Engineer' });

    const total = blocks.length;
    const completed = blocks.filter(b => b.status === 'Completed').length;
    const pendingApprovals = blocks.filter(b => b.status === 'Review').length;
    const engineerCount = engineers.length;

    // Blocks per stage
    const stages = ['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'];
    const blocksPerStage = {};
    stages.forEach(s => { blocksPerStage[s] = 0; });
    blocks.forEach(b => { blocksPerStage[b.status] = (blocksPerStage[b.status] || 0) + 1; });

    // Bottleneck stage (most blocks, excluding Completed)
    let bottleneck = null;
    let maxCount = 0;
    stages.filter(s => s !== 'Completed').forEach(s => {
      if (blocksPerStage[s] > maxCount) {
        maxCount = blocksPerStage[s];
        bottleneck = s;
      }
    });

    // Engineer workload
    const workload = engineers.map(eng => {
      const assignedBlocks = blocks.filter(
        b => b.assignedTo && b.assignedTo._id.toString() === eng._id.toString() && b.status !== 'Completed'
      );
      const totalEffort = assignedBlocks.reduce((sum, b) => sum + b.estimatedEffort, 0);
      return {
        engineer: eng,
        blockCount: assignedBlocks.length,
        totalEffort,
        overloaded: totalEffort > 30
      };
    });

    res.json({
      total,
      completed,
      pendingApprovals,
      engineerCount,
      blocksPerStage,
      bottleneck: maxCount > 0 ? bottleneck : null,
      bottleneckCount: maxCount,
      workload,
      completionPercentage: total > 0 ? Math.round((completed / total) * 100) : 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a block
router.post('/', async (req, res) => {
  try {
    const { name, type, complexity, userId } = req.body;
    if (!name || !type) {
      return res.status(400).json({ error: 'Name and type are required' });
    }

    const block = new Block({ name, type, complexity: complexity || 'Simple' });
    await block.save();

    await Log.create({
      action: 'BLOCK_CREATED',
      blockId: block._id,
      userId,
      details: `Block "${name}" created (${complexity || 'Simple'})`
    });

    const populated = await Block.findById(block._id)
      .populate('assignedTo', 'name role');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a block
router.put('/:id', async (req, res) => {
  try {
    const { name, type, complexity, userId } = req.body;
    const block = await Block.findByIdAndUpdate(
      req.params.id,
      { name, type, complexity },
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name role');

    if (!block) return res.status(404).json({ error: 'Block not found' });

    await Log.create({
      action: 'BLOCK_UPDATED',
      blockId: block._id,
      userId,
      details: `Block "${block.name}" updated`
    });

    res.json(block);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a block
router.delete('/:id', async (req, res) => {
  try {
    const block = await Block.findByIdAndDelete(req.params.id);
    if (!block) return res.status(404).json({ error: 'Block not found' });

    await Log.create({
      action: 'BLOCK_DELETED',
      blockId: block._id,
      details: `Block "${block.name}" deleted`
    });

    res.json({ message: 'Block deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Assign block to engineer
router.post('/:id/assign', async (req, res) => {
  try {
    const { engineerId, userId } = req.body;
    const block = await Block.findById(req.params.id);
    if (!block) return res.status(404).json({ error: 'Block not found' });

    const engineer = await User.findById(engineerId);
    if (!engineer || engineer.role !== 'Engineer') {
      return res.status(400).json({ error: 'Invalid engineer' });
    }

    block.assignedTo = engineerId;
    await block.save();

    await Log.create({
      action: 'BLOCK_ASSIGNED',
      blockId: block._id,
      userId,
      details: `Block "${block.name}" assigned to ${engineer.name}`
    });

    const populated = await Block.findById(block._id)
      .populate('assignedTo', 'name role');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auto-assign block to least busy engineer
router.post('/:id/auto-assign', async (req, res) => {
  try {
    const { userId } = req.body;
    const block = await Block.findById(req.params.id);
    if (!block) return res.status(404).json({ error: 'Block not found' });

    const engineers = await User.find({ role: 'Engineer' });
    if (engineers.length === 0) {
      return res.status(400).json({ error: 'No engineers available' });
    }

    // Find least busy engineer
    const allBlocks = await Block.find({ status: { $ne: 'Completed' } });
    const workloadMap = {};
    engineers.forEach(e => { workloadMap[e._id.toString()] = 0; });
    allBlocks.forEach(b => {
      if (b.assignedTo) {
        const key = b.assignedTo.toString();
        if (workloadMap[key] !== undefined) {
          workloadMap[key]++;
        }
      }
    });

    let leastBusy = engineers[0];
    let minLoad = workloadMap[engineers[0]._id.toString()];
    engineers.forEach(e => {
      const load = workloadMap[e._id.toString()];
      if (load < minLoad) {
        minLoad = load;
        leastBusy = e;
      }
    });

    block.assignedTo = leastBusy._id;
    await block.save();

    await Log.create({
      action: 'BLOCK_AUTO_ASSIGNED',
      blockId: block._id,
      userId,
      details: `Block "${block.name}" auto-assigned to ${leastBusy.name} (least busy)`
    });

    const populated = await Block.findById(block._id)
      .populate('assignedTo', 'name role');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Move block to new stage
router.post('/:id/move', async (req, res) => {
  try {
    const { toStage, userId, comment } = req.body;
    const validStages = ['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'];
    if (!validStages.includes(toStage)) {
      return res.status(400).json({ error: 'Invalid stage' });
    }

    const block = await Block.findById(req.params.id);
    if (!block) return res.status(404).json({ error: 'Block not found' });

    const fromStage = block.status;
    block.status = toStage;
    block.workflowHistory.push({
      fromStage,
      toStage,
      changedBy: userId,
      comment: comment || '',
      timestamp: new Date()
    });

    if (comment) {
      block.approvalComment = comment;
    }

    await block.save();

    await Log.create({
      action: 'STATUS_CHANGED',
      blockId: block._id,
      userId,
      details: `Block "${block.name}" moved from "${fromStage}" to "${toStage}"${comment ? ` — ${comment}` : ''}`
    });

    const populated = await Block.findById(block._id)
      .populate('assignedTo', 'name role')
      .populate('workflowHistory.changedBy', 'name role');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Approve block (Manager only)
router.post('/:id/approve', async (req, res) => {
  try {
    const { userId, comment } = req.body;
    const block = await Block.findById(req.params.id);
    if (!block) return res.status(404).json({ error: 'Block not found' });

    if (block.status !== 'Review') {
      return res.status(400).json({ error: 'Block must be in Review stage to approve' });
    }

    block.status = 'Completed';
    block.approvalComment = comment || 'Approved';
    block.workflowHistory.push({
      fromStage: 'Review',
      toStage: 'Completed',
      changedBy: userId,
      comment: comment || 'Approved',
      timestamp: new Date()
    });
    await block.save();

    await Log.create({
      action: 'APPROVED',
      blockId: block._id,
      userId,
      details: `Block "${block.name}" approved${comment ? `: ${comment}` : ''}`
    });

    const populated = await Block.findById(block._id)
      .populate('assignedTo', 'name role')
      .populate('workflowHistory.changedBy', 'name role');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reject block (Manager only)
router.post('/:id/reject', async (req, res) => {
  try {
    const { userId, comment } = req.body;
    const block = await Block.findById(req.params.id);
    if (!block) return res.status(404).json({ error: 'Block not found' });

    if (block.status !== 'Review') {
      return res.status(400).json({ error: 'Block must be in Review stage to reject' });
    }

    if (!comment) {
      return res.status(400).json({ error: 'Rejection comment is required' });
    }

    block.status = 'In Progress';
    block.approvalComment = comment;
    block.workflowHistory.push({
      fromStage: 'Review',
      toStage: 'In Progress',
      changedBy: userId,
      comment: `Rejected: ${comment}`,
      timestamp: new Date()
    });
    await block.save();

    await Log.create({
      action: 'REJECTED',
      blockId: block._id,
      userId,
      details: `Block "${block.name}" rejected: ${comment}`
    });

    const populated = await Block.findById(block._id)
      .populate('assignedTo', 'name role')
      .populate('workflowHistory.changedBy', 'name role');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
