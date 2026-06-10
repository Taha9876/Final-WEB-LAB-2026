const mongoose = require('mongoose');
const Book = require('../models/Book');
const Borrow = require('../models/Borrow');

const BORROW_DAYS = () => Number(process.env.BORROW_DAYS) || 14;

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * POST /api/borrow — Member borrows a book.
 * Body: { bookId }
 */
async function borrowBook(req, res, next) {
  try {
    const { bookId } = req.body;
    if (!bookId || !mongoose.isValidObjectId(bookId)) {
      return res.status(400).json({ message: 'Valid bookId is required' });
    }
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: 'No copies available' });
    }

    // Prevent borrowing the same book twice (active).
    const existing = await Borrow.findOne({
      book: book._id, member: req.user._id, status: 'borrowed'
    });
    if (existing) {
      return res.status(400).json({ message: 'You already have an active borrow for this book' });
    }

    book.availableCopies -= 1;
    await book.save();

    const borrow = await Borrow.create({
      book: book._id,
      member: req.user._id,
      borrowDate: new Date(),
      dueDate: addDays(new Date(), BORROW_DAYS())
    });

    res.status(201).json({
      message: 'Book borrowed successfully',
      borrow: await borrow.populate('book', 'title author isbn')
    });
  } catch (err) { next(err); }
}

/**
 * GET /api/borrow
 * - Member: own history
 * - Librarian: all borrowings (use ?member=<id> to filter)
 */
async function listBorrows(req, res, next) {
  try {
    const filter = {};
    if (req.user.role === 'member') {
      filter.member = req.user._id;
    } else if (req.query.member && mongoose.isValidObjectId(req.query.member)) {
      filter.member = req.query.member;
    }
    if (req.query.status && ['borrowed', 'returned'].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const borrows = await Borrow.find(filter)
      .populate('book', 'title author isbn category')
      .populate('member', 'name email')
      .sort({ createdAt: -1 });

    res.json({ count: borrows.length, borrows });
  } catch (err) { next(err); }
}

/**
 * PATCH /api/borrow/:id/return
 * Member can return their own borrow; Librarian can return any.
 */
async function returnBook(req, res, next) {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) return res.status(404).json({ message: 'Borrow record not found' });

    if (req.user.role === 'member' && borrow.member.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only return your own borrowings' });
    }
    if (borrow.status === 'returned') {
      return res.status(400).json({ message: 'This book has already been returned' });
    }

    borrow.status = 'returned';
    borrow.returnDate = new Date();
    await borrow.save();

    const book = await Book.findById(borrow.book);
    if (book) {
      book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
      await book.save();
    }

    res.json({ message: 'Book returned successfully', borrow });
  } catch (err) { next(err); }
}

/**
 * PATCH /api/borrow/:id/renew — Member renews their own borrow.
 * Max 2 renewals; extends dueDate by BORROW_DAYS.
 */
async function renewBorrow(req, res, next) {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) return res.status(404).json({ message: 'Borrow record not found' });

    if (borrow.member.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only renew your own borrowings' });
    }
    if (borrow.status === 'returned') {
      return res.status(400).json({ message: 'Cannot renew a returned book' });
    }
    if (borrow.renewCount >= 2) {
      return res.status(400).json({ message: 'Maximum renewals reached' });
    }
    if (borrow.dueDate < new Date()) {
      return res.status(400).json({ message: 'Overdue borrowings cannot be renewed' });
    }

    borrow.dueDate = addDays(borrow.dueDate, BORROW_DAYS());
    borrow.renewCount += 1;
    await borrow.save();

    res.json({ message: 'Borrowing renewed', borrow });
  } catch (err) { next(err); }
}

/**
 * GET /api/borrow/overdue — Librarian/Admin.
 */
async function listOverdue(req, res, next) {
  try {
    const borrows = await Borrow.find({
      status: 'borrowed',
      dueDate: { $lt: new Date() }
    })
      .populate('book', 'title author isbn')
      .populate('member', 'name email')
      .sort({ dueDate: 1 });

    res.json({ count: borrows.length, borrows });
  } catch (err) { next(err); }
}

module.exports = { borrowBook, listBorrows, returnBook, renewBorrow, listOverdue };
