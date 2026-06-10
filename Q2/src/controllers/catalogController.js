const Book = require('../models/Book');
const Borrow = require('../models/Borrow');

/**
 * POST /api/catalog — Librarian/Admin add a new book.
 */
async function addBook(req, res, next) {
  try {
    const {
      title, author, isbn, category, publisher,
      publishedYear, description, totalCopies
    } = req.body;

    if (!title || !author) {
      return res.status(400).json({ message: 'title and author are required' });
    }
    const copies = Number.isFinite(+totalCopies) && +totalCopies > 0 ? +totalCopies : 1;

    const book = await Book.create({
      title, author, isbn, category, publisher,
      publishedYear, description,
      totalCopies: copies, availableCopies: copies
    });
    res.status(201).json({ message: 'Book added to catalog', book });
  } catch (err) { next(err); }
}

/**
 * PATCH /api/catalog/:id — Librarian/Admin update book details.
 * Adjusts availableCopies when totalCopies changes.
 */
async function updateBook(req, res, next) {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const allowed = ['title', 'author', 'isbn', 'category', 'publisher',
                     'publishedYear', 'description', 'totalCopies'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) book[key] = req.body[key];
    }
    if (req.body.totalCopies !== undefined) {
      // Keep availableCopies coherent: bump/shrink by the same delta but never below 0.
      const borrowed = book.totalCopies - book.availableCopies;
      book.availableCopies = Math.max(0, +req.body.totalCopies - borrowed);
    }
    await book.save();
    res.json({ message: 'Book updated', book });
  } catch (err) { next(err); }
}

/**
 * DELETE /api/catalog/:id — Admin only.
 * Refuses to delete a book that has active borrowings.
 */
async function deleteBook(req, res, next) {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const active = await Borrow.countDocuments({ book: book._id, status: 'borrowed' });
    if (active > 0) {
      return res.status(400).json({
        message: `Cannot delete: ${active} active borrowing(s) for this book`
      });
    }
    await book.deleteOne();
    res.json({ message: 'Book deleted' });
  } catch (err) { next(err); }
}

module.exports = { addBook, updateBook, deleteBook };
