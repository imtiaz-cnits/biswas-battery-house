'use client';

import { useState, useEffect, useCallback } from 'react';
import ProductTable from '@/components/inventory/ProductTable';
import AddProductModal from '@/components/inventory/AddProductModal';
import EditProductModal from '@/components/inventory/EditProductModal';
import { 
  Package, 
  Plus, 
  AlertTriangle, 
  BadgeIndianRupee, 
  Boxes, 
  RefreshCw 
} from 'lucide-react';

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      let url = '/api/products';
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        setProducts(data.data);
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Metrics Calculation
  const totalProducts = products.length;
  const totalStockUnits = products.reduce((acc, item) => acc + (item.stockQuantity || 0), 0);
  const totalStockValue = products.reduce((acc, item) => acc + (item.stockQuantity * item.buyingPrice || 0), 0);
  const lowStockCount = products.filter((item) => item.stockQuantity <= 5).length;

  return (
    <div className="space-y-6">
      {/* Page Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-gradient-to-r from-emerald-900 via-brand-800 to-slate-950 text-white rounded-2xl shadow-xl border border-emerald-800/40">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase bg-brand-600 text-white rounded-full">
              বিশ্বাস ব্যাটারী হাউস
            </span>
            <span className="text-xs text-brand-accent font-medium">• Product Stock ERP</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Inventory Management
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Real-time battery stock monitoring, pricing, warranty setup, and procurement.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchProducts}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors"
            title="Refresh Inventory"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-accent' : ''}`} />
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-semibold text-sm rounded-xl shadow-lg shadow-brand-600/30 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add New Battery</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Products */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Battery Items</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalProducts}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Categorized products</p>
          </div>
          <div className="p-3 bg-brand-50 text-brand-600 rounded-xl border border-brand-100">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* Total Stock Units */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Stock Units</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalStockUnits}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Batteries in warehouse</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
            <Boxes className="w-6 h-6" />
          </div>
        </div>

        {/* Total Inventory Value */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Stock Capital Value</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">৳{totalStockValue.toLocaleString()}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Based on buying price</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <BadgeIndianRupee className="w-6 h-6" />
          </div>
        </div>

        {/* Low Stock Warning */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Low / Out of Stock</p>
            <h3 className={`text-2xl font-extrabold mt-1 ${lowStockCount > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
              {lowStockCount}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Items needing restock</p>
          </div>
          <div className={`p-3 rounded-xl border ${lowStockCount > 0 ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Data Table */}
      <ProductTable
        products={products}
        loading={loading}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        onEdit={(prod) => setEditingProduct(prod)}
        onDeleteSuccess={fetchProducts}
      />

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onProductAdded={fetchProducts}
      />

      {/* Edit Product Modal */}
      <EditProductModal
        isOpen={!!editingProduct}
        product={editingProduct}
        onClose={() => setEditingProduct(null)}
        onProductUpdated={fetchProducts}
      />
    </div>
  );
}
