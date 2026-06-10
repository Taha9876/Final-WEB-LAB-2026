const express = require('express');
const { listBooks } = require('../controllers/bookController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All authenticated users can search/list books.
router.get('/', protect, listBooks);

module.exports = router;
