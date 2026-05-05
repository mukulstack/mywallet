const express = require('express');
const router = express.Router();

const auth = require('../middleware/authMiddleware');
const {
  exportCSV,
  exportPDF
} = require('../controllers/reportController');

router.get('/csv', auth, exportCSV);
router.get('/pdf', auth, exportPDF);

module.exports = router;