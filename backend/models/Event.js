const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide event name'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    enum: ['cultural', 'sports', 'academic', 'special', 'other'],
    default: 'other'
  },
  category: {
    type: String,
    enum: ['mr_ms', 'dance', 'singing', 'pageant', 'other'],
    default: 'other'
  },
  date: {
    type: Date,
    required: [true, 'Please provide event date']
  },
  time: {
    type: String,
    default: ''
  },
  venue: {
    type: String,
    default: ''
  },
  isTeamEvent: {
    type: Boolean,
    default: false
  },
  maxParticipants: {
    type: Number,
    default: 0
  },
  rules: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  winner: {
    house: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'House',
      default: null
    },
    participants: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    description: {
      type: String,
      default: ''
    }
  },
  points: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Event', EventSchema);
