'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Receipt, Plus, Trash2, AlertCircle, Loader2, User, Battery, Calculator, Calendar } from 'lucide-react';

export default function CreateInvoiceModal({ isOpen, onClose, onInvoiceCreated }) {
  const [mounted, setMounted] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [selectedProducts, setSelectedProducts] = useState([
    { productId: '', quantity: 1, unitPrice: 0, serialNumber: '' }
  ]);
  const [paidAmount, setPaidAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [saleDate, setSaleDate] = useState(new Date().toISOString().slice(0, 10));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle page scroll lock
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      fetchDependencies();
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const fetchDependencies = async () => {
    setLoadingData(true);
    try {
      const [custRes, prodRes] = await Promise.all([
        fetch('/api/customers'),
        fetch('/api/products'),
      ]);
      const custData = await custRes.json();
      const prodData = await prodRes.json();

      if (custData.success) setCustomers(custData.data || []);
      if (prodData.success) setProducts(prodData.data || []);
    } catch (err) {
      console.error('Failed to load customers or products:', err);
    } finally {
      setLoadingData(false);
    }
  };

  if (!isOpen || !mounted) return null;

  const handleAddRow = () => {
    setSelectedProducts([
      ...selectedProducts,
      { productId: '', quantity: 1, unitPrice: 0, serialNumber: '' }
    ]);
  };

  const handleRemoveRow = (index) => {
    if (selectedProducts.length === 1) return;
    const updated = [...selectedProducts];
    updated.splice(index, 1);
    setSelectedProducts(updated);
  };

  const handleProductChange = (index, field, value) => {
    const updated = [...selectedProducts];
    if (field === 'productId') {
      const prod = products.find((p) => p._id === value);
      updated[index].productId = value;
      updated[index].unitPrice = prod ? prod.sellingPrice : 0;
    } else if (field === 'quantity') {
      updated[index].quantity = Math.max(1, Number(value) || 1);
    } else if (field === 'unitPrice') {
      updated[index].unitPrice = Math.max(0, Number(value) || 0);
    } else {
      updated[index][field] = value;
    }
    setSelectedProducts(updated);
  };

  // Calculate totals
  const totalAmount = selectedProducts.reduce((sum, item) => {
    return sum + (item.quantity * item.unitPrice);
  }, 0);

  const paidNum = Number(paidAmount) || 0;
  const dueAmount = Math.max(0, totalAmount - paidNum);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedCustomerId) {
      setError('Please select a customer');
      return;
    }

    const validProducts = selectedProducts.filter((p) => p.productId && p.quantity > 0);
    if (validProducts.length === 0) {
      setError('Please select at least one battery product');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: selectedCustomerId,
          products: validProducts,
          paidAmount: paidNum,
          paymentMethod,
          saleDate,
        }),
      });

      const data = await res.json();

      if (data.success) {
        // Reset form
        setSelectedCustomerId('');
        setSelectedProducts([{ productId: '', quantity: 1, unitPrice: 0, serialNumber: '' }]);
        setPaidAmount('');
        setPaymentMethod('Cash');
        setSaleDate(new Date().toISOString().slice(0, 10));
        onInvoiceCreated(data.data);
        onClose();
      } else {
        setError(data.error || 'Failed to create sale memo');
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
      <div className="relative z-10 w-full max-w-md sm:max-w-xl h-full bg-white shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300">
        {/* Panel Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-brand-100 rounded-lg text-brand-700">
              <Receipt className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">New Sale & Cash Memo</h2>
              <p className="text-xs text-slate-500">Generate sale memo for Biswas Battery House</p>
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="flex items-center gap-2 p-3.5 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Customer Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center justify-between">
              <span>Select Customer <span className="text-rose-500">*</span></span>
              {loadingData && <span className="text-[11px] font-normal text-slate-400">Loading customers...</span>}
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all font-medium"
              required
            >
              <option value="">-- Choose Customer Profile --</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.phone}) - {c.customerType} {c.totalDue > 0 ? `[Due: ৳${c.totalDue}]` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Sale Date Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-brand-600" />
              Sale Date
            </label>
            <input
              type="date"
              value={saleDate}
              onChange={(e) => setSaleDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all font-medium"
            />
          </div>

          {/* Products Selector List */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">
                Batteries / Items Sold <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={handleAddRow}
                className="flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-800 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            {selectedProducts.map((item, idx) => (
              <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3 relative group">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                    Item #{idx + 1}
                  </span>
                  {selectedProducts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(idx)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Remove Row"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Battery Product Dropdown */}
                <div>
                  <select
                    value={item.productId}
                    onChange={(e) => handleProductChange(idx, 'productId', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600 transition-all"
                    required
                  >
                    <option value="">-- Select Battery Model --</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id} disabled={p.stockQuantity === 0}>
                        {p.name} [{p.category}] - Stock: {p.stockQuantity} {p.stockQuantity === 0 ? '(Out of stock)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Qty, Unit Price, Serial Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Qty</label>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleProductChange(idx, 'quantity', e.target.value)}
                      min="1"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Unit Price (৳)</label>
                    <input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) => handleProductChange(idx, 'unitPrice', e.target.value)}
                      min="0"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Serial S/N (Optional)</label>
                    <input
                      type="text"
                      value={item.serialNumber}
                      onChange={(e) => handleProductChange(idx, 'serialNumber', e.target.value)}
                      placeholder="e.g. GW-2026-X88"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Payment & Breakdown Summary */}
          <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>Total Amount:</span>
              <span className="text-base font-extrabold text-white">৳{totalAmount.toLocaleString()}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Paid Amount (৳)
                </label>
                <input
                  type="number"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  placeholder={`Default Total ৳${totalAmount}`}
                  min="0"
                  className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="Cash">Cash (নগদ)</option>
                  <option value="Bkash">bKash (বিকাশ)</option>
                  <option value="Nagad">Nagad (নগদ ওয়ালেট)</option>
                  <option value="Bank">Bank Transfer</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
              <span className="text-slate-400">Calculated Due:</span>
              <span className={`font-bold ${dueAmount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {dueAmount > 0 ? `৳${dueAmount.toLocaleString()} (Added to Customer Due)` : '৳0 (Fully Paid)'}
              </span>
            </div>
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
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-xl shadow-md shadow-brand-600/30 transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Memo...</span>
              </>
            ) : (
              <span>Create Cash Memo</span>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
