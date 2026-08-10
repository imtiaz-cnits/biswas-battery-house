'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, CheckCircle2 } from 'lucide-react';

export default function InvoicePrintModal({ isOpen, onClose, invoice }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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

  if (!isOpen || !invoice || !mounted) return null;

  const dateStr = new Date(invoice.saleDate || invoice.createdAt || Date.now()).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      {/* Click outside overlay */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200 my-8">
        {/* Controls Header (Hidden on Print) */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-brand-400" />
            <span className="text-sm font-bold">Print Cash Memo - {invoice.invoiceNumber}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Memo</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Memo Area */}
        <div className="p-8 bg-white text-slate-900 printable-memo">
          {/* Shop Header Banner */}
          <div className="text-center pb-5 border-b-2 border-slate-900 space-y-1">
            <div className="flex items-center justify-center gap-2">
              <img src="/bbh_icon.svg" alt="BBH Logo" className="h-8 w-auto" />
              <h1 className="text-2xl font-black tracking-tight text-slate-900">
                বিশ্বাস ব্যাটারী হাউস
              </h1>
            </div>
            <p className="text-xs font-semibold text-slate-700">
              ইজি বাইক, মিশুক ও আইপিএস ব্যাটারীর বিশ্বস্ত বিক্রয় ও সার্ভিস সেন্টার
            </p>
            <p className="text-[11px] text-slate-600">
              প্রোঃ আলহাজ্ব মো: বিশ্বাস হোসেন • মোবাইল: ০১৭১১-২২৩৩ND / ০১৮৯OS-XXXXXX
            </p>
          </div>

          {/* Invoice & Customer Info Grid */}
          <div className="grid grid-cols-2 gap-4 py-4 border-b border-slate-200 text-xs">
            <div className="space-y-1">
              <p className="font-bold text-slate-900">কাস্টমারের তথ্য (Customer Info):</p>
              <p className="font-bold text-base text-slate-900">{invoice.customer?.name || 'Walk-in Customer'}</p>
              <p className="text-slate-600">ফোন: <span className="font-mono font-semibold">{invoice.customer?.phone || 'N/A'}</span></p>
              <p className="text-slate-600">ঠিকানা: {invoice.customer?.address || 'Jessore'}</p>
              <p className="text-slate-600">ধরণ: <span className="font-semibold">{invoice.customer?.customerType || 'Driver'}</span></p>
            </div>

            <div className="space-y-1 text-right">
              <p className="font-bold text-slate-900">মেমো বিবরণ (Memo Info):</p>
              <p className="font-mono font-extrabold text-sm text-brand-700">{invoice.invoiceNumber}</p>
              <p className="text-slate-600">তারিখ: <span className="font-semibold">{dateStr}</span></p>
              <p className="text-slate-600">পেমেন্ট মেথড: <span className="font-bold">{invoice.paymentMethod}</span></p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="py-4">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b-2 border-slate-900 bg-slate-100/80 text-[11px] font-bold text-slate-800 uppercase">
                  <th className="py-2 px-3 text-center w-12">#</th>
                  <th className="py-2 px-3">ব্যাটারী ও বিবরণ (Item Details)</th>
                  <th className="py-2 px-3 text-center">পরিমাণ</th>
                  <th className="py-2 px-3 text-right">দর (৳)</th>
                  <th className="py-2 px-3 text-right">মোট (৳)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {invoice.products?.map((item, idx) => {
                  const lineTotal = (item.quantity || 1) * (item.unitPrice || 0);
                  return (
                    <tr key={idx}>
                      <td className="py-2.5 px-3 text-center font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900">{item.product?.name || 'Battery Item'}</div>
                        {item.serialNumber && (
                          <div className="font-mono text-[10px] text-slate-600 font-semibold mt-0.5">
                            সিরিয়াল নং (S/N): <span className="text-brand-700">{item.serialNumber}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold">{item.quantity}</td>
                      <td className="py-2.5 px-3 text-right font-medium">৳{item.unitPrice?.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-slate-900">৳{lineTotal.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals & Signature */}
          <div className="pt-2 border-t border-slate-200 flex items-start justify-between text-xs">
            <div className="w-1/2 space-y-2 text-[11px] text-slate-600 pr-4">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <p className="font-bold text-slate-900">শর্তাবলী ও ওয়ারেন্টি নীতি:</p>
                <p>১. ক্যাশ মেমো ছাড়া কোনো প্রকার ওয়ারেন্টি বা দাবী গ্রহণযোগ্য হইবে না।</p>
                <p>২. ব্যাটারীর ফিজিক্যাল ড্যামেজ বা পোড়া দাগে ওয়ারেন্টি প্রযোজ্য নয়।</p>
              </div>
            </div>

            <div className="w-1/2 space-y-1.5 text-right font-semibold">
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-600">সর্বমোট (Subtotal):</span>
                <span className="font-extrabold text-slate-900">৳{invoice.totalAmount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-600">পরিশোধ (Paid):</span>
                <span className="font-bold text-emerald-700">৳{invoice.paidAmount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 text-sm">
                <span className="text-slate-800 font-bold">অবশিষ্ট বাকি (Due):</span>
                <span className={`font-black ${invoice.dueAmount > 0 ? 'text-rose-700' : 'text-slate-900'}`}>
                  ৳{invoice.dueAmount?.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Payment History */}
          {invoice.payments && invoice.payments.length > 0 && (
            <div className="mt-4 p-3 border border-slate-200 rounded-lg text-[11px]">
              <p className="font-bold text-slate-900 mb-2">পেমেন্ট হিস্ট্রি (Payment History):</p>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase">
                    <th className="py-1">তারিখ</th>
                    <th className="py-1">পরিমাণ</th>
                    <th className="py-1">মেথড</th>
                    <th className="py-1">নোট</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoice.payments.map((p, idx) => (
                    <tr key={idx}>
                      <td className="py-1 text-slate-600">
                        {new Date(p.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="py-1 font-bold text-emerald-700">৳{p.amount?.toLocaleString()}</td>
                      <td className="py-1 font-semibold">{p.method}</td>
                      <td className="py-1 text-slate-500">{p.note || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Signature Footer */}
          <div className="mt-12 pt-6 flex items-center justify-between text-xs font-bold text-slate-700">
            <div className="text-center pt-2 border-t border-slate-400 w-36">
              ক্রেতার স্বাক্ষর
            </div>
            <div className="text-center pt-2 border-t border-slate-400 w-44">
              বিক্রেতার স্বাক্ষর (বিশ্বাস ব্যাটারী হাউস)
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
