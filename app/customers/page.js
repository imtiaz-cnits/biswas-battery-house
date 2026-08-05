'use client';

import { useState, useEffect, useCallback } from 'react';
import CustomerTable from '@/components/customers/CustomerTable';
import AddCustomerModal from '@/components/customers/AddCustomerModal';
import EditCustomerModal from '@/components/customers/EditCustomerModal';
import { 
  Users, 
  UserPlus, 
  Building2, 
  Car, 
  BadgeIndianRupee, 
  RefreshCw 
} from 'lucide-react';

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      let url = '/api/customers';
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedType && selectedType !== 'All') params.append('type', selectedType);

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        setCustomers(data.data);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedType]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Metrics Calculation
  const totalCustomers = customers.length;
  const garageOwnersCount = customers.filter((c) => c.customerType === 'Garage Owner').length;
  const driversCount = customers.filter((c) => c.customerType === 'Driver').length;
  const totalDuesAmount = customers.reduce((acc, c) => acc + (c.totalDue || 0), 0);

  return (
    <div className="space-y-6">
      {/* Page Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white rounded-2xl shadow-lg border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase bg-blue-600 text-white rounded-full">
              বিশ্বাস ব্যাটারী হাউস
            </span>
            <span className="text-xs text-blue-300 font-medium">• Customer Dues Management</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Customer Management
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Track garage owners, vehicle drivers, retail accounts, and outstanding due balances.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCustomers}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors"
            title="Refresh Customers"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-400' : ''}`} />
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all hover:scale-[1.02]"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Customers */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Customers</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalCustomers}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Registered accounts</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Garage Owners */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Garage Owners</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{garageOwnersCount}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">B2B Workshop accounts</p>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl border border-purple-100">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        {/* Vehicle Drivers */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Vehicle Drivers</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{driversCount}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Easy bike & Mishuk drivers</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <Car className="w-6 h-6" />
          </div>
        </div>

        {/* Total Outstanding Dues */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Customer Dues</p>
            <h3 className={`text-2xl font-extrabold mt-1 ${totalDuesAmount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              ৳{totalDuesAmount.toLocaleString()}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Receivable due balances</p>
          </div>
          <div className={`p-3 rounded-xl border ${totalDuesAmount > 0 ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>
            <BadgeIndianRupee className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Customer Data Table */}
      <CustomerTable
        customers={customers}
        loading={loading}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        onEdit={(cust) => setEditingCustomer(cust)}
        onDeleteSuccess={fetchCustomers}
      />

      {/* Add Customer Modal */}
      <AddCustomerModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCustomerAdded={fetchCustomers}
      />

      {/* Edit Customer Modal */}
      <EditCustomerModal
        isOpen={!!editingCustomer}
        customer={editingCustomer}
        onClose={() => setEditingCustomer(null)}
        onCustomerUpdated={fetchCustomers}
      />
    </div>
  );
}
