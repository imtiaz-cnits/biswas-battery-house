'use client';

import { useState } from 'react';
import { 
  Edit2, 
  Trash2, 
  Search, 
  Filter, 
  Phone, 
  MapPin, 
  UserCheck, 
  AlertTriangle,
  ArrowUpDown,
  User,
  Building2,
  Car
} from 'lucide-react';

const typeBadges = {
  'Garage Owner': { color: 'bg-purple-50 text-purple-700 border-purple-200', icon: Building2, label: 'Garage Owner (গ্যারেজ মালিক)' },
  'Driver': { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: Car, label: 'Driver (ড্রাইভার)' },
  'Retail': { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: User, label: 'Retail (খুচরা ক্রেতা)' },
};

export default function CustomerTable({ 
  customers, 
  loading, 
  searchQuery, 
  setSearchQuery, 
  selectedType, 
  setSelectedType,
  onEdit,
  onDeleteSuccess
}) {
  const [deletingId, setDeletingId] = useState(null);
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer record?')) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        onDeleteSuccess();
      } else {
        alert(data.error || 'Failed to delete customer');
      }
    } catch (err) {
      alert('Error deleting customer');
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

  const sortedCustomers = [...customers].sort((a, b) => {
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
            placeholder="Search by customer name, phone or address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Type Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
          {['All', 'Garage Owner', 'Driver', 'Retail'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                selectedType === type
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {type}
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
                  <span>Customer Name</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4">Contact Phone</th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors"
                onClick={() => handleSort('customerType')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Customer Type</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4">Address</th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors text-right"
                onClick={() => handleSort('totalDue')}
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Outstanding Due (৳)</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 text-xs text-slate-700">
            {loading ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-slate-400 font-medium">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <span>Loading customer database...</span>
                  </div>
                </td>
              </tr>
            ) : sortedCustomers.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <UserCheck className="w-8 h-8 text-slate-300" />
                    <p className="font-semibold text-slate-700">No customers found</p>
                    <p className="text-xs text-slate-400">
                      Click "Add Customer" or "Load Sample Data" to insert customer profiles.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              sortedCustomers.map((cust) => {
                const badgeInfo = typeBadges[cust.customerType] || typeBadges['Driver'];
                const TypeIcon = badgeInfo.icon;
                const hasDue = cust.totalDue > 0;

                return (
                  <tr 
                    key={cust._id} 
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    {/* Name */}
                    <td className="py-3.5 px-4 font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {cust.name}
                    </td>

                    {/* Phone */}
                    <td className="py-3.5 px-4 whitespace-nowrap font-medium text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{cust.phone}</span>
                      </div>
                    </td>

                    {/* Customer Type Badge */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${badgeInfo.color}`}
                      >
                        <TypeIcon className="w-3 h-3" />
                        {cust.customerType}
                      </span>
                    </td>

                    {/* Address */}
                    <td className="py-3.5 px-4 text-slate-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-xs">{cust.address || 'N/A'}</span>
                      </div>
                    </td>

                    {/* Total Due */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {hasDue ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertTriangle className="w-3 h-3" />
                          ৳{cust.totalDue.toLocaleString()} Due
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          ৳0 (Paid)
                        </span>
                      )}
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEdit(cust)}
                          className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          title="Edit Customer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(cust._id)}
                          disabled={deletingId === cust._id}
                          className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors disabled:opacity-50"
                          title="Delete Customer"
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

      {/* Table Footer */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong>{sortedCustomers.length}</strong> registered customers
        </span>
        <span className="font-semibold text-blue-700">
          Biswas Battery House Customer Directory
        </span>
      </div>
    </div>
  );
}
