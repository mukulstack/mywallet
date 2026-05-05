const express = require('express');
const router = express.Router();

const auth = require('../middleware/authMiddleware');
const {
  createRule,
  getRules,
  deleteRule
} = require('../controllers/recurringController');

router.post('/', auth, createRule);
router.get('/', auth, getRules);
router.delete('/:id', auth, deleteRule);

module.exports = router;