const express = require('express');
const Announcement = require('../models/Announcement');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/announcements
router.get('/', protect, async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate('author', 'name role designation')
      .sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch announcements' });
  }
});

// POST /api/announcements (HR only)
router.post('/', protect, authorize('hr'), async (req, res) => {
  try {
    const { title, content, category } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const announcement = await Announcement.create({
      title,
      content,
      category: category || 'General',
      author: req.user._id,
    });

    const populated = await announcement.populate('author', 'name role designation');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create announcement' });
  }
});

// DELETE /api/announcements/:id (HR only)
router.delete('/:id', protect, authorize('hr'), async (req, res) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    res.json({ message: 'Announcement deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete announcement' });
  }
});

module.exports = router;
