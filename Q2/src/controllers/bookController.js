const Book = require('../models/Book');

/**
 * GET /api/books
 * Search / list books. Optional query: q, category, author, page, limit.
 */
async function listBooks(req, res, next) {
  try {
    const { q, category, author } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));

    const filter = {};
    if (q) {
      const rx = new RegExp(q, 'i');
      filter.$or = [{ title: rx }, { author: rx }, { isbn: rx }, { category: rx }];
    }
    if (category) filter.category = new RegExp(`^${category}$`, 'i');
    if (author) filter.author = new RegExp(author, 'i');

    const [items, total] = await Promise.all([
      Book.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Book.countDocuments(filter)
    ]);

    res.json({ total, page, limit, count: items.length, books: items });
  } catch (err) { next(err); }
}

module.exports = { listBooks };
