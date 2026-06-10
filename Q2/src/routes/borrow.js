const express = require('express');
const c = require('../controllers/borrowController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Overdue listing — must be declared BEFORE '/:id/...' routes.
router.get('/overdue', protect, authorize('librarian', 'admin'), c.listOverdue);

// Member only: borrow a book
router.post('/', protect, authorize('member'), c.borrowBook);

// Member: own history; Librarian: all (admin not in matrix → kept restricted)
router.get('/', protect, authorize('member', 'librarian'), c.listBorrows);

// Return: member or librarian
router.patch('/:id/return', protect, authorize('member', 'librarian'), c.returnBook);

// Renew: member only
router.patch('/:id/renew', protect, authorize('member'), c.renewBorrow);

module.exports = router;
