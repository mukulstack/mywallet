const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  month: {
    type: String, // format: "2026-04"
    required: true
  },

  budgetAmount: {
    type: Number,
    required: true
  },

  aiSuggested: {
    type: Boolean,
    default: false
  },

  suggestions: {
    type: [String],
    default: []
  }

}, { timestamps: true });

module.exports = mongoose.model('Budget', BudgetSchema);