import mongoose from 'mongoose';

/**
 * Customer Schema for Biswas Battery House ERP/POS
 */
const CustomerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    customerType: {
      type: String,
      enum: {
        values: ['Garage Owner', 'Driver', 'Retail'],
        message: '{VALUE} is not a valid customer type',
      },
      default: 'Driver',
    },
    totalDue: {
      type: Number,
      default: 0,
      min: [0, 'Total due cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Customer || mongoose.model('Customer', CustomerSchema);
