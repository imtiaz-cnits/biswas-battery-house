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
 * PUT /api/invoices/[id]
 * Edit an existing invoice: update customer, products, payment, date
 */
export async function PUT(request, { params }) {
  try {
    await connectMongo();
    const { id } = params;
    const body = await request.json();

    const invoice = await Invoice.findById(id);
    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    const { customerId, products, paidAmount, paymentMethod, saleDate } = body;

    if (!customerId || !products || !Array.isArray(products) || products.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Customer and at least one product are required' },
        { status: 400 }
      );
    }

    // Restore old stock
    for (const item of invoice.products) {
      const prodDoc = await Product.findById(item.product);
      if (prodDoc) {
        prodDoc.stockQuantity += item.quantity;
        await prodDoc.save();
      }
    }

    // Restore old due from customer
    if (invoice.dueAmount > 0) {
      const oldCust = await Customer.findById(invoice.customer);
      if (oldCust) {
        oldCust.totalDue = Math.max(0, (oldCust.totalDue || 0) - invoice.dueAmount);
        await oldCust.save();
      }
    }

    // Calculate new totals and deduct new stock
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

      prodDoc.stockQuantity -= quantity;
      await prodDoc.save();
    }

    const paid = Number(paidAmount) || 0;
    const dueAmount = Math.max(0, totalAmount - paid);

    // Update warranty end date
    const saleDateObj = saleDate ? new Date(saleDate) : new Date();
    const warrantyEndDate = new Date(saleDateObj);
    warrantyEndDate.setMonth(warrantyEndDate.getMonth() + maxWarrantyMonths);

    // Update invoice
    const updateFields = {
      customer: customerId,
      products: invoiceProducts,
      totalAmount,
      paidAmount: paid,
      dueAmount,
      paymentMethod: paymentMethod || 'Cash',
      warrantyEndDate,
    };

    // Force-set saleDate at DB level to avoid Mongoose schema cache issues
    const saleDateVal = saleDate ? new Date(saleDate) : invoice.saleDate || new Date();
    updateFields.saleDate = saleDateVal;

    const updatedInvoice = await Invoice.findByIdAndUpdate(
      invoice._id,
      { $set: updateFields },
      { new: true }
    )
      .populate('customer')
      .populate('products.product');

    // Update new customer due
    if (dueAmount > 0) {
      const newCust = await Customer.findById(customerId);
      if (newCust) {
        newCust.totalDue = (newCust.totalDue || 0) + dueAmount;
        await newCust.save();
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Invoice updated successfully',
      data: updatedInvoice,
    });
  } catch (error) {
    console.error('Error updating invoice:', error);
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
