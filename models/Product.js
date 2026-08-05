import mongoose from 'mongoose';

/**
 * Product Schema for Biswas Battery House Shop Management
 * Includes brand field (e.g. Great Wall Power, HAMKO, VOLVO, etc.)
 */
const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand name is required'],
      default: 'Great Wall Power',
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Easy Bike', 'Mishuk', 'IPS'],
        message: '{VALUE} is not a valid category',
      },
    },
    buyingPrice: {
      type: Number,
      required: [true, 'Buying price is required'],
      min: [0, 'Buying price cannot be negative'],
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock quantity cannot be negative'],
      default: 0,
    },
    warrantyMonths: {
      type: Number,
      default: 6,
      min: [0, 'Warranty months cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
