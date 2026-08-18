import React, { useState, useEffect } from 'react';
import { 
  PackagePlus, 
  History,
  Search,
  Loader2,
  AlertCircle,
  PackageX,
  Boxes,
  Truck,
  Layers
} from 'lucide-react';
import axios from 'axios';

const StockIn = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stockInHistory, setStockInHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Robust Date & Time Formatter: converts any valid date string -> "YYYY-MM-DD HH:mm:ss"
  const formatDateTime = (rawObj) => {
    // Priority: created_at has exact time, then purchase_date, then date
    const dateString = rawObj?.created_at || rawObj?.updated_at || rawObj?.purchase_date || rawObj?.date;
    
    if (!dateString || dateString === 'N/A') return 'N/A';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return String(dateString); // Return as-is if parsing fails
      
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

  useEffect(() => {
    async function getAllPurchase() {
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
        
        // Response Data array check
        const rawData = Array.isArray(response.data) 
          ? response.data 
          : response.data?.data || [];

        const formattedData = [];

        rawData.forEach((purchase) => {
          // Helper functions to safely extract string values from nested Objects
          const getProductName = (obj) => {
            if (typeof obj?.product === 'object' && obj.product !== null) return obj.product.name || obj.product.product_name || 'N/A';
            if (typeof obj?.product_name === 'object' && obj.product_name !== null) return obj.product_name.name || 'N/A';
            return obj?.product_name || obj?.item_name || 'N/A';
          };

          const getUnitName = (obj) => {
            if (typeof obj?.unit === 'object' && obj.unit !== null) return obj.unit.short_name || obj.unit.name || 'Pcs';
            return obj?.unit || 'Pcs';
          };

          const getWarehouseName = (obj) => {
            if (typeof obj?.warehouse === 'object' && obj.warehouse !== null) return obj.warehouse.name || 'Main Warehouse';
            return obj?.warehouse_name || 'Main Warehouse';
          };

          const getSupplierName = (obj) => {
            if (typeof obj?.supplier === 'object' && obj.supplier !== null) return obj.supplier.name || obj.supplier.supplier_name || 'N/A';
            return obj?.supplier_name || obj?.supplier || 'N/A';
          };

          // Purchase Items list check
          const itemsList = purchase.purchase_items || purchase.items;

          if (Array.isArray(itemsList) && itemsList.length > 0) {
            itemsList.forEach((item) => {
              formattedData.push({
                id: item.id || `${purchase.id}-${Math.random()}`,
                date: formatDateTime(purchase), 
                product_name: getProductName(item),
                warehouse_name: getWarehouseName(purchase) !== 'Main Warehouse' ? getWarehouseName(purchase) : getWarehouseName(item),
                quantity: parseFloat(item.quantity ?? item.qty ?? 0),
                unit: getUnitName(item),
                supplier_name: getSupplierName(purchase),
                reference_no: purchase.purchase_ref_no || purchase.invoice_no || purchase.reference_no || 'N/A',
                notes: purchase.notes || purchase.remarks || item.remarks || '-'
              });
            });
          } else {
            // Single flat item record
            formattedData.push({
              id: purchase.id || Math.random(),
              date: formatDateTime(purchase),
              product_name: getProductName(purchase),
              warehouse_name: getWarehouseName(purchase),
              quantity: parseFloat(purchase.quantity ?? purchase.qty ?? 0),
              unit: getUnitName(purchase),
              supplier_name: getSupplierName(purchase),
              reference_no: purchase.purchase_ref_no || purchase.invoice_no || purchase.reference_no || 'N/A',
              notes: purchase.notes || purchase.remarks || '-'
            });
          }
        });

        setStockInHistory(formattedData);
      } catch (err) {
        console.error("Fetch Error:", err.response?.data || err.message);
        setError(err.response?.data?.message || "Failed to load stock records.");
      } finally {
        setLoading(false);
      }
    }

    getAllPurchase();
  }, []);

  // Search Filtering
  const filteredHistory = stockInHistory.filter((item) => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return true;

    return (
      String(item.product_name)?.toLowerCase().includes(query) ||
      String(item.warehouse_name)?.toLowerCase().includes(query) ||
      String(item.reference_no)?.toLowerCase().includes(query) ||
      String(item.supplier_name)?.toLowerCase().includes(query) ||
      String(item.date)?.toLowerCase().includes(query) ||
      String(item.notes)?.toLowerCase().includes(query)
    );
  });

  // KPI Card Metrics Calculations
  const totalStockInEntries = stockInHistory.length;
  const totalQuantityReceived = stockInHistory.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
  const totalUniqueSuppliers = new Set(
    stockInHistory.map((item) => item.supplier_name).filter((name) => name && name !== 'N/A')
  ).size;

  return (
    <div className="w-full p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <PackagePlus className="w-6 h-6 text-indigo-600" /> Stock In Management
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            View previous Stock In history and entries
          </p>
        </div>
      </div>

      {/* KPI Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Stock In Entries</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{totalStockInEntries}</h3>
          </div>
          <Layers className="w-8 h-8 text-indigo-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Received Qty</p>
            <h3 className="text-xl font-bold text-indigo-600 mt-0.5">{totalQuantityReceived}</h3>
          </div>
          <Boxes className="w-8 h-8 text-emerald-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Active Suppliers</p>
            <h3 className="text-xl font-bold text-amber-600 mt-0.5">{totalUniqueSuppliers}</h3>
          </div>
          <Truck className="w-8 h-8 text-amber-500/20" />
        </div>
      </div>

      {/* Stock In History Table Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-600" /> Recent Stock In History
            </h2>
            <p className="text-slate-500 text-xs mt-0.5">
              List of all items received in stock via Purchases
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600 transition-all"
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 text-slate-600 font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-3 w-12 text-center">S.No.</th>
                <th className="p-3 whitespace-nowrap">Date & Time</th>
                <th className="p-3">Product</th>
                <th className="p-3">Warehouse</th>
                <th className="p-3">Qty</th>
                <th className="p-3">Supplier</th>
                <th className="p-3">Ref No.</th>
                <th className="p-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-500">
                    <div className="flex justify-center items-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                      <span>Loading purchase records...</span>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-red-500 font-medium">
                    <div className="flex justify-center items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      <span>{error}</span>
                    </div>
                  </td>
                </tr>
              ) : filteredHistory.length > 0 ? (
                filteredHistory.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    {/* S.No. Column */}
                    <td className="p-3 font-semibold text-center text-slate-500">{index + 1}</td>
                    {/* Date & Time Column (YYYY-MM-DD HH:mm:ss) */}
                    <td className="p-3 font-mono font-medium whitespace-nowrap text-slate-600">
                      {item.date}
                    </td>
                    <td className="p-3 font-semibold text-slate-900">{item.product_name}</td>
                    <td className="p-3">{item.warehouse_name}</td>
                    <td className="p-3 font-bold text-indigo-600">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="p-3 font-medium text-slate-700">{item.supplier_name}</td>
                    <td className="p-3 font-mono text-slate-600">{item.reference_no}</td>
                    <td className="p-3 text-slate-500">{item.notes}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <PackageX className="w-8 h-8 text-slate-300" />
                      <span className="font-medium text-slate-500">
                        {searchTerm ? `No records found matching "${searchTerm}"` : 'No stock-in records available.'}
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

export default StockIn;