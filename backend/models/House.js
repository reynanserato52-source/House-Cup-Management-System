const mongoose = require('mongoose');

const HouseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide house name'],
    unique: true,
    trim: true
  },
  displayName: {
    type: String,
    required: [true, 'Please provide display name']
  },
  color: {
    type: String,
    required: [true, 'Please provide house color'],
    enum: ['blue', 'green', 'yellow', 'orange', 'red']
  },
  colorCode: {
    type: String,
    required: [true, 'Please provide color code']
  },
  logo: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  points: {
    type: Number,
    default: 0
  },
  houseMeister: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  memberCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('House', HouseSchema);
