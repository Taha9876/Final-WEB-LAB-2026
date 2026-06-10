const mongoose = require('mongoose');

/**
 * Book model — represents a catalog entry.
 * `availableCopies` is decremented on borrow and restored on return.
 */
const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    author: { type: String, required: true, trim: true, index: true },
    isbn: { type: String, trim: true, unique: true, sparse: true },
    category: { type: String, trim: true, index: true },
    publisher: { type: String, trim: true },
    publishedYear: { type: Number },
    description: { type: String, trim: true },
    totalCopies: { type: Number, default: 1, min: 0 },
    availableCopies: { type: Number, default: 1, min: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', bookSchema);
