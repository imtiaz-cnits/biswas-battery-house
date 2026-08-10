'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { 
  Package, 
  Receipt, 
  ArrowRight, 
  Store,
  TrendingUp,
  AlertTriangle,
  BadgeIndianRupee,
  ShoppingBag,
  ArrowUpRight,
  Plus,
  Users,
  Clock,
  Wallet
} from 'lucide-react';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      try {
        const [prodRes, expRes, invRes, custRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/expenses'),
          fetch('/api/invoices'),
          fetch('/api/customers'),
        ]);

        const prodData = await prodRes.json();
        const expData = await expRes.json();
        const invData = await invRes.json();
        const custData = await custRes.json();

        if (prodData.success) setProducts(prodData.data);
        if (expData.success) setExpenses(expData.data);
        if (invData.success) setInvoices(invData.data || []);
        if (custData.success) setCustomers(custData.data || []);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  // Today's date helpers
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);

  // Filter today's invoices (using saleDate or createdAt)
  const todayInvoices = invoices.filter((inv) => {
    const invDate = new Date(inv.saleDate || inv.createdAt);
    return invDate >= todayStart && invDate <= todayEnd;
  });

  // Today's Sales Metrics
  const todaySalesAmount = todayInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const todayMemosCount = todayInvoices.length;
  const todayCashAmount = todayInvoices
    .filter((inv) => inv.paymentMethod === 'Cash')
    .reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
  const todayDigitalAmount = todayInvoices
    .filter((inv) => inv.paymentMethod === 'Bkash' || inv.paymentMethod === 'Nagad' || inv.paymentMethod === 'Bank')
    .reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);

  // Overall Stats
  const totalSalesRevenue = invoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const totalPaidAmount = invoices.reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
  const totalDueAmount = invoices.reduce((sum, inv) => sum + (inv.dueAmount || 0), 0);

  // Stock Alert calculation (Items with stock <= 5)
  const lowStockItems = products.filter((p) => p.stockQuantity <= 5);

  // Financial Overview calculation
  const totalStockUnits = products.reduce((acc, p) => acc + (p.stockQuantity || 0), 0);
  const totalCapitalValue = products.reduce((acc, p) => acc + (p.buyingPrice || 0) * (p.stockQuantity || 0), 0);
  const totalSalesPotential = products.reduce((acc, p) => acc + (p.sellingPrice || 0) * (p.stockQuantity || 0), 0);
  const estimatedGrossProfit = totalSalesPotential - totalCapitalValue;
  
  const totalExpenses = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const estimatedNetProfit = totalSalesPotential - totalCapitalValue - totalExpenses;
  const profitMargin = totalSalesPotential > 0 ? ((estimatedNetProfit / totalSalesPotential) * 100).toFixed(1) : '0';

  // Customer due summary
  const customersWithDue = customers.filter((c) => c.totalDue > 0);
  const totalCustomerDue = customers.reduce((sum, c) => sum + (c.totalDue || 0), 0);

  return (
    <div className="space-y-6">
      {/* Welcome & Shop Status Header */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-emerald-900 via-brand-800 to-slate-950 text-white rounded-3xl shadow-xl relative overflow-hidden border border-emerald-800/40">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-brand-accent/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-bold text-brand-accent mb-3 border border-white/20">
              <Store className="w-3.5 h-3.5" />
              <span>Biswas Battery House • Shop Management</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Shop Overview & Performance
            </h1>
            
            <p className="text-slate-200 text-xs sm:text-sm mt-2 leading-relaxed">
              Track daily sales memos, low battery stock alerts, shop operational expenses, and monthly profit-loss performance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/sales"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-accent hover:bg-brand-accentHover text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-all hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>New Sale Memo</span>
            </Link>

            <Link
              href="/inventory"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm rounded-xl backdrop-blur-md border border-white/20 transition-all"
            >
              <Package className="w-4 h-4 text-brand-accent" />
              <span>Inventory</span>
            </Link>
          </div>
        </div>
      </div>

      {/* SECTION 1: Today's Sales Summary */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-600" />
            <h2 className="text-base font-bold text-slate-900">Today's Sales Overview (প্রতিদিনের সেলস)</h2>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
            {today.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Today's Revenue */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today's Revenue</p>
              <h3 className="text-2xl font-black text-brand-600 mt-1">
                ৳{todaySalesAmount.toLocaleString()}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">From {todayMemosCount} sale memo{todayMemosCount !== 1 ? 's' : ''}</p>
            </div>
            <div className="p-3 bg-brand-50 text-brand-600 rounded-xl border border-brand-100">
              <BadgeIndianRupee className="w-6 h-6" />
            </div>
          </div>

          {/* Today's Memos */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Memos Issued</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{todayMemosCount} Memo{todayMemosCount !== 1 ? 's' : ''}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Completed transactions</p>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
              <Receipt className="w-6 h-6" />
            </div>
          </div>

          {/* Cash Received */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cash Payment</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">
                ৳{todayCashAmount.toLocaleString()}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Counter cash received</p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
              <BadgeIndianRupee className="w-6 h-6" />
            </div>
          </div>

          {/* Bkash / Digital Payment */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bkash / Bank</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">
                ৳{todayDigitalAmount.toLocaleString()}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Digital payments</p>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl border border-purple-100">
              <ArrowUpRight className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1.5: Overall Business Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-brand-100 rounded-lg">
              <TrendingUp className="w-4 h-4 text-brand-600" />
            </div>
            <p className="text-xs font-bold text-slate-500">Total Sales</p>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900">৳{totalSalesRevenue.toLocaleString()}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">{invoices.length} total memos</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-emerald-100 rounded-lg">
              <Wallet className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xs font-bold text-slate-500">Collected</p>
          </div>
          <h3 className="text-lg font-extrabold text-emerald-600">৳{totalPaidAmount.toLocaleString()}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Cash received</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-rose-100 rounded-lg">
              <Clock className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-xs font-bold text-slate-500">Outstanding Due</p>
          </div>
          <h3 className="text-lg font-extrabold text-rose-600">৳{totalDueAmount.toLocaleString()}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Receivable from customers</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-amber-100 rounded-lg">
              <Users className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-xs font-bold text-slate-500">Customers</p>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900">{customers.length}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">{customersWithDue.length} with pending due</p>
        </div>
      </div>

      {/* SECTION 2: Stock Alert Widget */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Stock Alerts (স্টক অ্যালার্ট)</h2>
              <p className="text-xs text-slate-500">
                Batteries with low remaining quantity (Stock ≤ 5 units)
              </p>
            </div>
          </div>

          <Link
            href="/inventory"
            className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 px-3 py-1.5 rounded-lg border border-brand-200 transition-colors"
          >
            <span>View All Stock</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {lowStockItems.length === 0 ? (
          <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl border border-slate-200/60">
            <p className="text-xs font-semibold text-emerald-700">✓ All battery stock levels are sufficient!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockItems.map((item) => (
              <div
                key={item._id}
                className="p-4 bg-amber-50/50 rounded-xl border border-amber-200 flex items-center justify-between gap-3 hover:bg-amber-50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <span className="inline-block px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-amber-200 text-amber-900 rounded-md mb-1">
                    {item.category}
                  </span>
                  <h4 className="text-xs font-bold text-slate-900 truncate">{item.name}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Selling Price: ৳{item.sellingPrice.toLocaleString()}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-700 border border-rose-300">
                    {item.stockQuantity} Units Left
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 3: Monthly Profit & Loss Overview */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Monthly Profit & Loss Overview (মান্থলি প্রফিট-লস)</h2>
              <p className="text-xs text-slate-500">
                Calculated from inventory capital valuation, sales revenue, and recorded shop expenses.
              </p>
            </div>
          </div>

          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-extrabold">
            +{profitMargin}% Estimated Margin
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gross Sales Value</p>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">
              ৳{totalSalesPotential.toLocaleString()}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Total stock selling value</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Buying Cost (COGS)</p>
            <h3 className="text-xl font-extrabold text-slate-800 mt-1">
              ৳{totalCapitalValue.toLocaleString()}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Total stock purchase cost</p>
          </div>

          <div className="p-4 bg-rose-50/60 rounded-xl border border-rose-200">
            <p className="text-xs font-bold text-rose-700 uppercase tracking-wider">Shop Expenses</p>
            <h3 className="text-xl font-extrabold text-rose-700 mt-1">
              ৳{totalExpenses.toLocaleString()}
            </h3>
            <p className="text-[11px] text-rose-600 mt-0.5">Rent, wages & utilities</p>
          </div>

          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
            <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Estimated Net Profit</p>
            <h3 className="text-xl font-black text-emerald-700 mt-1">
              ৳{estimatedNetProfit.toLocaleString()}
            </h3>
            <p className="text-[11px] text-emerald-600 mt-0.5">Net earnings after expenses</p>
          </div>
        </div>

        {/* Visual Profit Breakdown Bar */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>Financial Profitability Ratio</span>
            <span className="text-emerald-600">Net Profit: ৳{estimatedNetProfit.toLocaleString()}</span>
          </div>
          <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden flex">
            <div 
              className="bg-brand-600 h-full" 
              style={{ width: `${Math.max(10, Math.min(70, (totalCapitalValue / (totalSalesPotential || 1)) * 100))}%` }} 
              title="Buying Cost"
            />
            <div 
              className="bg-rose-500 h-full" 
              style={{ width: `${Math.max(5, Math.min(20, (totalExpenses / (totalSalesPotential || 1)) * 100))}%` }} 
              title="Expenses"
            />
            <div 
              className="bg-emerald-500 h-full flex-1" 
              title="Net Profit"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-brand-600 inline-block" /> Buying Capital</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" /> Shop Expenses</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Net Profit</span>
          </div>
        </div>
      </div>
    </div>
  );
}
