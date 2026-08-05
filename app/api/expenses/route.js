import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Expense from '@/models/Expense';

export const dynamic = 'force-dynamic';

/**
 * GET /api/expenses
 * Fetch all shop expenses with search and category filtering
 */
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        count: expenses.length,
        data: expenses,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching expenses:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch expenses' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/expenses
 * Record a new shop operational expense
 */
export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();

    const { title, amount, category, date, notes } = body;

    if (!title || amount === undefined) {
      return NextResponse.json(
        { success: false, error: 'Expense title and amount are required' },
        { status: 400 }
      );
    }

    const expense = await Expense.create({
      title: title.trim(),
      amount: Number(amount),
      category: category || 'Other',
      date: date ? new Date(date) : new Date(),
      notes: notes ? notes.trim() : '',
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Expense recorded successfully',
        data: expense,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating expense:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to record expense' },
      { status: 400 }
    );
  }
}
