const express = require('express');
const Leave = require('../models/Leave');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/leaves
router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'employee' ? { employee: req.user._id } : {};
    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }

    const leaves = await Leave.find(query)
      .populate('employee', 'name email department designation role')
      .populate('reviewedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch leave requests' });
  }
});

// POST /api/leaves (Apply for leave)
router.post('/', protect, async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: 'All leave fields are required' });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({ message: 'End date cannot be before start date' });
    }

    const leave = await Leave.create({
      employee: req.user._id,
      leaveType,
      startDate,
      endDate,
      reason,
    });

    const populated = await leave.populate('employee', 'name email department designation role');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to submit leave request' });
  }
});

// PUT /api/leaves/:id/status (HR or Manager approves/rejects)
router.put('/:id/status', protect, authorize('hr', 'manager'), async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Approved or Rejected' });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    leave.status = status;
    leave.remarks = remarks || '';
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();
    await leave.save();

    const populated = await Leave.findById(leave._id)
      .populate('employee', 'name email department designation role')
      .populate('reviewedBy', 'name role');

    res.json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update leave status' });
  }
});

// DELETE /api/leaves/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    const isOwner = String(leave.employee) === String(req.user._id);
    if (req.user.role !== 'hr' && !(isOwner && leave.status === 'Pending')) {
      return res.status(403).json({ message: 'Not authorized to delete this leave request' });
    }

    await leave.deleteOne();
    res.json({ message: 'Leave request removed' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete leave request' });
  }
});

module.exports = router;
