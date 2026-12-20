const express = require('express');
const User = require('../models/User');
const Leave = require('../models/Leave');
const Attendance = require('../models/Attendance');
const Training = require('../models/Training');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

// GET /api/employees/stats (HR quick stats)
router.get('/stats', protect, authorize('hr', 'manager'), async (req, res) => {
  try {
    const today = getTodayDateString();
    const [totalEmployees, pendingLeaves, presentToday, activeTrainings] = await Promise.all([
      User.countDocuments(),
      Leave.countDocuments({ status: 'Pending' }),
      Attendance.countDocuments({ date: today }),
      Training.countDocuments({ status: { $in: ['Upcoming', 'Ongoing'] } }),
    ]);

    res.json({ totalEmployees, pendingLeaves, presentToday, activeTrainings });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch dashboard stats' });
  }
});

// GET /api/employees
router.get('/', protect, authorize('hr', 'manager'), async (req, res) => {
  try {
    const { search, department, role } = req.query;
    const query = {};

    if (department && department !== 'All') {
      query.department = department;
    }
    if (role && role !== 'All') {
      query.role = role;
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }, { designation: regex }];
    }

    const employees = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch employees' });
  }
});

// POST /api/employees (HR only)
router.post('/', protect, authorize('hr'), async (req, res) => {
  try {
    const { name, email, password, role, department, designation, phone, address, joinDate } =
      req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ message: 'An employee with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password: password || 'password123',
      role: role || 'employee',
      department: department || 'General',
      designation: designation || 'Associate',
      phone: phone || '',
      address: address || '',
      joinDate: joinDate || Date.now(),
    });

    const userObj = user.toObject();
    delete userObj.password;
    res.status(201).json(userObj);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create employee' });
  }
});

// PUT /api/employees/:id (HR only)
router.put('/:id', protect, authorize('hr'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const updatable = [
      'name',
      'email',
      'role',
      'department',
      'designation',
      'phone',
      'address',
      'emergencyContact',
      'joinDate',
    ];

    for (const field of updatable) {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    }

    if (req.body.password && req.body.password.trim().length >= 6) {
      user.password = req.body.password.trim();
    }

    await user.save();
    const userObj = user.toObject();
    delete userObj.password;
    res.json(userObj);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update employee' });
  }
});

// DELETE /api/employees/:id (HR only)
router.delete('/:id', protect, authorize('hr'), async (req, res) => {
  try {
    if (req.params.id === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete employee' });
  }
});

module.exports = router;
