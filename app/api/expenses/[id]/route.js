import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Expense from '@/models/Expense';

export const dynamic = 'force-dynamic';

/**
 * DELETE /api/expenses/[id]
 */
export async function DELETE(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const deletedExpense = await Expense.findByIdAndDelete(id);
    if (!deletedExpense) {
      return NextResponse.json({ success: false, error: 'Expense record not found' }, { status: 404 });
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Expense record deleted successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting expense:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
