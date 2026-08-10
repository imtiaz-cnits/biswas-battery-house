'use client';

import { useState } from 'react';
import { 
  Search, 
  Filter, 
  Receipt, 
  Printer, 
  Trash2, 
  Eye, 
  Calendar, 
  User, 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  ArrowUpDown,
  Tag,
  Edit3,
  Wallet
} from 'lucide-react';

const paymentMethodBadges = {
  Cash: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Bkash: 'bg-pink-50 text-pink-700 border-pink-200',
  Nagad: 'bg-orange-50 text-orange-700 border-orange-200',
  Bank: 'bg-blue-50 text-blue-700 border-blue-200',
};

export default function SalesTable({ invoices = [], loading = false, onRefresh, onPrint, onDelete, onEdit, onPay }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('All');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Filter invoices
  const filteredInvoices = invoices.filter((inv) => {
    const q = searchQuery.toLowerCase();
    const invNumMatch = inv.invoiceNumber?.toLowerCase().includes(q);
    const custNameMatch = inv.customer?.name?.toLowerCase().includes(q);
    const custPhoneMatch = inv.customer?.phone?.includes(q);
    const serialMatch = inv.products?.some((p) => p.serialNumber?.toLowerCase().includes(q));

    const matchesSearch = !searchQuery || invNumMatch || custNameMatch || custPhoneMatch || serialMatch;
    const matchesMethod = selectedPaymentMethod === 'All' || inv.paymentMethod === selectedPaymentMethod;

    return matchesSearch && matchesMethod;
  });

  // Sort invoices
  const sortedInvoices = [...filteredInvoices].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (sortField === 'createdAt') {
      valA = new Date(a.saleDate || a.createdAt).getTime();
      valB = new Date(b.saleDate || b.createdAt).getTime();
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Table Filters & Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search memo #, customer name, phone, serial #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Payment Method Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
          {['All', 'Cash', 'Bkash', 'Nagad', 'Bank'].map((method) => (
            <button
              key={method}
              onClick={() => setSelectedPaymentMethod(method)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                selectedPaymentMethod === method
                  ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/20'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {method}
            </button>
          ))}
        </div>
      </div>

      {/* Sales Invoices Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              <th 
                className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors"
                onClick={() => handleSort('invoiceNumber')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Memo # / Date</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4">Customer Details</th>
              <th className="py-3.5 px-4">Sold Batteries & Serials</th>
              <th 
                className="py-3.5 px-4 text-right cursor-pointer hover:text-slate-900 transition-colors"
                onClick={() => handleSort('totalAmount')}
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Total (৳)</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4 text-center">Payment Status</th>
              <th className="py-3.5 px-4 text-center">Method</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 text-xs text-slate-700">
            {loading ? (
              <tr>
                <td colSpan="7" className="py-12 text-center text-slate-400 font-medium">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
                    <span>Loading sales & memo records...</span>
                  </div>
                </td>
              </tr>
            ) : sortedInvoices.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Receipt className="w-8 h-8 text-slate-300" />
                    <p className="font-semibold text-slate-700">No sale memos found</p>
                    <p className="text-xs text-slate-400">
                      Click "New Sale Memo" to generate your first invoice memo.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              sortedInvoices.map((inv) => {
                const dateStr = new Date(inv.saleDate || inv.createdAt).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                });

                const isPaid = inv.dueAmount === 0;

                return (
                  <tr 
                    key={inv._id} 
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    {/* Memo Number & Date */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-mono font-bold text-slate-900 text-xs group-hover:text-brand-700 transition-colors">
                          {inv.invoiceNumber}
                        </span>
                        <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {dateStr}
                        </span>
                      </div>
                    </td>

                    {/* Customer Info */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900">
                          {inv.customer?.name || 'Walk-in Customer'}
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {inv.customer?.phone || 'No phone'}
                        </span>
                      </div>
                    </td>

                    {/* Batteries & Serials */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1 max-w-xs">
                        {inv.products?.map((item, idx) => (
                          <div key={idx} className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />
                              <span className="truncate">{item.product?.name || 'Battery Product'}</span>
                              <span className="text-slate-400 font-normal">x{item.quantity}</span>
                            </div>
                            {item.serialNumber && (
                              <span className="font-mono text-[10px] text-brand-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60 w-fit ml-3">
                                S/N: {item.serialNumber}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Total Amount */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-extrabold text-slate-900 text-sm">
                          ৳{inv.totalAmount?.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          Paid: ৳{inv.paidAmount?.toLocaleString()}
                        </span>
                      </div>
                    </td>

                    {/* Due Status */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {isPaid ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Paid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <Clock className="w-3 h-3" />
                          Due: ৳{inv.dueAmount?.toLocaleString()}
                        </span>
                      )}
                    </td>

                    {/* Payment Method */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                          paymentMethodBadges[inv.paymentMethod] || 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        <CreditCard className="w-3 h-3" />
                        {inv.paymentMethod}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {!isPaid && (
                          <button
                            onClick={() => onPay(inv)}
                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                            title="Record Payment"
                          >
                            <Wallet className="w-3.5 h-3.5" />
                            <span>Pay</span>
                          </button>
                        )}
                        <button
                          onClick={() => onEdit(inv)}
                          className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                          title="Edit Invoice"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onPrint(inv)}
                          className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-lg transition-colors"
                          title="Print Cash Memo"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Memo</span>
                        </button>
                        <button
                          onClick={() => onDelete(inv._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete / Cancel Invoice"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
