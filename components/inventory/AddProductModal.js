'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, PlusCircle, AlertCircle, Loader2 } from 'lucide-react';

const popularBrands = [
  'Great Wall Power',
  'HAMKO',
  'VOLVO',
  'LUCAS',
  'EASTERN',
  'RANGS',
  'NAVANA',
  'RIMSO',
];

export default function AddProductModal({ isOpen, onClose, onProductAdded }) {
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    brand: 'Great Wall Power',
    category: 'Easy Bike',
    buyingPrice: '',
    sellingPrice: '',
    stockQuantity: '',
    warrantyMonths: '6',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle client-side portal mounting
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

    if (!formData.name || !formData.brand || !formData.buyingPrice || !formData.sellingPrice || !formData.stockQuantity) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success) {
        setFormData({
          name: '',
          brand: 'Great Wall Power',
          category: 'Easy Bike',
          buyingPrice: '',
          sellingPrice: '',
          stockQuantity: '',
          warrantyMonths: '6',
        });
        onProductAdded();
        onClose();
      } else {
        setError(data.error || 'Failed to add product');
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
            <div className="p-2 bg-brand-100 rounded-lg text-brand-700">
              <PlusCircle className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Add New Battery Product</h2>
              <p className="text-xs text-slate-500">Insert item into Biswas Battery House inventory</p>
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

          {/* Product Name */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Product / Battery Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Great Wall Power Easy Bike Extra 12V 120Ah"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all"
              required
            />
          </div>

          {/* Battery Brand */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Battery Brand <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              list="brand-suggestions-portal"
              placeholder="e.g. Great Wall Power"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all"
              required
            />
            <datalist id="brand-suggestions-portal">
              {popularBrands.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all"
            >
              <option value="Easy Bike">Easy Bike (ইজি বাইক)</option>
              <option value="Mishuk">Mishuk (মিশুক)</option>
              <option value="IPS">IPS (আইপিএস)</option>
            </select>
          </div>

          {/* Buying Price */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Buying Price (৳) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              name="buyingPrice"
              value={formData.buyingPrice}
              onChange={handleChange}
              placeholder="12500"
              min="0"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all"
              required
            />
          </div>

          {/* Selling Price */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Selling Price (৳) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              name="sellingPrice"
              value={formData.sellingPrice}
              onChange={handleChange}
              placeholder="14200"
              min="0"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all"
              required
            />
          </div>

          {/* Stock Quantity */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Stock Quantity (Units) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              name="stockQuantity"
              value={formData.stockQuantity}
              onChange={handleChange}
              placeholder="20"
              min="0"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all"
              required
            />
          </div>

          {/* Warranty Months */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Warranty (Months)
            </label>
            <input
              type="number"
              name="warrantyMonths"
              value={formData.warrantyMonths}
              onChange={handleChange}
              placeholder="6"
              min="0"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all"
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
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-xl shadow-md shadow-brand-600/30 transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Add Product</span>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
