import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  RotateCcw, 
  Eye, 
  Edit3, 
  Trash2, 
  CornerUpLeft, 
  FileSpreadsheet, 
  Search, 
  Loader2 
} from 'lucide-react';
import toast from 'react-hot-toast';

// API Service Import
import { getPurchases, deletePurchase } from '../../api/Axios';

const PurchaseList = () => {
  const navigate = useNavigate();
  
  // State Management
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  // Date & Time Formatter Function
  const formatDateTime = (rawObj) => {
    // Priority: created_at has exact time, then purchase_date, then updated_at / date
    const dateString = rawObj?.created_at || rawObj?.purchase_date || rawObj?.updated_at || rawObj?.date;
    
    if (!dateString || dateString === 'N/A') return 'N/A';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return String(dateString); // Fallback if format is non-standard
      
      const pad = (num) => String(num).padStart(2, '0');
      
      const year = date.getFullYear();
      const month = pad(date.getMonth() + 1);
      const day = pad(date.getDate());
      const hours = pad(date.getHours());
      const minutes = pad(date.getMinutes());
      const seconds = pad(date.getSeconds());

      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } catch (e) {
      return String(dateString);
    }
  };

  // Fetch Purchases from Backend API
  const fetchPurchasesList = async () => {
    try {
      setLoading(true);
      const response = await getPurchases(searchTerm, statusFilter, dateFilter);
      
      const data = response.data?.data || response.data || [];
      setPurchases(data);
    } catch (error) {
      console.error("Error fetching purchases list:", error);
      toast.error("Failed to load purchases directory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPurchasesList();
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm, statusFilter, dateFilter]);

  // Delete Action Handler
  const handleDelete = async (id, purchaseNo) => {
    if (window.confirm(`Are you sure you want to delete purchase record "${purchaseNo}"?`)) {
      try {
        setDeletingId(id);
        const res = await deletePurchase(id);
        toast.success(res.data?.message || "Purchase entry deleted successfully!");
        setPurchases(prev => prev.filter(p => p.id !== id));
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to delete purchase record!");
      } finally {
        setDeletingId(null);
      }
    }
  };

  // KPI Calculations
  const totalAmountSpent = purchases.reduce((acc, curr) => acc + (parseFloat(curr.grand_total) || 0), 0);
  const totalDueAmount = purchases.reduce((acc, curr) => acc + (parseFloat(curr.due_amount) || 0), 0);

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'paid': 
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'partial': 
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'due': 
      case 'unpaid': 
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default: 
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50 min-h-screen text-gray-800">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-5 rounded-2xl shadow-sm border border-gray-200 mb-6 gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-blue-600" /> Purchase Directory
          </h1>
          <p className="text-gray-500 text-xs mt-0.5">
            Manage purchase records, vendor billing dues, and invoice histories.
          </p>
        </div>
        
        <button 
          onClick={() => navigate('/purchase/new')}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Purchase
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Total Purchases</p>
            <h3 className="text-xl font-bold text-gray-900 mt-0.5">{purchases.length}</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Total Amount</p>
            <h3 className="text-xl font-bold text-gray-900 mt-0.5">
              ₹{totalAmountSpent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Due Amount</p>
            <h3 className="text-xl font-bold text-rose-600 mt-0.5">
              ₹{totalDueAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6 border border-gray-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        
        {/* Search Input */}
        <div className="md:col-span-5 relative">
          <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Search Purchase</label>
          <input
            type="text"
            placeholder="Search Purchase No, Supplier, Warehouse..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-800 focus:outline-none focus:border-blue-600"
          />
        </div>

        {/* Payment Status Filter */}
        <div className="md:col-span-3">
          <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Payment Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs text-gray-800 focus:outline-none focus:border-blue-600 cursor-pointer"
          >
            <option value="All">All Payment Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Due">Due</option>
          </select>
        </div>

        {/* Date Filter */}
        <div className="md:col-span-3">
          <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Filter Date</label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs text-gray-800 focus:outline-none focus:border-blue-600"
          />
        </div>

        {/* Reset Filter Button */}
        <div className="md:col-span-1 flex items-end h-full">
          {(searchTerm || statusFilter !== 'All' || dateFilter) && (
            <button
              onClick={() => { setSearchTerm(''); setStatusFilter('All'); setDateFilter(''); }}
              className="w-full py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-bold border border-gray-300 transition-all flex items-center justify-center gap-1 cursor-pointer"
              title="Reset Filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden w-full">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse min-w-[800px]">
            <thead className="bg-gray-100 text-gray-600 uppercase text-[11px] font-bold border-b border-gray-200">
              <tr>
                <th className="p-3">Purchase No</th>
                <th className="p-3 whitespace-nowrap">Date & Time</th>
                <th className="p-3">Supplier</th>
                <th className="p-3">Warehouse</th>
                <th className="p-3 text-right">Total (₹)</th>
                <th className="p-3 text-right">Paid (₹)</th>
                <th className="p-3 text-right">Due (₹)</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="9" className="p-10 text-center text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
                    <p className="font-semibold text-xs">Loading purchase records...</p>
                  </td>
                </tr>
              ) : purchases.length > 0 ? (
                purchases.map((row) => {
                  const paymentStatus = row.payment_status || row.status || 'Due';
                  const pNo = row.purchase_no || `PUR-${row.id}`;

                  return (
                    <tr key={row.id} className="hover:bg-blue-50/30 transition-colors">
                      
                      {/* Purchase No */}
                      <td className="p-3 font-bold text-gray-900 whitespace-nowrap">
                        {pNo}
                      </td>

                      {/* Date & Time Column */}
                      <td className="p-3 font-mono font-medium text-gray-600 whitespace-nowrap">
                        {formatDateTime(row)}
                      </td>

                      {/* Supplier */}
                      <td className="p-3 font-medium text-gray-800" title={row.supplier?.supplier_name || row.supplier?.name}>
                        {row.supplier?.supplier_name || row.supplier?.company_name || row.supplier?.name || '-'}
                      </td>

                      {/* Warehouse */}
                      <td className="p-3 text-gray-600" title={row.warehouse?.warehouse_name || row.warehouse?.name}>
                        {row.warehouse?.warehouse_name || row.warehouse?.name || '-'}
                      </td>

                      {/* Total */}
                      <td className="p-3 text-right font-bold text-gray-900 whitespace-nowrap">
                        ₹{parseFloat(row.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>

                      {/* Paid */}
                      <td className="p-3 text-right font-medium text-emerald-600 whitespace-nowrap">
                        ₹{parseFloat(row.paid_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>

                      {/* Due */}
                      <td className="p-3 text-right font-semibold text-rose-600 whitespace-nowrap">
                        ₹{parseFloat(row.due_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>

                      {/* Status */}
                      <td className="p-3 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(paymentStatus)}`}>
                          {paymentStatus}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-center whitespace-nowrap">
                        <div className="flex justify-center items-center gap-1.5">
                          
                          {/* View */}
                          <button 
                            onClick={() => navigate(`/purchase/invoice/${row.id}`)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors border border-blue-200 cursor-pointer"
                            title="View Invoice"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit */}
                          <button 
                            onClick={() => navigate(`/purchase/edit/${row.id}`)}
                            className="p-1 text-gray-700 hover:bg-gray-100 rounded transition-colors border border-gray-300 cursor-pointer"
                            title="Edit Record"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button 
                            disabled={deletingId === row.id}
                            onClick={() => handleDelete(row.id, pNo)}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded transition-colors border border-rose-200 cursor-pointer disabled:opacity-50"
                            title="Delete Record"
                          >
                            {deletingId === row.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Return */}
                          <button 
                            onClick={() => navigate(`/purchase/return?ref=${pNo}`)}
                            className="p-1 text-amber-600 hover:bg-amber-50 rounded transition-colors border border-amber-200 cursor-pointer"
                            title="Process Return"
                          >
                            <CornerUpLeft className="w-3.5 h-3.5" />
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="9" className="p-10 text-center text-gray-400">
                    <Search className="w-7 h-7 mx-auto mb-2 text-gray-300" />
                    <p className="font-semibold text-gray-600 text-xs">No purchase records found</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">Try resetting search query or filter options.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default PurchaseList;