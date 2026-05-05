const express = require('express');
const router = express.Router();

const auth = require('../middleware/authMiddleware');
const {
  setManualBudget,
  generateAIBudget,
  getBudget,
  getSummary,
  getAISuggestions,
} = require('../controllers/budgetController');

router.post('/manual', auth, setManualBudget);
router.post('/ai', auth, generateAIBudget);
router.get('/', auth, getBudget);
router.get('/ai-suggestions', auth, getAISuggestions);
router.post('/summary', auth, getSummary);

module.exports = router;