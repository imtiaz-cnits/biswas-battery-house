import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Customer from '@/models/Customer';

export const dynamic = 'force-dynamic';

/**
 * GET /api/customers/[id]
 */
export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const customer = await Customer.findById(id);
    if (!customer) {
      return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: customer }, { status: 200 });
  } catch (error) {
    console.error('Error fetching customer by ID:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * PUT /api/customers/[id]
 */
export async function PUT(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;
    const body = await request.json();

    const updatedCustomer = await Customer.findByIdAndUpdate(
      id,
      {
        ...body,
        totalDue: body.totalDue !== undefined ? Number(body.totalDue) : undefined,
      },
      { new: true, runValidators: true }
    );

    if (!updatedCustomer) {
      return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Customer updated successfully',
        data: updatedCustomer,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating customer:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

/**
 * DELETE /api/customers/[id]
 */
export async function DELETE(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const deletedCustomer = await Customer.findByIdAndDelete(id);
    if (!deletedCustomer) {
      return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Customer deleted successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting customer:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
