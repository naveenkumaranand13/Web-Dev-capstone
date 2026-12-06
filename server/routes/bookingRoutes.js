const express = require('express');
const crypto = require('crypto');
const { body } = require('express-validator');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { protect, authorizeRoles } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

/**
 * @route   POST /api/bookings
 * @desc    Book tickets with specific seat selection
 */
router.post(
  '/',
  protect,
  [
    body('eventId').notEmpty().withMessage('Event ID is required'),
    body('tierName').isIn(['VIP', 'Gold', 'Silver']).withMessage('Valid tier is required'),
    body('seats').isArray({ min: 1 }).withMessage('Select at least one seat'),
    handleValidationErrors,
  ],
  async (req, res) => {
    try {
      const { eventId, tierName, seats } = req.body;
      const event = await Event.findById(eventId);

      if (!event) {
        return res.status(404).json({ message: 'Event not found' });
      }
      if (event.status !== 'upcoming') {
        return res.status(400).json({ message: 'Bookings are closed for this event' });
      }

      const tier = event.tiers.find((t) => t.name === tierName);
      if (!tier) {
        return res.status(400).json({ message: 'Selected ticket tier does not exist' });
      }
      if (tier.availableSeats < seats.length) {
        return res.status(400).json({ message: 'Not enough seats available in this tier' });
      }

      const alreadyBooked = seats.filter((s) => event.bookedSeats.includes(s));
      if (alreadyBooked.length > 0) {
        return res.status(409).json({
          message: `Seats already booked: ${alreadyBooked.join(', ')}`,
        });
      }

      tier.availableSeats -= seats.length;
      event.bookedSeats.push(...seats);
      await event.save();

      const ticketCode = `SS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const totalAmount = tier.price * seats.length;

      const booking = await Booking.create({
        user: req.user._id,
        event: event._id,
        tierName,
        seats,
        quantity: seats.length,
        totalAmount,
        ticketCode,
      });

      const populated = await Booking.findById(booking._id).populate('event');
      res.status(201).json({ booking: populated });
    } catch (error) {
      res.status(500).json({ message: 'Booking failed', error: error.message });
    }
  }
);

/**
 * @route   GET /api/bookings/my-bookings
 * @desc    Get booking history for the logged-in user
 */
router.get('/my-bookings', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch bookings', error: error.message });
  }
});

/**
 * @route   PATCH /api/bookings/:id/cancel
 * @desc    Cancel a confirmed booking and release seats
 */
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    const event = await Event.findById(booking.event);
    if (event) {
      const tier = event.tiers.find((t) => t.name === booking.tierName);
      if (tier) {
        tier.availableSeats = Math.min(
          tier.totalSeats,
          tier.availableSeats + booking.quantity
        );
      }
      event.bookedSeats = event.bookedSeats.filter((s) => !booking.seats.includes(s));
      await event.save();
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ booking });
  } catch (error) {
    res.status(500).json({ message: 'Failed to cancel booking', error: error.message });
  }
});

/**
 * @route   GET /api/bookings/event/:eventId/attendees
 * @desc    Get all attendees for an event (Organizer owner only)
 */
router.get(
  '/event/:eventId/attendees',
  protect,
  authorizeRoles('organizer'),
  async (req, res) => {
    try {
      const event = await Event.findById(req.params.eventId);
      if (!event) {
        return res.status(404).json({ message: 'Event not found' });
      }
      if (event.organizer.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to view attendees' });
      }

      const bookings = await Booking.find({ event: event._id })
        .populate('user', 'name email')
        .sort({ createdAt: -1 });

      res.json({ event, bookings });
    } catch (error) {
      res.status(500).json({ message: 'Failed to load attendees', error: error.message });
    }
  }
);

/**
 * @route   PATCH /api/bookings/:id/check-in
 * @desc    Toggle attendee check-in status (Organizer owner only)
 */
router.patch(
  '/:id/check-in',
  protect,
  authorizeRoles('organizer'),
  async (req, res) => {
    try {
      const booking = await Booking.findById(req.params.id).populate('event');
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }
      if (booking.event.organizer.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      if (booking.status === 'cancelled') {
        return res.status(400).json({ message: 'Cannot check in a cancelled ticket' });
      }

      booking.checkedIn = !booking.checkedIn;
      booking.checkedInAt = booking.checkedIn ? new Date() : null;
      await booking.save();

      res.json({ booking });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update check-in status', error: error.message });
    }
  }
);

module.exports = router;
