const express = require('express');
const c = require('../controllers/catalogController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Librarian + Admin: add / update
router.post('/', protect, authorize('librarian', 'admin'), c.addBook);
router.patch('/:id', protect, authorize('librarian', 'admin'), c.updateBook);

// Admin only: delete
router.delete('/:id', protect, authorize('admin'), c.deleteBook);

module.exports = router;
