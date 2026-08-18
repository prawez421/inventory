import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Search, 
  Loader2, 
  AlertTriangle, 
  RefreshCw, 
  RotateCcw,
  DollarSign,
  ShoppingCart,
  Boxes,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';

import { getSales, getProducts } from '../../api/Axios';

const SalesReports = () => {
  // States
  const [salesList, setSalesList] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState(null);
  const [hasItemsRelation, setHasItemsRelation] = useState(true);

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('All');

  // 🔥 Smart Item & Quantity Extractor (Product List Fallback Integration)
  const parseItems = (sale, allProducts = []) => {
    let rawItems = 
      sale?.sale_items || 
      sale?.items || 
      sale?.sale_details || 
      sale?.products || 
      sale?.order_items || 
      sale?.details || 
      sale?.order_details ||
      sale?.saleDetails ||
      [];

    // String JSON Parse Handling
    if (typeof rawItems === 'string') {
      try {
        rawItems = JSON.parse(rawItems);
      } catch (e) {
        rawItems = [];
      }
    }

    // Single object to array
    if (rawItems && !Array.isArray(rawItems) && typeof rawItems === 'object') {
      rawItems = [rawItems];
    }

    // Case 1: Backend Se Items Array Mila
    if (Array.isArray(rawItems) && rawItems.length > 0) {
      return rawItems.map((item, idx) => {
        const pId = item?.product_id || item?.productId || item?.product?.id || item?.id;
        const matchedProduct = allProducts.find(
          (p) => String(p.id || p._id || p.product_id) === String(pId)
        );

        let name = 
          item?.product?.name || 
          item?.product?.product_name || 
          item?.product_name || 
          item?.name || 
          item?.title ||
          item?.item_name || 
          matchedProduct?.name || 
          matchedProduct?.product_name || 
          (pId ? `Product #${pId}` : `Item #${idx + 1}`);

        const qty = Number(
          item?.quantity ?? 
          item?.qty ?? 
          item?.sold_qty ?? 
          item?.sale_quantity ?? 
          item?.product_qty ?? 
          1
        );

        const unit = 
          item?.unit?.short_name || 
          item?.product?.unit?.short_name || 
          (typeof item?.unit === 'string' ? item.unit : null) || 
          matchedProduct?.unit?.short_name || 
          'Pcs';

        return { name, qty, unit };
      });
    }

    // Case 2: Backend Se Array Na Milne Par Products List Se Fallback Match
    const pId = sale?.product_id || sale?.productId;
    const matchedProduct = allProducts.find(
      (p) => String(p.id || p._id || p.product_id) === String(pId)
    );

    const fallbackName = 
      sale?.product_name || 
      sale?.product?.name || 
      sale?.name || 
      matchedProduct?.name || 
      matchedProduct?.product_name || 
      'General Item (No Link)';
      
    const fallbackQty = Number(
      sale?.total_quantity || 
      sale?.quantity || 
      sale?.qty || 
      1
    );

    return [{ name: fallbackName, qty: fallbackQty, unit: 'Pcs' }];
  };

  // API Data Fetcher
  const fetchAllData = async () => {
    try {
      setLoading(true);
      setServerError(null);

      // 1. Products List Load Karein (Matching ke liye)
      let currentProducts = [];
      try {
        if (typeof getProducts === 'function') {
          const prodRes = await getProducts();
          currentProducts = 
            prodRes?.data?.data?.products || 
            prodRes?.data?.products || 
            prodRes?.data?.data || 
            prodRes?.data || 
            [];
          setProductsList(currentProducts);
        }
      } catch (prodErr) {
        console.warn('Products list fetch warning:', prodErr);
      }

      // 2. Sales Data Call
      const response = await getSales('', 'All');
      const rawSales = 
        response?.data?.data?.sales || 
        response?.data?.sales || 
        response?.data?.data || 
        response?.data || 
        [];

      // Check Karein Ki Backend me Relation Hai Ya Nahi
      let relationFound = false;
      if (rawSales.length > 0) {
        relationFound = rawSales.some(
          s => (s.sale_items && s.sale_items.length > 0) || (s.items && s.items.length > 0)
        );
      }
      setHasItemsRelation(relationFound);

      // 3. Format Data
      const formatted = rawSales.map((sale, index) => {
        const parsedItems = parseItems(sale, currentProducts);
        const totalItemsQty = parsedItems.reduce((acc, curr) => acc + curr.qty, 0);

        return {
          id: sale?.id || sale?._id || index + 1,
          invoiceNo: sale?.invoice_no || sale?.invoice_number || sale?.reference_no || `N/A`,
          customerName: sale?.customer?.name || sale?.customer_name || sale?.customer?.customer_name || 'Walk-in Customer',
          date: sale?.created_at ? new Date(sale.created_at).toLocaleDateString() : (sale?.date || 'N/A'),
          items: parsedItems,
          totalItemsQty: totalItemsQty,
          totalAmount: parseFloat(sale?.total_amount || sale?.grand_total || sale?.amount || 0),
          paidAmount: parseFloat(sale?.paid_amount || sale?.received_amount || 0),
          dueAmount: parseFloat(sale?.due_amount || sale?.balance_amount || 0),
          status: sale?.payment_status || (sale?.due_amount > 0 ? 'Partial' : 'Paid')
        };
      });

      setSalesList(formatted);
    } catch (error) {
      console.error('Error fetching sales:', error);
      setServerError('Sales report load karne mein masla aaya hai.');
      toast.error('Sales data load nahi ho saka!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Filter Logic
  const filteredSales = salesList.filter((sale) => {
    const query = searchTerm.toLowerCase().trim();
    const matchesSearch = !query || (
      sale.invoiceNo.toLowerCase().includes(query) ||
      sale.customerName.toLowerCase().includes(query) ||
      sale.items.some(item => item.name.toLowerCase().includes(query))
    );

    const matchesStatus = paymentStatus === 'All' || sale.status.toLowerCase() === paymentStatus.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // KPI Totals
  const totalSalesCount = filteredSales.length;
  const grandTotalQty = filteredSales.reduce((acc, curr) => acc + curr.totalItemsQty, 0);
  const totalRevenue = filteredSales.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalPaid = filteredSales.reduce((acc, curr) => acc + curr.paidAmount, 0);
  const totalDue = filteredSales.reduce((acc, curr) => acc + curr.dueAmount, 0);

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
    <div className="w-full p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-5 rounded-2xl shadow-sm border border-slate-200 mb-6 gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-indigo-600" /> Sales Report
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Monitor invoices, item details, quantities sold, and overall revenue
          </p>
        </div>

        <button
          onClick={fetchAllData}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Backend Notice Warning (Agar sale_items backend me join na ho) */}
      {!loading && !hasItemsRelation && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-800 shadow-sm mb-6">
          <Info className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-xs font-medium">
            <span className="font-bold">Backend Info:</span> Backend API se <code className="bg-amber-100 px-1 py-0.5 rounded font-bold">sale_items</code> relation return nahi ho raha hai. Is vajah se fallback values display ho rahi hain. Backend developer se API query me <code className="bg-amber-100 px-1 py-0.5 rounded font-bold">with('sale_items')</code> lagwayein.
          </p>
        </div>
      )}

      {/* Server Error Alert */}
      {serverError && (
        <div className="flex items-center justify-between bg-red-50 border border-red-200 p-4 rounded-xl text-red-700 shadow-sm mb-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-xs font-semibold">{serverError}</p>
          </div>
          <button onClick={fetchAllData} className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Sales</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{totalSalesCount}</h3>
          </div>
          <ShoppingCart className="w-8 h-8 text-indigo-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Items Qty</p>
            <h3 className="text-xl font-bold text-purple-600 mt-0.5">{grandTotalQty}</h3>
          </div>
          <Boxes className="w-8 h-8 text-purple-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Revenue</p>
            <h3 className="text-xl font-bold text-indigo-600 mt-0.5">₹{totalRevenue.toLocaleString()}</h3>
          </div>
          <DollarSign className="w-8 h-8 text-indigo-500/20" />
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

      {/* Filter Options */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 relative">
          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Search Invoice / Customer / Item</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Invoice No, Customer, or Item Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Payment Status</label>
          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-600 cursor-pointer"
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

      {/* Main Report Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden w-full">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse min-w-[850px]">
            <thead className="bg-slate-100 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Invoice No</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Date</th>
                <th className="p-3 bg-indigo-50/70 font-bold text-indigo-950">Product Name</th>
                <th className="p-3 text-center bg-purple-100/70 text-purple-950 font-bold border-x border-purple-200">Sold Qty</th>
                <th className="p-3 text-right">Total Amount</th>
                <th className="p-3 text-right text-emerald-600">Paid</th>
                <th className="p-3 text-right text-rose-600">Due</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="9" className="p-10 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
                    <p className="font-semibold text-xs">Loading sales history...</p>
                  </td>
                </tr>
              ) : filteredSales.length > 0 ? (
                filteredSales.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-bold text-indigo-600 whitespace-nowrap">
                      #{row.invoiceNo}
                    </td>
                    <td className="p-3 font-semibold text-slate-800 whitespace-nowrap">
                      {row.customerName}
                    </td>
                    <td className="p-3 text-slate-500 whitespace-nowrap">
                      {row.date}
                    </td>

                    {/* Product Names Column */}
                    <td className="p-3 bg-slate-50/40">
                      <div className="flex flex-col gap-1.5 max-w-[260px]">
                        {row.items.map((item, idx) => (
                          <div 
                            key={idx} 
                            className="bg-white border border-slate-200 text-slate-800 font-semibold px-2 py-1 rounded text-[11px] shadow-2xs truncate"
                            title={item.name}
                          >
                            <span className="font-bold text-indigo-600 mr-1.5"></span>
                            {item.name}
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Quantity Column */}
                    <td className="p-3 text-center bg-purple-50/40 border-x border-purple-100 font-bold text-purple-800">
                      <div className="flex flex-col items-center gap-1.5">
                        {row.items.map((item, idx) => (
                          <span key={idx} className="bg-purple-500 text-white px-2.5 py-1 rounded text-[11px] shadow-2xs whitespace-nowrap font-bold">
                            {item.qty} {item.unit}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="p-3 text-right font-bold text-slate-900 whitespace-nowrap">
                      ₹{row.totalAmount.toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-semibold text-emerald-600 whitespace-nowrap">
                      ₹{row.paidAmount.toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-semibold text-rose-600 whitespace-nowrap">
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
                  <td colSpan="9" className="p-10 text-center text-slate-400">
                    <Search className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600 text-xs">No sales report found</p>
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

export default SalesReports;