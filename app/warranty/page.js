'use client';

import { useState } from 'react';
import { 
  ShieldCheck, 
  Search, 
  RefreshCw, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  Tag 
} from 'lucide-react';

export default function WarrantyPage() {
  const [loading, setLoading] = useState(false);
  const [serialQuery, setSerialQuery] = useState('');

  return (
    <div className="space-y-6">
      {/* Page Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-purple-950 text-white rounded-2xl shadow-lg border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase bg-purple-600 text-white rounded-full">
              বিশ্বাস ব্যাটারী হাউস
            </span>
            <span className="text-xs text-purple-300 font-medium">• Warranty Management</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Warranty Tracker
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Verify battery serial numbers, warranty claim eligibility, and expiration dates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setLoading(true)}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors"
            title="Refresh Warranty Tracker"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-purple-400' : ''}`} />
          </button>

          <button className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-semibold text-sm rounded-xl shadow-lg shadow-purple-600/30 transition-all hover:scale-[1.02]">
            <ShieldCheck className="w-4 h-4" />
            <span>Check Warranty</span>
          </button>
        </div>
      </div>

      {/* Main Module Content */}
      <div className="p-8 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
        <ShieldCheck className="w-12 h-12 text-purple-500 mx-auto mb-3 opacity-80" />
        <h3 className="text-base font-bold text-slate-900">Warranty Tracker Active</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
          Search serial number or memo ID to claim battery warranty replace/repair.
        </p>
      </div>
    </div>
  );
}
