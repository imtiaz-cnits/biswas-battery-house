import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import Customer from '@/models/Customer';
import Expense from '@/models/Expense';
import Invoice from '@/models/Invoice';

export const dynamic = 'force-dynamic';

export async function DELETE() {
  try {
    await dbConnect();
    const [products, customers, expenses, invoices] = await Promise.all([
      Product.deleteMany({}),
      Customer.deleteMany({}),
      Expense.deleteMany({}),
      Invoice.deleteMany({}),
    ]);

    return NextResponse.json({
      success: true,
      message: 'All data cleared from database.',
      deleted: {
        products: products.deletedCount,
        customers: customers.deletedCount,
        expenses: expenses.deletedCount,
        invoices: invoices.deletedCount,
      },
    });
  } catch (error) {
    console.error('Error clearing database:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
