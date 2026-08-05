'use client';

import { useState } from 'react';
import { 
  Trash2, 
  Search, 
  Filter, 
  Calendar, 
  Tag, 
  Receipt, 
  ArrowUpDown, 
  Wallet 
} from 'lucide-react';

const categoryBadges = {
  Rent: 'bg-purple-50 text-purple-700 border-purple-200',
  Utilities: 'bg-amber-50 text-amber-700 border-amber-200',
  Salary: 'bg-blue-50 text-blue-700 border-blue-200',
  Transport: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Tea/Refreshment': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Maintenance: 'bg-orange-50 text-orange-700 border-orange-200',
  Other: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function ExpenseTable({ 
  expenses, 
  loading, 
  searchQuery, 
  setSearchQuery, 
  selectedCategory, 
  setSelectedCategory,
  onDeleteSuccess
}) {
  const [deletingId, setDeletingId] = useState(null);
  const [sortField, setSortField] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense record?')) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        onDeleteSuccess();
      } else {
        alert(data.error || 'Failed to delete expense');
      }
    } catch (err) {
      alert('Error deleting expense');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedExpenses = [...expenses].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }

    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Table Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by expense title or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-600 focus:border-rose-600 transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
          {['All', 'Rent', 'Utilities', 'Salary', 'Transport', 'Tea/Refreshment', 'Other'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/20'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              <th 
                className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors"
                onClick={() => handleSort('title')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Expense Title</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors"
                onClick={() => handleSort('category')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Category</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors"
                onClick={() => handleSort('date')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Date</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4">Notes</th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors text-right"
                onClick={() => handleSort('amount')}
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Amount (৳)</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 text-xs text-slate-700">
            {loading ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-slate-400 font-medium">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-6 h-6 border-2 border-rose-600 border-t-transparent rounded-full animate-spin" />
                    <span>Loading expense records...</span>
                  </div>
                </td>
              </tr>
            ) : sortedExpenses.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Wallet className="w-8 h-8 text-slate-300" />
                    <p className="font-semibold text-slate-700">No expenses recorded</p>
                    <p className="text-xs text-slate-400">
                      Click "Add Expense" to log daily shop operational costs.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              sortedExpenses.map((exp) => {
                const badgeColor = categoryBadges[exp.category] || categoryBadges.Other;
                const formattedDate = exp.date ? new Date(exp.date).toLocaleDateString('en-GB') : 'N/A';

                return (
                  <tr 
                    key={exp._id} 
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    {/* Title */}
                    <td className="py-3.5 px-4 font-bold text-slate-900 group-hover:text-rose-600 transition-colors">
                      {exp.title}
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${badgeColor}`}>
                        <Tag className="w-3 h-3" />
                        {exp.category}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formattedDate}</span>
                      </div>
                    </td>

                    {/* Notes */}
                    <td className="py-3.5 px-4 text-slate-500">
                      <span className="truncate max-w-xs block">{exp.notes || '—'}</span>
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-4 text-right font-extrabold text-rose-700 whitespace-nowrap">
                      ৳{exp.amount ? exp.amount.toLocaleString() : '0'}
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleDelete(exp._id)}
                        disabled={deletingId === exp._id}
                        className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete Expense"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong>{sortedExpenses.length}</strong> recorded shop expenses
        </span>
        <span className="font-semibold text-rose-700">
          Biswas Battery House Expense Ledger
        </span>
      </div>
    </div>
  );
}
