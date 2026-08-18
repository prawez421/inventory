import React, { useState, useEffect } from 'react';
import { 
  PackagePlus, 
  History,
  Search,
  Loader2,
  AlertCircle,
  PackageX,
  Boxes,
  Layers,
  DollarSign,
  RefreshCw,
  RotateCcw
} from 'lucide-react';
import axios from 'axios';

const PurchaseReports = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('All');
  const [stockInHistory, setStockInHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Date Formatter: converts valid date string -> "YYYY-MM-DD HH:mm:ss"
  const formatDateTime = (rawObj) => {
    const dateString = rawObj?.created_at || rawObj?.updated_at || rawObj?.purchase_date || rawObj?.date;
    
    if (!dateString || dateString === 'N/A') return 'N/A';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return String(dateString);
      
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

  const getAllPurchase = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token'); 

      const response = await axios.get("http://127.0.0.1:8000/api/purchases", {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      
      // 📌 Browser Inspect Console me dekhein backend ka actual response
      console.log("🔥 Backend Raw Response:", response.data);

      const rawData = Array.isArray(response.data) 
        ? response.data 
        : response.data?.data?.purchases || response.data?.purchases || response.data?.data || [];

      const formattedData = rawData.map((purchase, index) => {
        // Supplier extractor
        const supplierName = 
          purchase?.supplier?.name || 
          purchase?.supplier?.supplier_name || 
          purchase?.supplier_name || 
          purchase?.supplier || 
          'General Supplier';

        // Check all nested arrays for items
        const itemsList = 
          purchase?.purchase_items || 
          purchase?.items || 
          purchase?.products || 
          purchase?.details || 
          [];

        let parsedItems = [];
        let totalQty = 0;

        if (Array.isArray(itemsList) && itemsList.length > 0) {
          parsedItems = itemsList.map((item) => {
            // 📌 ROBUST ITEM NAME EXTRACTION (Har tarah ke backend key structure ke liye)
            let name = 'N/A Item';

            if (typeof item?.product === 'object' && item?.product !== null) {
              name = item.product.name || item.product.product_name || item.product.title || 'N/A Item';
            } else if (typeof item?.product_name === 'object' && item?.product_name !== null) {
              name = item.product_name.name || 'N/A Item';
            } else {
              name = 
                item?.product_name || 
                item?.item_name || 
                item?.name || 
                item?.product?.name || 
                item?.title || 
                (item?.product_id ? `Product ID: ${item.product_id}` : 'N/A Item');
            }

            const qty = parseFloat(item?.quantity ?? item?.qty ?? item?.purchased_qty ?? 1);
            
            // Unit Name extraction
            const unit = 
              item?.unit?.short_name || 
              item?.unit?.name || 
              (typeof item?.unit === 'string' ? item.unit : 'Pcs');

            totalQty += qty;
            return { name, qty, unit };
          });
        } else {
          // Direct Root Object Single Item Fallback
          let singleName = 
            purchase?.product?.name || 
            purchase?.product_name || 
            purchase?.item_name || 
            purchase?.name || 
            'General Item';

          const singleQty = parseFloat(purchase?.total_quantity || purchase?.quantity || purchase?.qty || 1);
          const singleUnit = purchase?.unit?.short_name || (typeof purchase?.unit === 'string' ? purchase.unit : 'Pcs');

          parsedItems = [{ name: singleName, qty: singleQty, unit: singleUnit }];
          totalQty = singleQty;
        }

        const totalAmt = parseFloat(purchase?.total_amount || purchase?.grand_total || purchase?.amount || 0);
        const paidAmt = parseFloat(purchase?.paid_amount || purchase?.received_amount || 0);
        const dueAmt = parseFloat(purchase?.due_amount || purchase?.balance_amount || (totalAmt - paidAmt));

        return {
          id: purchase.id || index + 1,
          reference_no: purchase.purchase_ref_no || purchase.invoice_no || purchase.invoice_number || purchase.reference_no || `N/A`,
          date: formatDateTime(purchase),
          supplier_name: supplierName,
          items: parsedItems,
          totalQty: totalQty,
          totalAmount: totalAmt,
          paidAmount: paidAmt,
          dueAmount: dueAmt > 0 ? dueAmt : 0,
          status: purchase.payment_status || (dueAmt > 0 ? 'Partial' : 'Paid')
        };
      });

      setStockInHistory(formattedData);
    } catch (err) {
      console.error("Fetch Error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to load stock records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllPurchase();
  }, []);

  // Filter Logic
  const filteredHistory = stockInHistory.filter((item) => {
    const query = searchTerm.toLowerCase().trim();
    
    const matchesSearch = !query || (
      String(item.reference_no)?.toLowerCase().includes(query) ||
      String(item.supplier_name)?.toLowerCase().includes(query) ||
      String(item.date)?.toLowerCase().includes(query) ||
      item.items.some(i => i.name.toLowerCase().includes(query))
    );

    const matchesStatus = paymentStatus === 'All' || item.status.toLowerCase() === paymentStatus.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const totalEntries = filteredHistory.length;
  const grandTotalQty = filteredHistory.reduce((acc, curr) => acc + curr.totalQty, 0);
  const totalExpense = filteredHistory.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalPaid = filteredHistory.reduce((acc, curr) => acc + curr.paidAmount, 0);
  const totalDue = filteredHistory.reduce((acc, curr) => acc + curr.dueAmount, 0);

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'partial':
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'unpaid':
      case 'due':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 space-y-6">
      
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <PackagePlus className="w-6 h-6 text-indigo-600" /> Stock In / Purchase Reports
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Purchased Item Names, Quantities and Payment Details
          </p>
        </div>

        <button
          onClick={getAllPurchase}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Data
        </button>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Invoices</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{totalEntries}</h3>
          </div>
          <Layers className="w-8 h-8 text-indigo-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Purchased Qty</p>
            <h3 className="text-xl font-bold text-indigo-600 mt-0.5">{grandTotalQty}</h3>
          </div>
          <Boxes className="w-8 h-8 text-emerald-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Expense</p>
            <h3 className="text-xl font-bold text-blue-600 mt-0.5">₹{totalExpense.toLocaleString()}</h3>
          </div>
          <DollarSign className="w-8 h-8 text-blue-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Paid</p>
            <h3 className="text-xl font-bold text-emerald-600 mt-0.5">₹{totalPaid.toLocaleString()}</h3>
          </div>
          <DollarSign className="w-8 h-8 text-emerald-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Due</p>
            <h3 className="text-xl font-bold text-rose-600 mt-0.5">₹{totalDue.toLocaleString()}</h3>
          </div>
          <DollarSign className="w-8 h-8 text-rose-500/20" />
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 relative">
          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Search Items / Ref / Supplier</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Item Name, Ref No, or Supplier..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Payment Status</label>
          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-600 cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Unpaid">Unpaid / Due</option>
          </select>
        </div>

        <div className="md:col-span-2 flex items-end h-full">
          {(searchTerm || paymentStatus !== 'All') && (
            <button
              onClick={() => { setSearchTerm(''); setPaymentStatus('All'); }}
              className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold border border-slate-300 transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600" /> Item-wise Purchase Report
          </h2>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs text-slate-700 min-w-[900px]">
            <thead className="bg-slate-100 text-slate-600 font-bold uppercase border-b border-slate-200 text-[11px]">
              <tr>
                <th className="p-3">Ref No.</th>
                <th className="p-3">Supplier</th>
                <th className="p-3 whitespace-nowrap">Date & Time</th>
                
                {/* ITEMS NAME COLUMN */}
                <th className="p-3 text-left bg-slate-200/80 font-bold text-slate-900">Items Name</th>
                
                {/* PURCHASED QUANTITY COLUMN */}
                <th className="p-3 text-center bg-indigo-100/80 text-indigo-950 font-bold border-x border-indigo-200">Qty</th>
                
                <th className="p-3 text-right">Total Amount</th>
                <th className="p-3 text-right text-emerald-600">Paid</th>
                <th className="p-3 text-right text-rose-600">Due</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-slate-500">
                    <div className="flex justify-center items-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                      <span>Loading records...</span>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-red-500 font-medium">
                    <div className="flex justify-center items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      <span>{error}</span>
                    </div>
                  </td>
                </tr>
              ) : filteredHistory.length > 0 ? (
                filteredHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-mono font-bold text-indigo-600 whitespace-nowrap">
                      #{row.reference_no}
                    </td>

                    <td className="p-3 font-semibold text-slate-800 whitespace-nowrap">
                      {row.supplier_name}
                    </td>

                    <td className="p-3 font-mono text-slate-500 whitespace-nowrap">
                      {row.date}
                    </td>

                    {/* ITEM NAMES */}
                    <td className="p-3 bg-slate-50/50">
                      <div className="flex flex-col gap-1.5 max-w-[250px]">
                        {row.items.map((item, idx) => (
                          <div 
                            key={idx} 
                            className="bg-white border border-slate-300 text-slate-800 font-semibold px-2.5 py-1 rounded-md text-[11px] shadow-2xs truncate"
                            title={item.name}
                          >
                            <span className="text-indigo-400 font-bold mr-1.5"></span>
                            {item.name}
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* PURCHASED QUANTITY */}
                    <td className="p-3 text-center bg-indigo-50/40 border-x border-indigo-100 font-bold">
                      <div className="flex flex-col items-center gap-1.5">
                        {row.items.map((item, idx) => (
                          <span 
                            key={idx} 
                            className="bg-indigo-500 text-white px-2 py-0.5 rounded text-[11px] font-bold shadow-2xs whitespace-nowrap"
                          >
                            {item.qty} {item.unit}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="p-3 text-right font-bold text-slate-900">
                      ₹{row.totalAmount.toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-semibold text-emerald-600">
                      ₹{row.paidAmount.toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-semibold text-rose-600">
                      ₹{row.dueAmount.toLocaleString()}
                    </td>

                    <td className="p-3 text-center whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(row.status)}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <PackageX className="w-8 h-8 text-slate-300" />
                      <span className="font-medium text-slate-500">
                        {searchTerm ? `No records found for "${searchTerm}"` : 'No purchase records available.'}
                      </span>
                    </div>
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

export default PurchaseReports;