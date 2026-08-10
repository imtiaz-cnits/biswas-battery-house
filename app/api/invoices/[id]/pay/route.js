import { NextResponse } from 'next/server';
import connectMongo from '@/lib/mongodb';
import Invoice from '@/models/Invoice';
import Customer from '@/models/Customer';

/**
 * POST /api/invoices/[id]/pay
 * Record a payment against an invoice, update customer due
 */
export async function POST(request, { params }) {
  try {
    await connectMongo();
    const { id } = params;
    const body = await request.json();

    const { amount, method, note } = body;

    if (!amount || Number(amount) <= 0) {
      return NextResponse.json(
        { success: false, error: 'Payment amount must be greater than 0' },
        { status: 400 }
      );
    }

    const invoice = await Invoice.findById(id);
    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    const payAmount = Number(amount);

    if (payAmount > invoice.dueAmount) {
      return NextResponse.json(
        { success: false, error: `Payment ৳${payAmount.toLocaleString()} exceeds due amount ৳${invoice.dueAmount.toLocaleString()}` },
        { status: 400 }
      );
    }

    // Add payment record
    invoice.payments.push({
      amount: payAmount,
      method: method || 'Cash',
      date: new Date(),
      note: note || '',
    });

    // Update paid and due
    invoice.paidAmount += payAmount;
    invoice.dueAmount = Math.max(0, invoice.totalAmount - invoice.paidAmount);

    // Update payment method to latest if not set
    if (method) {
      invoice.paymentMethod = method;
    }

    await invoice.save();

    // Update customer due
    const customer = await Customer.findById(invoice.customer);
    if (customer) {
      customer.totalDue = Math.max(0, (customer.totalDue || 0) - payAmount);
      await customer.save();
    }

    const populated = await Invoice.findById(invoice._id)
      .populate('customer')
      .populate('products.product');

    return NextResponse.json({
      success: true,
      message: 'Payment recorded successfully',
      data: populated,
    });
  } catch (error) {
    console.error('Error recording payment:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
