import mongoose from 'mongoose';

/**
 * Mongoose Expense Schema for Biswas Battery House Shop Management
 */
const ExpenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Expense title is required'],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Expense amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    category: {
      type: String,
      enum: ['Rent', 'Utilities', 'Salary', 'Transport', 'Tea/Refreshment', 'Maintenance', 'Other'],
      default: 'Other',
    },
    date: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);
