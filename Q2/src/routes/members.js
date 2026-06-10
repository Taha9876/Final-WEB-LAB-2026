const express = require('express');
const c = require('../controllers/memberController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Librarian + Admin can list members.
router.get('/', protect, authorize('librarian', 'admin'), c.listMembers);

// Admin only: suspend / activate
router.patch('/:id/status', protect, authorize('admin'), c.setMemberStatus);

module.exports = router;
