'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Wallet, AlertCircle, Loader2, CheckCircle2, CreditCard } from 'lucide-react';

export default function RecordPaymentModal({ isOpen, onClose, onPaymentRecorded, invoice }) {
  const [mounted, setMounted] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Cash');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && invoice) {
      document.body.style.overflow = 'hidden';
      setAmount(invoice.dueAmount?.toString() || '');
      setMethod(invoice.paymentMethod || 'Cash');
      setNote('');
      setError('');
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen, invoice]);

  if (!isOpen || !mounted || !invoice) return null;

  const payAmount = Number(amount) || 0;
  const remaining = Math.max(0, invoice.dueAmount - payAmount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (payAmount <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    if (payAmount > invoice.dueAmount) {
      setError(`Cannot pay more than due: ৳${invoice.dueAmount.toLocaleString()}`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/invoices/${invoice._id}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: payAmount, method, note }),
      });

      const data = await res.json();

      if (data.success) {
        onPaymentRecorded(data.data);
        onClose();
      } else {
        setError(data.error || 'Failed to record payment');
      }
    } catch (err) {
      setError('Server error, please try again');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <Wallet className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Record Payment</h2>
              <p className="text-xs text-slate-500">{invoice.invoiceNumber}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Invoice Summary */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Total</p>
              <p className="text-sm font-extrabold text-slate-900">৳{invoice.totalAmount?.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Paid</p>
              <p className="text-sm font-extrabold text-emerald-600">৳{invoice.paidAmount?.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Due</p>
              <p className="text-sm font-extrabold text-rose-600">৳{invoice.dueAmount?.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Payment Amount (৳) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              max={invoice.dueAmount}
              className="w-full px-3.5 py-2.5 text-sm font-medium bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              placeholder={`Enter amount (max ৳${invoice.dueAmount?.toLocaleString()})`}
              required
              autoFocus
            />
            {/* Quick pay buttons */}
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={() => setAmount(invoice.dueAmount?.toString() || '')}
                className="flex-1 px-3 py-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
              >
                Pay Full (৳{invoice.dueAmount?.toLocaleString()})
              </button>
              <button
                type="button"
                onClick={() => setAmount(Math.ceil((invoice.dueAmount || 0) / 2).toString())}
                className="flex-1 px-3 py-1.5 text-[11px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors"
              >
                Pay 50%
              </button>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-brand-600" />
              Payment Method
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium"
            >
              <option value="Cash">Cash (নগদ)</option>
              <option value="Bkash">bKash (বিকাশ)</option>
              <option value="Nagad">Nagad (নগদ ওয়ালেট)</option>
              <option value="Bank">Bank Transfer</option>
            </select>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Note (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Partial payment, advance, etc."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
          </div>

          {/* Remaining After Payment */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Remaining Due After Payment:</span>
            <span className={`text-sm font-extrabold ${remaining > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {remaining > 0 ? `৳${remaining.toLocaleString()}` : '৳0 (Fully Paid)'}
            </span>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-end gap-3">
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
            disabled={loading || payAmount <= 0}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-md shadow-emerald-600/30 transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Record Payment</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
