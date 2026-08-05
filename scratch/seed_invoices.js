const mongoose = require('mongoose');
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

const MONGODB_URI = 'mongodb+srv://ia64744_db_user:UpqDoyYDVQO900ku@bbhcluster.eckhqah.mongodb.net/biswas_battery_house?retryWrites=true&w=majority';

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to Atlas');

  const products = await mongoose.connection.collection('products').find({}).toArray();
  const customers = await mongoose.connection.collection('customers').find({}).toArray();

  if (products.length === 0 || customers.length === 0) {
    console.log('Products or Customers empty, cannot seed invoices');
    process.exit(1);
  }

  const sampleInvoices = [
    {
      invoiceNumber: 'BBH-20260805-001',
      customer: customers[0]._id, // Abdur Rahim Garage
      products: [
        {
          product: products[0]._id, // HAMKO Easy Bike Extra
          serialNumber: 'GW-2026-HB881',
          quantity: 4,
          unitPrice: 14200,
        },
      ],
      totalAmount: 56800,
      paidAmount: 41800,
      dueAmount: 15000,
      paymentMethod: 'Cash',
      warrantyEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      invoiceNumber: 'BBH-20260805-002',
      customer: customers[1]._id, // Korim Driver
      products: [
        {
          product: products[1]._id, // VOLVO E-Bike Super
          serialNumber: 'VL-2026-X992',
          quantity: 1,
          unitPrice: 14800,
        },
      ],
      totalAmount: 14800,
      paidAmount: 14800,
      dueAmount: 0,
      paymentMethod: 'Bkash',
      warrantyEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
    {
      invoiceNumber: 'BBH-20260805-003',
      customer: customers[2]._id, // Tariqul Islam
      products: [
        {
          product: products[3]._id, // EASTERN Mishuk Heavy Duty
          serialNumber: 'EA-2026-M401',
          quantity: 1,
          unitPrice: 11600,
        },
      ],
      totalAmount: 11600,
      paidAmount: 8100,
      dueAmount: 3500,
      paymentMethod: 'Nagad',
      warrantyEndDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await mongoose.connection.collection('invoices').deleteMany({});
  await mongoose.connection.collection('invoices').insertMany(sampleInvoices);

  console.log('Successfully seeded sample sales invoices in MongoDB Atlas');
  process.exit(0);
}

run();
