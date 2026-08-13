import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Edit, Trash2, Loader2, Plus, AlertTriangle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getSales, deleteSale } from '../../api/Axios'; // Path verification mandatory

const SaleList = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState(null); // Server Error State Track
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Fetch Sales Data when search/filter changes
  useEffect(() => {
    fetchSalesData();
  }, [searchTerm, statusFilter]);

  const fetchSalesData = async () => {
    try {
      setLoading(true);
      setServerError(null); // Reset Server Error state

      const response = await getSales(searchTerm, statusFilter);
      const resultData = response.data;

      // Safe Extraction of array data from backend response
      const salesArray = Array.isArray(resultData)
        ? resultData
        : resultData?.data || resultData?.sales || [];

      setSales(salesArray);
    } catch (error) {
      console.error('Error fetching sales list:', error);

      // Extract Server/Network exact error message
      const errorMessage =
        error.response?.data?.message ||
        (error.message === 'Network Error' 
          ? 'Server Problem! Connection refused by backend API.' 
          : 'Server Error occurred while loading sales list.');

      setServerError(errorMessage);
      setSales([]); // Clear previous table data on failure
    } finally {
      setLoading(false);
    }
  };

  // Delete Sale Handler with Server Error Catching
  const handleDelete = async (id) => {
    if (window.confirm(`Are you sure you want to delete Sale Invoice #${id}?`)) {
      try {
        const response = await deleteSale(id);

        if (response.status === 200 || response.status === 204 || response.data?.status) {
          setSales(sales.filter((sale) => sale.id !== id));
          alert('Sale record deleted successfully!');
        } else {
          alert(response.data?.message || 'Failed to delete sale.');
        }
      } catch (error) {
        console.error('Error deleting sale:', error);
        const errMsg =
          error.response?.data?.message ||
          'Server Problem! Unable to complete delete operation.';
        alert(`Server Error: ${errMsg}`);
      }
    }
  };

  // Calculate Summary Stats safely
  const totalSalesAmount = sales.reduce((sum, item) => sum + parseFloat(item.grand_total || 0), 0);
  const totalPaidAmount = sales.reduce((sum, item) => sum + parseFloat(item.paid_amount || 0), 0);
  const totalDueAmount = sales.reduce((sum, item) => sum + parseFloat(item.due_amount || 0), 0);

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header & Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Sales History</h1>
            <p className="text-sm text-slate-500">Manage all customer invoices and payments</p>
          </div>
          <Link
            to="/sales/new"
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 rounded-lg transition shadow-sm"
          >
            <Plus className="w-5 h-5" /> Create New Sale
          </Link>
        </div>

        {/* Server Error Alert Banner */}
        {serverError && (
          <div className="flex items-center justify-between bg-red-50 border border-red-200 p-4 rounded-xl text-red-700 shadow-sm">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
              <div>
                <p className="font-semibold text-sm">Server Communication Problem!</p>
                <p className="text-xs text-red-600">{serverError}</p>
              </div>
            </div>
            <button
              onClick={fetchSalesData}
              className="flex items-center gap-1.5 bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-700 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        )}

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <span className="text-sm font-medium text-slate-500">Total Sales Value</span>
            <p className="text-2xl font-bold text-slate-800 mt-1">₹{totalSalesAmount.toFixed(2)}</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <span className="text-sm font-medium text-slate-500">Total Amount Received</span>
            <p className="text-2xl font-bold text-emerald-600 mt-1">₹{totalPaidAmount.toFixed(2)}</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <span className="text-sm font-medium text-slate-500">Total Outstanding Due</span>
            <p className="text-2xl font-bold text-red-600 mt-1">₹{totalDueAmount.toFixed(2)}</p>
          </div>
        </div>

        {/* Table Filter Options */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by Invoice ID, Customer Name or Phone..."
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Payment Filter Dropdown */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                <Filter className="w-4 h-4" /> Filter Status:
              </div>
              <select
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Invoices</option>
                <option value="Paid">Fully Paid</option>
                <option value="Due">Has Pending Due</option>
              </select>
            </div>
          </div>

          {/* Sales Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Paid</th>
                  <th className="py-3 px-4">Due</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-slate-500">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                        Loading sales records...
                      </div>
                    </td>
                  </tr>
                ) : serverError ? (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-red-500 font-medium">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                        <span>Server Problem encountered. Please check backend API server or logs.</span>
                      </div>
                    </td>
                  </tr>
                ) : sales.length > 0 ? (
                  sales.map((sale) => {
                    const due = parseFloat(sale.due_amount || 0);
                    return (
                      <tr key={sale.id} className="hover:bg-slate-50 transition">
                        <td className="py-3.5 px-4 font-semibold text-indigo-600">
                          #{sale.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-slate-800">{sale.customer_name || 'N/A'}</p>
                          <p className="text-xs text-slate-500">{sale.customer_phone || ''}</p>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {sale.created_at ? new Date(sale.created_at).toLocaleDateString('en-IN') : 'N/A'}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-800">
                          ₹{parseFloat(sale.grand_total || 0).toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-green-600 font-medium">
                          ₹{parseFloat(sale.paid_amount || 0).toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-red-600 font-medium">
                          ₹{due.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              due === 0
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {due === 0 ? 'Paid' : 'Partial Due'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {/* View / Print Invoice Button */}
                            <Link
                              to={`/sales/invoice/${sale.id}`}
                              className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
                              title="View Invoice"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>

                            {/* Edit Sale Record Button */}
                            <Link
                              to={`/sales/edit/${sale.id}`}
                              className="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-slate-100 rounded-lg transition"
                              title="Edit Record"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>

                            {/* Delete Sale Record Button */}
                            <button
                              onClick={() => handleDelete(sale.id)}
                              className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-slate-100 rounded-lg transition"
                              title="Delete Record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-slate-500">
                      No sales found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SaleList;