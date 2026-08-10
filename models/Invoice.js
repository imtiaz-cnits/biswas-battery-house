import mongoose from 'mongoose';

/**
 * Invoice Schema for Biswas Battery House ERP/POS
 */
const InvoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      required: [true, 'Invoice number is required'],
      unique: true,
      trim: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer reference is required'],
    },
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        serialNumber: {
          type: String,
          trim: true,
          default: '',
        },
        quantity: {
          type: Number,
          required: true,
          min: [1, 'Quantity must be at least 1'],
        },
        unitPrice: {
          type: Number,
          required: true,
          min: [0, 'Unit price cannot be negative'],
        },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: [0, 'Total amount cannot be negative'],
    },
    paidAmount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Paid amount cannot be negative'],
    },
    dueAmount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Due amount cannot be negative'],
    },
    paymentMethod: {
      type: String,
      enum: {
        values: ['Cash', 'Bkash', 'Nagad', 'Bank'],
        message: '{VALUE} is not a valid payment method',
      },
      default: 'Cash',
    },
    warrantyEndDate: {
      type: Date,
    },
    saleDate: {
      type: Date,
      default: Date.now,
    },
    payments: [
      {
        amount: { type: Number, required: true, min: 0 },
        method: {
          type: String,
          enum: ['Cash', 'Bkash', 'Nagad', 'Bank'],
          default: 'Cash',
        },
        date: { type: Date, default: Date.now },
        note: { type: String, default: '' },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Invoice || mongoose.model('Invoice', InvoiceSchema);
