import { NextResponse } from 'next/server';
import connectMongo from '@/lib/mongodb';
import Invoice from '@/models/Invoice';
import Product from '@/models/Product';
import Customer from '@/models/Customer';

/**
 * GET /api/invoices/[id]
 */
export async function GET(request, { params }) {
  try {
    await connectMongo();
    const { id } = params;

    const invoice = await Invoice.findById(id)
      .populate('customer')
      .populate('products.product');

    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: invoice });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * DELETE /api/invoices/[id]
 * Delete/Cancel invoice, restore product stocks, and update customer due
 */
export async function DELETE(request, { params }) {
  try {
    await connectMongo();
    const { id } = params;

    const invoice = await Invoice.findById(id);
    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    // Restore stock for all products in this invoice
    for (const item of invoice.products) {
      const prodDoc = await Product.findById(item.product);
      if (prodDoc) {
        prodDoc.stockQuantity += item.quantity;
        await prodDoc.save();
      }
    }

    // Reduce due from customer if due exists
    if (invoice.dueAmount > 0) {
      const custDoc = await Customer.findById(invoice.customer);
      if (custDoc) {
        custDoc.totalDue = Math.max(0, (custDoc.totalDue || 0) - invoice.dueAmount);
        await custDoc.save();
      }
    }

    await Invoice.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Invoice cancelled and stock restored successfully',
    });
  } catch (error) {
    console.error('Error deleting invoice:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
