/**
 * seed.js — Creates the required Admin and Librarian accounts.
 * Run with:  node seed.js
 *
 * Required accounts (auto-grader depends on these credentials):
 *   admin@library.com     / Admin@1234
 *   librarian@library.com / Lib@1234
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const Book = require('./src/models/Book');

const REQUIRED = [
  { name: 'System Administrator', email: 'admin@library.com',     password: 'Admin@1234', role: 'admin' },
  { name: 'Head Librarian',       email: 'librarian@library.com', password: 'Lib@1234',   role: 'librarian' }
];

const SAMPLE_BOOKS = [
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', category: 'Programming', totalCopies: 3, availableCopies: 3 },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '9780201616224', category: 'Programming', totalCopies: 2, availableCopies: 2 },
  { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '9780262033848', category: 'Computer Science', totalCopies: 4, availableCopies: 4 },
  { title: 'Atomic Habits', author: 'James Clear', isbn: '9780735211292', category: 'Self-Help', totalCopies: 5, availableCopies: 5 },
  { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316097', category: 'History', totalCopies: 3, availableCopies: 3 }
];

(async () => {
  try {
    await connectDB();

    for (const u of REQUIRED) {
      const existing = await User.findOne({ email: u.email });
      if (existing) {
        // Reset password + role + status, in case account drifted from spec.
        existing.password = u.password;   // will be re-hashed by pre('save')
        existing.role = u.role;
        existing.status = 'active';
        existing.name = u.name;
        await existing.save();
        console.log(`[seed] Updated ${u.role}: ${u.email}`);
      } else {
        await User.create(u);
        console.log(`[seed] Created ${u.role}: ${u.email}`);
      }
    }

    // Seed sample books only if the catalog is empty.
    const bookCount = await Book.countDocuments();
    if (bookCount === 0) {
      await Book.insertMany(SAMPLE_BOOKS);
      console.log(`[seed] Inserted ${SAMPLE_BOOKS.length} sample books`);
    } else {
      console.log(`[seed] Catalog already has ${bookCount} book(s), skipping book seed`);
    }

    console.log('\n[seed] Done. Credentials:');
    REQUIRED.forEach((u) => console.log(`  ${u.role.padEnd(10)} ${u.email}  /  ${u.password}`));
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('[seed] Failed:', err);
    process.exit(1);
  }
})();
