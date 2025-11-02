const mongoose = require('mongoose');

const creditSchema = new mongoose.Schema({
  cardName: {
    type: String,
    required: true,
    trim: true
  },
  creditLimit: {
    type: Number,
    required: true,
    min: 0
  },
  usedAmount: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Credit', creditSchema);

