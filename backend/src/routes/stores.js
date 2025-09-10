const express = require('express');
const Store = require('../models/Store');
const Rating = require('../models/Rating');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all stores
router.get('/', async (req, res) => {
  try {
    const stores = await Store.aggregate([
      {
        $lookup: {
          from: 'ratings',
          localField: '_id',
          foreignField: 'store',
          as: 'ratings'
        }
      },
      {
        $addFields: {
          averageRating: { $avg: '$ratings.rating' },
          ratingCount: { $size: '$ratings' }
        }
      },
      {
        $project: {
          ratings: 0
        }
      }
    ]);

    res.json(stores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single store
router.get('/:id', auth, async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const ratings = await Rating.find({ store: req.params.id });
    const averageRating = ratings.reduce((acc, curr) => acc + curr.rating, 0) / ratings.length || 0;

    res.json({
      ...store.toObject(),
      averageRating,
      ratingCount: ratings.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get store ratings
router.get('/:id/ratings', auth, async (req, res) => {
  try {
    const ratings = await Rating.find({ store: req.params.id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json(ratings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add rating to store
router.post('/:id/ratings', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    // Check if user already rated this store
    const existingRating = await Rating.findOne({
      user: req.user._id,
      store: req.params.id
    });

    if (existingRating) {
      return res.status(400).json({ message: 'You have already rated this store' });
    }

    const newRating = new Rating({
      user: req.user._id,
      store: req.params.id,
      rating,
      comment
    });

    await newRating.save();
    await newRating.populate('user', 'name');

    res.status(201).json(newRating);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;