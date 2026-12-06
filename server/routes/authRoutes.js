const express = require('express');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user or organizer
 */
router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('role')
      .optional()
      .isIn(['user', 'organizer'])
      .withMessage('Role must be user or organizer'),
    handleValidationErrors,
  ],
  async (req, res) => {
    try {
      const { name, email, password, role = 'user' } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'An account with this email already exists' });
      }

      const user = await User.create({ name, email, password, role });

      res.status(201).json({
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          wishlist: user.wishlist,
        },
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error during registration', error: error.message });
    }
  }
);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return JWT
 */
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    handleValidationErrors,
  ],
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email }).select('+password');

      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      res.json({
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          wishlist: user.wishlist,
        },
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error during login', error: error.message });
    }
  }
);

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged-in user profile
 */
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        wishlist: user.wishlist,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch profile', error: error.message });
  }
});

/**
 * @route   POST /api/auth/wishlist/:eventId
 * @desc    Toggle an event in the user's wishlist
 */
router.post('/wishlist/:eventId', protect, async (req, res) => {
  try {
    const { eventId } = req.params;
    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => id.toString() === eventId);

    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== eventId);
    } else {
      user.wishlist.push(eventId);
    }

    await user.save();
    res.json({
      wishlisted: !exists,
      wishlist: user.wishlist,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update wishlist', error: error.message });
  }
});

module.exports = router;
