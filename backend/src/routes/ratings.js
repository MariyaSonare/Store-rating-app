const express = require('express');
const Rating = require('../models/Rating');
const auth = require('../middleware/auth');

const router = express.Router();

// Delete rating
router.delete('/:id', auth, async (req, res) => {
  try {
    const rating = await Rating.findById(req.params.id);

    if (!rating) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    // Check if user owns the rating
    if (rating.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Rating.findByIdAndDelete(req.params.id);
    res.json({ message: 'Rating removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;