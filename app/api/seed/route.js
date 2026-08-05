import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import Customer from '@/models/Customer';
import Expense from '@/models/Expense';

export const dynamic = 'force-dynamic';

/**
 * GET /api/seed
 * Seed initial sample products, customers, and expenses for Biswas Battery House
 * Categories: Easy Bike, Mishuk, IPS
 */
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const force = searchParams.get('force') === 'true';

    const count = await Product.countDocuments();
    if (count > 0 && !force) {
      return NextResponse.json({
        success: true,
        message: 'Database already has data.',
        count,
      });
    }

    // Clear old data if force seeding
    if (force) {
      await Product.deleteMany({});
      await Customer.deleteMany({});
      await Expense.deleteMany({});
    }

    const sampleProducts = [
      {
        name: 'HAMKO Easy Bike Extra 12V 120Ah',
        category: 'Easy Bike',
        buyingPrice: 12500,
        sellingPrice: 14200,
        stockQuantity: 24,
        warrantyMonths: 12,
      },
      {
        name: 'VOLVO E-Bike Super 12V 130Ah',
        category: 'Easy Bike',
        buyingPrice: 13000,
        sellingPrice: 14800,
        stockQuantity: 18,
        warrantyMonths: 12,
      },
      {
        name: 'LUCAS Mishuk Special 12V 100Ah',
        category: 'Mishuk',
        buyingPrice: 9800,
        sellingPrice: 11200,
        stockQuantity: 15,
        warrantyMonths: 6,
      },
      {
        name: 'EASTERN Mishuk Heavy Duty 12V 105Ah',
        category: 'Mishuk',
        buyingPrice: 10200,
        sellingPrice: 11600,
        stockQuantity: 4,
        warrantyMonths: 6,
      },
      {
        name: 'RANGS IPS Tubular Battery 200Ah',
        category: 'IPS',
        buyingPrice: 21500,
        sellingPrice: 24500,
        stockQuantity: 10,
        warrantyMonths: 24,
      },
      {
        name: 'NAVANA Solar/IPS Deep Cycle 150Ah',
        category: 'IPS',
        buyingPrice: 16800,
        sellingPrice: 19200,
        stockQuantity: 5,
        warrantyMonths: 18,
      },
    ];

    const insertedProducts = await Product.insertMany(sampleProducts);

    const sampleCustomers = [
      {
        name: 'Abdur Rahim Garage',
        phone: '01711223344',
        address: 'Station Road, Jessore',
        customerType: 'Garage Owner',
        totalDue: 15000,
      },
      {
        name: 'Korim Driver',
        phone: '01899887766',
        address: 'Palbari, Jessore',
        customerType: 'Driver',
        totalDue: 0,
      },
      {
        name: 'Tariqul Islam',
        phone: '01912345678',
        address: 'Chowrasta, Jessore',
        customerType: 'Retail',
        totalDue: 3500,
      },
    ];

    const insertedCustomers = await Customer.insertMany(sampleCustomers);

    const sampleExpenses = [
      {
        title: 'Monthly Shop Rent',
        amount: 12000,
        category: 'Rent',
        date: new Date(),
        notes: 'Station Road Shop Rent',
      },
      {
        title: 'Electricity Bill',
        amount: 2450,
        category: 'Utilities',
        date: new Date(),
        notes: 'Commercial Power Line Bill',
      },
      {
        title: 'Staff Salary (Assistant)',
        amount: 8500,
        category: 'Salary',
        date: new Date(),
        notes: 'Monthly Wages',
      },
      {
        title: 'Tea & Customer Refreshments',
        amount: 650,
        category: 'Tea/Refreshment',
        date: new Date(),
        notes: 'Weekly Tea Expenses',
      },
    ];

    const insertedExpenses = await Expense.insertMany(sampleExpenses);

    return NextResponse.json(
      {
        success: true,
        message: 'Successfully seeded Biswas Battery House database!',
        productsCount: insertedProducts.length,
        customersCount: insertedCustomers.length,
        expensesCount: insertedExpenses.length,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error seeding database:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
