const express = require('express');
const { body } = require('express-validator');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const { protect, authorizeRoles } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

/**
 * @route   GET /api/events
 * @desc    Get all events with search, category, city, and sort filters
 */
router.get('/', async (req, res) => {
  try {
    const { q, category, city, status = 'upcoming', sort = 'date' } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (city && city !== 'All') {
      filter.city = new RegExp(`^${city}$`, 'i');
    }
    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { venue: regex },
        { city: regex },
        { category: regex },
      ];
    }

    const sortOption =
      sort === 'rating' ? { averageRating: -1, date: 1 } : { date: 1 };

    const events = await Event.find(filter)
      .populate('organizer', 'name email')
      .sort(sortOption);

    res.json({ events });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch events', error: error.message });
  }
});

/**
 * @route   GET /api/events/organizer/my-events
 * @desc    Get events created by the logged-in organizer with revenue & ticket stats
 */
router.get(
  '/organizer/my-events',
  protect,
  authorizeRoles('organizer'),
  async (req, res) => {
    try {
      const events = await Event.find({ organizer: req.user._id }).sort({ createdAt: -1 });
      const eventIds = events.map((e) => e._id);

      const bookings = await Booking.find({
        event: { $in: eventIds },
        status: 'confirmed',
      });

      const statsByEvent = {};
      for (const b of bookings) {
        const key = b.event.toString();
        if (!statsByEvent[key]) {
          statsByEvent[key] = { ticketsSold: 0, revenue: 0, checkedInCount: 0 };
        }
        statsByEvent[key].ticketsSold += b.quantity;
        statsByEvent[key].revenue += b.totalAmount;
        if (b.checkedIn) statsByEvent[key].checkedInCount += 1;
      }

      const enriched = events.map((ev) => ({
        ...ev.toObject(),
        stats: statsByEvent[ev._id.toString()] || {
          ticketsSold: 0,
          revenue: 0,
          checkedInCount: 0,
        },
      }));

      res.json({ events: enriched });
    } catch (error) {
      res.status(500).json({ message: 'Failed to load organizer events', error: error.message });
    }
  }
);

/**
 * @route   GET /api/events/:id
 * @desc    Get single event details
 */
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name email');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch event', error: error.message });
  }
});

/**
 * @route   POST /api/events
 * @desc    Create a new event (Organizer only)
 */
router.post(
  '/',
  protect,
  authorizeRoles('organizer'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category')
      .isIn(['Movies', 'Concerts', 'Comedy', 'Sports', 'Theatre', 'Workshops'])
      .withMessage('Invalid category'),
    body('city').trim().notEmpty().withMessage('City is required'),
    body('venue').trim().notEmpty().withMessage('Venue is required'),
    body('date').isISO8601().withMessage('Valid event date is required'),
    body('time').trim().notEmpty().withMessage('Event time is required'),
    body('tiers').isArray({ min: 1 }).withMessage('At least one ticket tier is required'),
    handleValidationErrors,
  ],
  async (req, res) => {
    try {
      const formattedTiers = req.body.tiers.map((t) => ({
        name: t.name,
        price: Number(t.price),
        totalSeats: Number(t.totalSeats),
        availableSeats: Number(t.totalSeats),
      }));

      const event = await Event.create({
        ...req.body,
        tiers: formattedTiers,
        organizer: req.user._id,
      });

      res.status(201).json({ event });
    } catch (error) {
      res.status(500).json({ message: 'Failed to create event', error: error.message });
    }
  }
);

/**
 * @route   PUT /api/events/:id
 * @desc    Update an event (Organizer owner only)
 */
router.put('/:id', protect, authorizeRoles('organizer'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this event' });
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'city',
      'venue',
      'date',
      'time',
      'duration',
      'language',
      'posterUrl',
      'status',
    ];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    await event.save();
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update event', error: error.message });
  }
});

/**
 * @route   DELETE /api/events/:id
 * @desc    Delete an event (Organizer owner only)
 */
router.delete('/:id', protect, authorizeRoles('organizer'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    await event.deleteOne();
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete event', error: error.message });
  }
});

module.exports = router;
