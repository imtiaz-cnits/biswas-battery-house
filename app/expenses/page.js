'use client';

import { useState, useEffect, useCallback } from 'react';
import ExpenseTable from '@/components/expenses/ExpenseTable';
import AddExpenseModal from '@/components/expenses/AddExpenseModal';
import { 
  Wallet, 
  Plus, 
  RefreshCw, 
  DollarSign, 
  Building, 
  Coffee 
} from 'lucide-react';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      let url = '/api/expenses';
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        setExpenses(data.data);
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  // Stat metrics
  const totalExpenseAmount = expenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const rentSalaryTotal = expenses
    .filter((e) => e.category === 'Rent' || e.category === 'Salary')
    .reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const teaTransportTotal = expenses
    .filter((e) => e.category === 'Tea/Refreshment' || e.category === 'Transport')
    .reduce((acc, curr) => acc + (curr.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white rounded-2xl shadow-lg border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase bg-rose-600 text-white rounded-full">
              বিশ্বাস ব্যাটারী হাউস
            </span>
            <span className="text-xs text-rose-300 font-medium">• Daily Cost Tracking</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Shop Expenses Management
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Record and monitor shop rent, staff wages, electricity bills, transport & refreshments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchExpenses}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors"
            title="Refresh Expenses"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-rose-400' : ''}`} />
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-semibold text-sm rounded-xl shadow-lg shadow-rose-600/30 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Expenses */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Recorded Expenses</p>
            <h3 className="text-2xl font-extrabold text-rose-600 mt-1">
              ৳{totalExpenseAmount.toLocaleString()}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Cumulative shop costs</p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl border border-rose-100">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {/* Rent & Salary */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rent & Wages</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              ৳{rentSalaryTotal.toLocaleString()}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Fixed operational costs</p>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl border border-purple-100">
            <Building className="w-6 h-6" />
          </div>
        </div>

        {/* Tea & Transport */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tea & Transport</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              ৳{teaTransportTotal.toLocaleString()}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Daily petty cash expenses</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
            <Coffee className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Expense Table */}
      <ExpenseTable
        expenses={expenses}
        loading={loading}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        onDeleteSuccess={fetchExpenses}
      />

      {/* Add Expense Modal */}
      <AddExpenseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onExpenseAdded={fetchExpenses}
      />
    </div>
  );
}
