import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Customer from '@/models/Customer';

export const dynamic = 'force-dynamic';

/**
 * GET /api/customers
 * Fetch all customers with optional search and type filtering
 */
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const type = searchParams.get('type');

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
      ];
    }

    if (type && type !== 'All') {
      filter.customerType = type;
    }

    const customers = await Customer.find(filter).sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        count: customers.length,
        data: customers,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch customers' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/customers
 * Create a new customer record
 */
export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();

    const { name, phone, address, customerType, totalDue } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { success: false, error: 'Name and Phone number are required' },
        { status: 400 }
      );
    }

    // Check if phone number is already registered
    const existing = await Customer.findOne({ phone: phone.trim() });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'A customer with this phone number already exists' },
        { status: 400 }
      );
    }

    const customer = await Customer.create({
      name: name.trim(),
      phone: phone.trim(),
      address: address ? address.trim() : '',
      customerType: customerType || 'Driver',
      totalDue: totalDue !== undefined ? Number(totalDue) : 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Customer registered successfully',
        data: customer,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating customer:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create customer' },
      { status: 400 }
    );
  }
}
