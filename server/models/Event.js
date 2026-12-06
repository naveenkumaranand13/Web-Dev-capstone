const mongoose = require('mongoose');

const tierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      enum: ['VIP', 'Gold', 'Silver'],
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Price cannot be negative'],
    },
    totalSeats: {
      type: Number,
      required: true,
      min: [1, 'Tier must have at least 1 seat'],
    },
    availableSeats: {
      type: Number,
      required: true,
      min: [0, 'Available seats cannot be negative'],
    },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Movies', 'Concerts', 'Comedy', 'Sports', 'Theatre', 'Workshops'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String,
      required: [true, 'Event time is required'],
      trim: true,
    },
    duration: {
      type: String,
      default: '2h 30m',
    },
    language: {
      type: String,
      default: 'English / Hindi',
    },
    posterUrl: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=800&q=80',
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tiers: {
      type: [tierSchema],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'At least one ticket tier is required',
      },
    },
    bookedSeats: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['upcoming', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

eventSchema.index(
  { title: 'text', description: 'text', venue: 'text', city: 'text' },
  { language_override: 'textLanguage' }
);

module.exports = mongoose.model('Event', eventSchema);
