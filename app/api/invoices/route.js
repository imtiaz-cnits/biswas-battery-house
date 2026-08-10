import { NextResponse } from 'next/server';
import connectMongo from '@/lib/mongodb';
import Invoice from '@/models/Invoice';
import Product from '@/models/Product';
import Customer from '@/models/Customer';

/**
 * GET /api/invoices
 * Fetch all sale invoices with populated customer and product details
 */
export async function GET(request) {
  try {
    await connectMongo();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const paymentMethod = searchParams.get('paymentMethod') || '';

    // Fetch invoices populated with customer and product references
    const invoices = await Invoice.find({})
      .populate('customer')
      .populate('products.product')
      .sort({ createdAt: -1 });

    // Client-side/memory filtering for populated search terms
    let filtered = invoices;

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter((inv) => {
        const invNumMatch = inv.invoiceNumber?.toLowerCase().includes(q);
        const custNameMatch = inv.customer?.name?.toLowerCase().includes(q);
        const custPhoneMatch = inv.customer?.phone?.includes(q);
        const serialMatch = inv.products?.some((p) => p.serialNumber?.toLowerCase().includes(q));
        return invNumMatch || custNameMatch || custPhoneMatch || serialMatch;
      });
    }

    if (paymentMethod && paymentMethod !== 'All') {
      filtered = filtered.filter((inv) => inv.paymentMethod === paymentMethod);
    }

    return NextResponse.json({
      success: true,
      count: filtered.length,
      data: filtered,
    });
  } catch (error) {
    console.error('Error fetching invoices:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch sales invoices' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/invoices
 * Create a new sale invoice memo, deduct stock, and update customer due balance
 */
export async function POST(request) {
  try {
    await connectMongo();
    const body = await request.json();

    const { customerId, products, paidAmount, paymentMethod, saleDate } = body;

    if (!customerId || !products || !Array.isArray(products) || products.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Customer and at least one product are required' },
        { status: 400 }
      );
    }

    // Verify customer exists
    const customerObj = await Customer.findById(customerId);
    if (!customerObj) {
      return NextResponse.json(
        { success: false, error: 'Selected customer not found' },
        { status: 404 }
      );
    }

    // Calculate total amount and check stock availability
    let totalAmount = 0;
    let maxWarrantyMonths = 0;
    const invoiceProducts = [];

    for (const item of products) {
      const prodDoc = await Product.findById(item.productId);
      if (!prodDoc) {
        return NextResponse.json(
          { success: false, error: `Product not found for ID: ${item.productId}` },
          { status: 404 }
        );
      }

      if (prodDoc.stockQuantity < item.quantity) {
        return NextResponse.json(
          {
            success: false,
            error: `Insufficient stock for "${prodDoc.name}". Available: ${prodDoc.stockQuantity}, Requested: ${item.quantity}`,
          },
          { status: 400 }
        );
      }

      const unitPrice = Number(item.unitPrice) || prodDoc.sellingPrice;
      const quantity = Number(item.quantity) || 1;
      totalAmount += unitPrice * quantity;

      if (prodDoc.warrantyMonths > maxWarrantyMonths) {
        maxWarrantyMonths = prodDoc.warrantyMonths;
      }

      invoiceProducts.push({
        product: prodDoc._id,
        serialNumber: item.serialNumber || '',
        quantity,
        unitPrice,
      });

      // Deduct stock quantity
      prodDoc.stockQuantity -= quantity;
      await prodDoc.save();
    }

    const paid = Number(paidAmount) || 0;
    const dueAmount = Math.max(0, totalAmount - paid);

    // Calculate warranty end date based on sale date and maximum warranty months
    const saleDateObj = saleDate ? new Date(saleDate) : new Date();
    const warrantyEndDate = new Date(saleDateObj);
    warrantyEndDate.setMonth(warrantyEndDate.getMonth() + maxWarrantyMonths);

    // Generate unique invoice number: BBH-YYYYMMDD-XXX
    const todayStr = saleDateObj.toISOString().slice(0, 10).replace(/-/g, '');
    const dayStart = new Date(saleDateObj.setHours(0, 0, 0, 0));
    const dayEnd = new Date(saleDateObj.setHours(23, 59, 59, 999));
    const countToday = await Invoice.countDocuments({
      createdAt: {
        $gte: dayStart,
        $lte: dayEnd,
      },
    });
    const seqStr = String(countToday + 1).padStart(3, '0');
    const invoiceNumber = `BBH-${todayStr}-${seqStr}`;

    // Create Invoice Document
    const newInvoice = await Invoice.create({
      invoiceNumber,
      customer: customerId,
      products: invoiceProducts,
      totalAmount,
      paidAmount: paid,
      dueAmount,
      paymentMethod: paymentMethod || 'Cash',
      warrantyEndDate,
      saleDate: saleDate ? new Date(saleDate) : new Date(),
    });

    // If there is due amount, update customer due balance
    if (dueAmount > 0) {
      customerObj.totalDue = (customerObj.totalDue || 0) + dueAmount;
      await customerObj.save();
    }

    // Return populated invoice
    const populated = await Invoice.findById(newInvoice._id)
      .populate('customer')
      .populate('products.product');

    return NextResponse.json({
      success: true,
      message: 'Sale Memo generated successfully',
      data: populated,
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating invoice:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create sale memo' },
      { status: 500 }
    );
  }
}
