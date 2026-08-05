const mongoose = require('mongoose');
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

const MONGODB_URI = 'mongodb+srv://ia64744_db_user:UpqDoyYDVQO900ku@bbhcluster.eckhqah.mongodb.net/biswas_battery_house?retryWrites=true&w=majority';

const ExpenseSchema = new mongoose.Schema({
  title: String,
  amount: Number,
  category: String,
  date: { type: Date, default: Date.now },
  notes: String,
}, { timestamps: true });

const Expense = mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to Atlas');
  await Expense.deleteMany({});
  await Expense.create([
    { title: 'Monthly Shop Rent', amount: 12000, category: 'Rent', notes: 'Station Road Shop Rent' },
    { title: 'Electricity Bill', amount: 2450, category: 'Utilities', notes: 'Commercial Power Line Bill' },
    { title: 'Staff Salary (Assistant)', amount: 8500, category: 'Salary', notes: 'Monthly Wages' },
    { title: 'Tea & Customer Refreshments', amount: 650, category: 'Tea/Refreshment', notes: 'Weekly Tea Expenses' },
  ]);
  const count = await Expense.countDocuments();
  console.log('Expenses inserted in Atlas:', count);
  process.exit(0);
}

run();
