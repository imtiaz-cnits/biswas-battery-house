'use client';

import { useState } from 'react';
import { 
  Edit2, 
  Trash2, 
  Search, 
  Filter, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowUpDown,
  Zap,
  Tag
} from 'lucide-react';

const categoryBadges = {
  'Easy Bike': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Mishuk': 'bg-blue-50 text-blue-700 border-blue-200',
  'IPS': 'bg-purple-50 text-purple-700 border-purple-200',
};

export default function ProductTable({ 
  products, 
  loading, 
  searchQuery, 
  setSearchQuery, 
  selectedCategory, 
  setSelectedCategory,
  onEdit,
  onDeleteSuccess
}) {
  const [deletingId, setDeletingId] = useState(null);
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product from inventory?')) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        onDeleteSuccess();
      } else {
        alert(data.error || 'Failed to delete product');
      }
    } catch (err) {
      alert('Error deleting product');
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

  const sortedProducts = [...products].sort((a, b) => {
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
            placeholder="Search battery name or brand (e.g. Great Wall Power)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
          {['All', 'Easy Bike', 'Mishuk', 'IPS'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/20'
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
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Product & Battery Name</span>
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
                className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors text-right"
                onClick={() => handleSort('buyingPrice')}
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Buying (৳)</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors text-right"
                onClick={() => handleSort('sellingPrice')}
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Selling (৳)</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors text-center"
                onClick={() => handleSort('stockQuantity')}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span>Stock Qty</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4 text-center">Warranty</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 text-xs text-slate-700">
            {loading ? (
              <tr>
                <td colSpan="7" className="py-12 text-center text-slate-400 font-medium">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
                    <span>Loading battery inventory...</span>
                  </div>
                </td>
              </tr>
            ) : sortedProducts.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Zap className="w-8 h-8 text-slate-300" />
                    <p className="font-semibold text-slate-700">No battery products found</p>
                    <p className="text-xs text-slate-400">
                      Try resetting filters or click "Add New Product" or "Load Sample Data".
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              sortedProducts.map((product) => {
                const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= 5;
                const isOutOfStock = product.stockQuantity === 0;
                const profitMargin = product.sellingPrice - product.buyingPrice;
                const brandName = product.brand || 'Great Wall Power';

                return (
                  <tr 
                    key={product._id} 
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-semibold text-slate-900 group-hover:text-brand-700 transition-colors">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-bold text-slate-900">{product.name}</span>
                        <span className="inline-flex items-center gap-1 w-fit px-2 py-0.5 rounded text-[10px] font-extrabold bg-slate-100 text-slate-700 border border-slate-200">
                          Brand: {brandName}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                          categoryBadges[product.category] || 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        <Tag className="w-3 h-3" />
                        {product.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right font-medium text-slate-600">
                      ৳{product.buyingPrice.toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                      ৳{product.sellingPrice.toLocaleString()}
                      <span className="block text-[10px] font-normal text-emerald-600">
                        +৳{profitMargin.toLocaleString()} margin
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {isOutOfStock ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertTriangle className="w-3 h-3" />
                          Out of Stock (0)
                        </span>
                      ) : isLowStock ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <AlertTriangle className="w-3 h-3" />
                          Low Stock ({product.stockQuantity})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-brand-accent" />
                          In Stock ({product.stockQuantity})
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        <ShieldCheck className="w-3 h-3 text-brand-600" />
                        {product.warrantyMonths} Months
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEdit(product)}
                          className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          title="Edit Battery"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product._id)}
                          disabled={deletingId === product._id}
                          className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors disabled:opacity-50"
                          title="Delete Battery"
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

      <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong>{sortedProducts.length}</strong> items in inventory
        </span>
        <span className="font-semibold text-brand-700">
          Biswas Battery House Inventory Manager
        </span>
      </div>
    </div>
  );
}
