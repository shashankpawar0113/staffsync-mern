const express = require('express');
const Training = require('../models/Training');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/trainings
router.get('/', protect, async (req, res) => {
  try {
    const query = {};
    if (req.user.role === 'employee' || req.query.assigned === 'true') {
      query.enrolledEmployees = req.user._id;
    }

    const trainings = await Training.find(query)
      .populate('enrolledEmployees', 'name email department designation')
      .populate('createdBy', 'name role')
      .sort({ startDate: 1 });

    res.json(trainings);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch trainings' });
  }
});

// POST /api/trainings (Manager & HR)
router.post('/', protect, authorize('manager', 'hr'), async (req, res) => {
  try {
    const { title, description, instructor, startDate, endDate, status, enrolledEmployees } =
      req.body;

    if (!title || !description || !instructor || !startDate || !endDate) {
      return res.status(400).json({ message: 'All required training fields must be provided' });
    }

    const training = await Training.create({
      title,
      description,
      instructor,
      startDate,
      endDate,
      status: status || 'Upcoming',
      enrolledEmployees: enrolledEmployees || [],
      createdBy: req.user._id,
    });

    const populated = await Training.findById(training._id)
      .populate('enrolledEmployees', 'name email department designation')
      .populate('createdBy', 'name role');

    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create training program' });
  }
});

// PUT /api/trainings/:id (Manager & HR)
router.put('/:id', protect, authorize('manager', 'hr'), async (req, res) => {
  try {
    const training = await Training.findById(req.params.id);
    if (!training) {
      return res.status(404).json({ message: 'Training program not found' });
    }

    const updatable = [
      'title',
      'description',
      'instructor',
      'startDate',
      'endDate',
      'status',
      'enrolledEmployees',
    ];

    for (const field of updatable) {
      if (req.body[field] !== undefined) {
        training[field] = req.body[field];
      }
    }

    await training.save();
    const populated = await Training.findById(training._id)
      .populate('enrolledEmployees', 'name email department designation')
      .populate('createdBy', 'name role');

    res.json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update training program' });
  }
});

// DELETE /api/trainings/:id (Manager & HR)
router.delete('/:id', protect, authorize('manager', 'hr'), async (req, res) => {
  try {
    const deleted = await Training.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Training program not found' });
    }
    res.json({ message: 'Training program deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete training program' });
  }
});

module.exports = router;
