'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Wallet, AlertCircle, Loader2 } from 'lucide-react';

export default function AddExpenseModal({ isOpen, onClose, onExpenseAdded }) {
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'Tea/Refreshment',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Disable page scroll when modal drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title || !formData.amount) {
      setError('Title and Amount are required');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success) {
        setFormData({
          title: '',
          amount: '',
          category: 'Tea/Refreshment',
          notes: '',
        });
        onExpenseAdded();
        onClose();
      } else {
        setError(data.error || 'Failed to record expense');
      }
    } catch (err) {
      setError('Server error, please try again');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      {/* Click outside backdrop overlay */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Slide-over Panel Container */}
      <div className="relative z-10 w-full max-w-md sm:max-w-lg h-full bg-white shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300">
        {/* Panel Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-100 rounded-lg text-rose-700">
              <Wallet className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Add Shop Expense</h2>
              <p className="text-xs text-slate-500">Record daily operational cost for বিশ্বাস ব্যাটারী হাউস</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3.5 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Expense Title */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Expense Title / Description <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Shop Electricity Bill / Staff Tea"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 focus:border-rose-600 transition-all"
              required
            />
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Amount (৳) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0"
              min="0"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 focus:border-rose-600 transition-all"
              required
            />
          </div>

          {/* Expense Category */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Expense Category <span className="text-rose-500">*</span>
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 focus:border-rose-600 transition-all"
            >
              <option value="Rent">Shop Rent (দোকান ভাড়া)</option>
              <option value="Utilities">Utilities / Electricity (বিদ্যুৎ বিল)</option>
              <option value="Salary">Staff Salary (কর্মচারীর বেতন)</option>
              <option value="Transport">Transport / Freight (পরিবহন)</option>
              <option value="Tea/Refreshment">Tea / Refreshments (চা নাস্তা)</option>
              <option value="Maintenance">Maintenance & Repair</option>
              <option value="Other">Other Expenses</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Additional Notes (Optional)
            </label>
            <input
              type="text"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="e.g. Paid via Cash by Admin"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 focus:border-rose-600 transition-all"
            />
          </div>
        </form>

        {/* Footer Actions */}
        <div className="p-4 px-6 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 rounded-xl shadow-md shadow-rose-600/30 transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save Expense</span>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
