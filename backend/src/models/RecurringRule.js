const mongoose = require('mongoose');

const RecurringRuleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  type: {
    type: String,
    enum: ['income', 'expense'],
    required: true
  },

  category: String,
  amount: Number,

  frequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly'],
    required: true
  },

  startDate: {
    type: Date,
    required: true
  },

  endDate: {
    type: Date,
    default: null
  },

  lastRun: {
    type: Date,
    default: null
  }

}, { timestamps: true });

module.exports = mongoose.model('RecurringRule', RecurringRuleSchema);