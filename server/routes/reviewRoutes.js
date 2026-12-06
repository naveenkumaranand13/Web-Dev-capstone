const express = require('express');
const { body } = require('express-validator');
const Review = require('../models/Review');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

/**
 * @route   GET /api/reviews/:eventId
 * @desc    Get all reviews for an event
 */
router.get('/:eventId', async (req, res) => {
  try {
    const reviews = await Review.find({ event: req.params.eventId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load reviews', error: error.message });
  }
});

/**
 * @route   POST /api/reviews/:eventId
 * @desc    Create or update a review for an event
 */
router.post(
  '/:eventId',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').trim().notEmpty().withMessage('Comment is required'),
    handleValidationErrors,
  ],
  async (req, res) => {
    try {
      const { eventId } = req.params;
      const { rating, comment } = req.body;

      const event = await Event.findById(eventId);
      if (!event) {
        return res.status(404).json({ message: 'Event not found' });
      }

      const review = await Review.findOneAndUpdate(
        { user: req.user._id, event: eventId },
        { rating: Number(rating), comment },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      ).populate('user', 'name');

      const allReviews = await Review.find({ event: eventId });
      const avg =
        allReviews.reduce((sum, r) => sum + r.rating, 0) / (allReviews.length || 1);

      event.averageRating = Number(avg.toFixed(1));
      event.reviewCount = allReviews.length;
      await event.save();

      res.status(201).json({
        review,
        averageRating: event.averageRating,
        reviewCount: event.reviewCount,
      });
    } catch (error) {
      res.status(500).json({ message: 'Failed to submit review', error: error.message });
    }
  }
);

module.exports = router;
