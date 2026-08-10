'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Search,
  BadgeIndianRupee,
  Package,
  StickyNote,
  Edit3,
  Check,
  X,
  Filter,
  Printer,
  AlertTriangle,
  Plus,
  ArrowRight,
} from 'lucide-react';

import Link from 'next/link';

const categories = ['All', 'Easy Bike', 'Mishuk', 'IPS'];

export default function PriceBookPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [notes, setNotes] = useState({});
  const [editingNote, setEditingNote] = useState(null);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('bbh_pricebook_notes');
    if (saved) {
      try { setNotes(JSON.parse(saved)); } catch {}
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const saveNote = (productId) => {
    const updated = { ...notes, [productId]: noteText };
    setNotes(updated);
    localStorage.setItem('bbh_pricebook_notes', JSON.stringify(updated));
    setEditingNote(null);
    setNoteText('');
  };

  const deleteNote = (productId) => {
    const updated = { ...notes };
    delete updated[productId];
    setNotes(updated);
    localStorage.setItem('bbh_pricebook_notes', JSON.stringify(updated));
  };

  const filtered = products.filter((p) => {
    const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.brand || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const grouped = categories.slice(1).reduce((acc, cat) => {
    const items = filtered.filter((p) => p.category === cat);
    if (items.length > 0) acc[cat] = items;
    return acc;
  }, {});

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-brand-100 text-brand-700 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Price Book (মূল্য তালিকা)</h1>
            <p className="text-xs text-slate-500 mt-0.5">Quick reference for battery selling rates & product info</p>
          </div>
        </div>
        <Link
          href="/inventory"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-xl transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </Link>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
        >
          <Printer className="w-4 h-4" />
          Print
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 print:hidden">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search battery name or brand..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-colors"
          />
        </div>
        <div className="flex gap-1.5 bg-white border border-slate-200 rounded-xl p-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                selectedCategory === cat
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto" />
            <p className="text-sm text-slate-500 mt-3 font-medium">Loading price book...</p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600">No products found</p>
          <p className="text-xs text-slate-400 mt-1 mb-4">Add products from the Inventory page first</p>
          <Link
            href="/inventory"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4" />
            Go to Inventory
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden print:shadow-none print:border-slate-300">
              {/* Category Header */}
              <div className="px-5 py-3 bg-gradient-to-r from-brand-600 to-brand-700 text-white print:bg-brand-600">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BadgeIndianRupee className="w-4 h-4" />
                    <h2 className="text-sm font-extrabold uppercase tracking-wider">{category}</h2>
                  </div>
                  <span className="text-xs font-bold bg-white/20 px-2.5 py-0.5 rounded-full">
                    {items.length} {items.length === 1 ? 'item' : 'items'}
                  </span>
                </div>
              </div>

              {/* Product Cards */}
              <div className="divide-y divide-slate-100">
                {items.map((product) => (
                  <div key={product._id} className="px-5 py-4 hover:bg-slate-50/50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-1.5 py-0.5 text-[10px] font-extrabold uppercase bg-slate-100 text-slate-600 rounded">
                            {product.brand || 'N/A'}
                          </span>
                          {product.stockQuantity <= 5 && (
                            <span className="px-1.5 py-0.5 text-[10px] font-extrabold uppercase bg-amber-100 text-amber-700 rounded flex items-center gap-0.5">
                              <AlertTriangle className="w-2.5 h-2.5" /> Low
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 truncate">{product.name}</h3>
                        <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                          <span>Stock: <strong className="text-slate-700">{product.stockQuantity} pcs</strong></span>
                          <span>Warranty: <strong className="text-slate-700">{product.warrantyMonths} mo</strong></span>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Selling Rate</p>
                          <p className="text-lg font-black text-brand-600">৳{product.sellingPrice?.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>

                    {/* Notes Section */}
                    <div className="mt-3 pt-3 border-t border-dashed border-slate-200 print:hidden">
                      {editingNote === product._id ? (
                        <div className="flex items-center gap-2">
                          <StickyNote className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <input
                            type="text"
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            placeholder="Add a note for this product..."
                            className="flex-1 px-3 py-1.5 text-xs font-medium bg-amber-50 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveNote(product._id);
                              if (e.key === 'Escape') { setEditingNote(null); setNoteText(''); }
                            }}
                          />
                          <button onClick={() => saveNote(product._id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => { setEditingNote(null); setNoteText(''); }} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          {notes[product._id] ? (
                            <>
                              <StickyNote className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 flex-1">
                                {notes[product._id]}
                              </span>
                              <button
                                onClick={() => { setEditingNote(product._id); setNoteText(notes[product._id]); }}
                                className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => deleteNote(product._id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => { setEditingNote(product._id); setNoteText(''); }}
                              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-600 transition-colors"
                            >
                              <StickyNote className="w-3 h-3" />
                              <span>Add note...</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
