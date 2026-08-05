import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';

export const dynamic = 'force-dynamic';

/**
 * GET /api/products
 * Fetch all products with optional search (name/brand) and category filters
 */
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const brand = searchParams.get('brand');

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (brand && brand !== 'All') {
      filter.brand = brand;
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        count: products.length,
        data: products,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/products
 * Create a new battery product entry in inventory
 */
export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();

    const { name, brand, category, buyingPrice, sellingPrice, stockQuantity, warrantyMonths } = body;

    if (!name || !category || buyingPrice === undefined || sellingPrice === undefined || stockQuantity === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: name, category, buyingPrice, sellingPrice, stockQuantity' },
        { status: 400 }
      );
    }

    const product = await Product.create({
      name,
      brand: brand || 'Great Wall Power',
      category,
      buyingPrice: Number(buyingPrice),
      sellingPrice: Number(sellingPrice),
      stockQuantity: Number(stockQuantity),
      warrantyMonths: warrantyMonths !== undefined ? Number(warrantyMonths) : 6,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Product added successfully',
        data: product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create product' },
      { status: 400 }
    );
  }
}
