const express = require('express');
const Attendance = require('../models/Attendance');
const { protect } = require('../middleware/auth');

const router = express.Router();

function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

// GET /api/attendance/today (Current user's today record)
router.get('/today', protect, async (req, res) => {
  try {
    const today = getTodayDateString();
    const record = await Attendance.findOne({ employee: req.user._id, date: today });
    res.json(record || null);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch today attendance' });
  }
});

// GET /api/attendance
router.get('/', protect, async (req, res) => {
  try {
    const query = {};
    if (req.user.role === 'employee') {
      query.employee = req.user._id;
    } else if (req.query.employeeId) {
      query.employee = req.query.employeeId;
    }

    if (req.query.date) {
      query.date = req.query.date;
    }

    const logs = await Attendance.find(query)
      .populate('employee', 'name email department designation role')
      .sort({ date: -1, checkIn: -1 });

    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch attendance logs' });
  }
});

// POST /api/attendance/check-in
router.post('/check-in', protect, async (req, res) => {
  try {
    const today = getTodayDateString();
    const existing = await Attendance.findOne({ employee: req.user._id, date: today });
    if (existing) {
      return res.status(400).json({ message: 'You have already checked in today' });
    }

    const record = await Attendance.create({
      employee: req.user._id,
      date: today,
      checkIn: new Date(),
      status: 'Present',
    });

    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to check in' });
  }
});

// POST /api/attendance/check-out
router.post('/check-out', protect, async (req, res) => {
  try {
    const today = getTodayDateString();
    const record = await Attendance.findOne({ employee: req.user._id, date: today });
    if (!record) {
      return res.status(400).json({ message: 'You must check in before checking out' });
    }
    if (record.checkOut) {
      return res.status(400).json({ message: 'You have already checked out today' });
    }

    const now = new Date();
    const diffHours = (now.getTime() - new Date(record.checkIn).getTime()) / (1000 * 60 * 60);
    record.checkOut = now;
    record.totalHours = Math.round(diffHours * 100) / 100;
    if (diffHours < 4) {
      record.status = 'Half-Day';
    }

    await record.save();
    res.json(record);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to check out' });
  }
});

module.exports = router;
