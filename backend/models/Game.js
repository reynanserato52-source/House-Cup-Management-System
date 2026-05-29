const mongoose = require('mongoose');

const GameSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide game name'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    enum: ['sports', 'e-games', 'other'],
    required: [true, 'Please provide game type']
  },
  category: {
    type: String,
    enum: [
      'basketball', 'volleyball', 'badminton', 'table_tennis', 
      'sepak_takraw', 'billiards', 'call_of_duty', 'mobile_legends',
      'other'
    ],
    default: 'other'
  },
  date: {
    type: Date,
    required: [true, 'Please provide game date']
  },
  time: {
    type: String,
    default: ''
  },
  venue: {
    type: String,
    default: ''
  },
  format: {
    type: String,
    enum: ['single_elimination', 'double_elimination', 'round_robin', 'league', 'other'],
    default: 'other'
  },
  teams: [{
    house: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'House'
    },
    members: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    name: String,
    seed: Number
  }],
  matches: [{
    round: Number,
    matchNumber: Number,
    team1: {
      house: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'House'
      },
      score: Number,
      winner: Boolean
    },
    team2: {
      house: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'House'
      },
      score: Number,
      winner: Boolean
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'House'
    },
    date: Date,
    time: String,
    status: {
      type: String,
      enum: ['pending', 'ongoing', 'completed'],
      default: 'pending'
    }
  }],
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  points: {
    type: Number,
    default: 0
  },
  rules: {
    type: String,
    default: ''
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

module.exports = mongoose.model('Game', GameSchema);
