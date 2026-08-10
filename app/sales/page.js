'use client';

import { useState, useEffect } from 'react';
import { 
  Receipt, 
  Plus, 
  RefreshCw, 
  BadgeBangladeshiTaka, 
  ShoppingBag, 
  CheckCircle2, 
  Clock, 
  TrendingUp 
} from 'lucide-react';
import SalesTable from '@/components/sales/SalesTable';
import CreateInvoiceModal from '@/components/sales/CreateInvoiceModal';
import EditInvoiceModal from '@/components/sales/EditInvoiceModal';
import RecordPaymentModal from '@/components/sales/RecordPaymentModal';
import InvoicePrintModal from '@/components/sales/InvoicePrintModal';

export default function SalesPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [payingInvoice, setPayingInvoice] = useState(null);
  const [printInvoice, setPrintInvoice] = useState(null);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/invoices');
      const data = await res.json();
      if (data.success) {
        setInvoices(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInvoiceCreated = (newInv) => {
    fetchInvoices();
    setPrintInvoice(newInv);
  };

  const handleInvoiceUpdated = (updatedInv) => {
    fetchInvoices();
  };

  const handlePaymentRecorded = (updatedInv) => {
    fetchInvoices();
  };

  const handleDeleteInvoice = async (id) => {
    if (!confirm('Are you sure you want to cancel and delete this sale invoice? Product stock will be restored.')) {
      return;
    }

    try {
      const res = await fetch(`/api/invoices/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchInvoices();
      } else {
        alert(data.error || 'Failed to delete invoice');
      }
    } catch (err) {
      alert('Server error, failed to delete');
    }
  };

  // Calculate Key KPI Stats
  const totalSalesRevenue = invoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const totalPaidRevenue = invoices.reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
  const totalDueAmount = invoices.reduce((sum, inv) => sum + (inv.dueAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Page Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-gradient-to-r from-teal-950 via-slate-900 to-emerald-950 text-white rounded-2xl shadow-xl border border-teal-800/40">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase bg-brand-600 text-white rounded-full">
              বিশ্বাস ব্যাটারী হাউস
            </span>
            <span className="text-xs text-brand-300 font-medium">• Sales & Cash Memos</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Sales & Invoice Memos (চালান ও মেমো)
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Create customer cash memos, record battery serial numbers, manage payments and print receipts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchInvoices}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors"
            title="Refresh Sales"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-400' : ''}`} />
          </button>

          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-semibold text-sm rounded-xl shadow-lg shadow-brand-600/30 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            <span>New Sale Memo</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Sales Value</p>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">
              ৳{totalSalesRevenue.toLocaleString()}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">{invoices.length} Total Sales Memos</p>
          </div>
          <div className="p-3 bg-brand-50 text-brand-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Collected Revenue</p>
            <h3 className="text-xl font-extrabold text-emerald-600 mt-1">
              ৳{totalPaidRevenue.toLocaleString()}
            </h3>
            <p className="text-[11px] text-emerald-600/80 mt-0.5">Cash / bKash Received</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Outstanding Due</p>
            <h3 className="text-xl font-extrabold text-rose-600 mt-1">
              ৳{totalDueAmount.toLocaleString()}
            </h3>
            <p className="text-[11px] text-rose-500 mt-0.5">Receivable from Customers</p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Sales Count</p>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">
              {invoices.length} Memos
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Processed Invoices</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Sales Data Table */}
      <SalesTable
        invoices={invoices}
        loading={loading}
        onRefresh={fetchInvoices}
        onPrint={(inv) => setPrintInvoice(inv)}
        onDelete={handleDeleteInvoice}
        onEdit={(inv) => setEditingInvoice(inv)}
        onPay={(inv) => setPayingInvoice(inv)}
      />

      {/* New Sale Memo Drawer Panel */}
      <CreateInvoiceModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onInvoiceCreated={handleInvoiceCreated}
      />

      {/* Edit Invoice Drawer Panel */}
      <EditInvoiceModal
        isOpen={!!editingInvoice}
        onClose={() => setEditingInvoice(null)}
        onInvoiceUpdated={handleInvoiceUpdated}
        invoice={editingInvoice}
      />

      {/* Record Payment Modal */}
      <RecordPaymentModal
        isOpen={!!payingInvoice}
        onClose={() => setPayingInvoice(null)}
        onPaymentRecorded={handlePaymentRecorded}
        invoice={payingInvoice}
      />

      {/* Cash Memo Printable Dialog */}
      <InvoicePrintModal
        isOpen={!!printInvoice}
        onClose={() => setPrintInvoice(null)}
        invoice={printInvoice}
      />
    </div>
  );
}
