const mongoose = require('mongoose');

/**
 * Borrow model — tracks a single borrowing transaction.
 * status:
 *   - borrowed: actively held by the member
 *   - returned: book returned
 *   - overdue:  derived state (dueDate < now && status==='borrowed')
 */
const borrowSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true, index: true },
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    borrowDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnDate: { type: Date, default: null },
    renewCount: { type: Number, default: 0 },
    status: { type: String, enum: ['borrowed', 'returned'], default: 'borrowed' }
  },
  { timestamps: true }
);

// Virtual flag for overdue.
borrowSchema.virtual('isOverdue').get(function () {
  return this.status === 'borrowed' && this.dueDate && this.dueDate < new Date();
});

borrowSchema.set('toJSON', { virtuals: true });
borrowSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Borrow', borrowSchema);
