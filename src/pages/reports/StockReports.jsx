import React, { useState, useEffect } from 'react';
import { 
  Boxes, 
  Search, 
  Loader2, 
  AlertTriangle, 
  RefreshCw, 
  RotateCcw,
  TrendingUp,
  PackageCheck,
  ShoppingCart,
  ShoppingBag
} from 'lucide-react';
import toast from 'react-hot-toast';

import Axios, { getProducts, getPurchases, getSales, getUnits } from '../../api/Axios';

const StockReports = () => {
  const [stockList, setStockList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const getProductKey = (item) => {
    if (!item) return '';
    const rawId = 
      item?.product_id ?? 
      item?.productId ?? 
      item?.id ?? 
      item?._id ?? 
      item?.product?.id ?? 
      item?.product?._id ?? 
      item?.product?.product_id;

    if (rawId !== undefined && rawId !== null && rawId !== '') {
      return String(rawId).trim().toLowerCase();
    }

    const rawName = item?.name || item?.product_name || item?.title || item?.product?.name || '';
    return String(rawName).trim().toLowerCase();
  };

  const getQuantity = (item) => {
    if (!item) return 0;
    const qty = item?.quantity ?? item?.qty ?? item?.sold_qty ?? item?.sale_quantity ?? item?.purchase_qty ?? 0;
    return parseFloat(qty) || 0;
  };

  const fetchStockData = async () => {
    try {
      setLoading(true);
      setServerError(null);

      const [productsRes, purchasesRes, salesRes, unitsRes] = await Promise.all([
        getProducts(),
        getPurchases('', 'All', ''),
        getSales('', 'All'),
        getUnits()
      ]);

      const rawProducts = productsRes?.data?.data || productsRes?.data || [];
      const purchasesData = purchasesRes?.data?.data || purchasesRes?.data || [];
      const rawSales = salesRes?.data?.data?.sales || salesRes?.data?.sales || salesRes?.data?.data || salesRes?.data || [];
      const rawUnits = unitsRes?.data?.data || unitsRes?.data || [];

      // ==============================================================
      // 🚨 INDIVIDUAL SALES DETAILS FETCH (To get exact sale_items)
      // ==============================================================
      // console.log('--- FETCHING INDIVIDUAL SALES DETAILS FOR ITEMS ---');
      
      const salesData = await Promise.all(
        rawSales.map(async (sale) => {
          const saleId = sale?.id || sale?.sale_id;
          if (!saleId) return sale;
          
          try {
            // Har sale ki detail API call karein
            const detailRes = await Axios.get(`/sales/${saleId}`);
            return detailRes?.data?.data || detailRes?.data || sale;
          } catch (err) {
            return sale; // Fallback to list object if endpoint fails
          }
        })
      );

      // console.log('%c--- FULL DETAILED SALES WITH ITEMS ---', 'color: #00ff00; font-weight: bold;', salesData);

      // Deeply extract all sale_items
      const allExtractedSaleItems = [];
      if (Array.isArray(salesData)) {
        salesData.forEach((sale, i) => {
          const items = 
            sale?.sale_items || 
            sale?.sale_details ||
            sale?.items || 
            sale?.products || 
            sale?.details || 
            sale?.order_items ||
            [];

          if (Array.isArray(items) && items.length > 0) {
            items.forEach((item) => {
              allExtractedSaleItems.push({
                sale_id: sale?.id || i + 1,
                product_id: item?.product_id || item?.productId || item?.id || 'N/A',
                product_name: item?.name || item?.product_name || item?.product?.name || 'N/A',
                quantity: getQuantity(item),
                price: item?.price || item?.unit_price || item?.sale_price || 0,
                raw_item_object: item
              });
            });
          }
        });
      }

      // console.log('%c--- 📊 SALE_ITEMS TABLE DATA IN CONSOLE ---', 'color: #00ffff; font-weight: bold;');
      // console.table(allExtractedSaleItems);
      // ==============================================================

      // 1. Units Lookup Table
      const unitMap = {};
      if (Array.isArray(rawUnits)) {
        rawUnits.forEach((u) => {
          const possibleId = u?.id ?? u?._id ?? u?.unit_id ?? u?.unitId;
          if (possibleId !== undefined && possibleId !== null) {
            const stringId = String(possibleId).trim().toLowerCase();
            const shortName = u?.short_name || u?.shortName || u?.unit_short || u?.symbol || u?.code || '';
            if (shortName) unitMap[stringId] = shortName;
          }
        });
      }

      // 2. Purchased Quantity Calculation
      const purchaseQtyMap = {};
      if (Array.isArray(purchasesData)) {
        purchasesData.forEach((purchase) => {
          const items = purchase?.purchase_items || purchase?.items || purchase?.products || purchase?.details || [];
          if (Array.isArray(items) && items.length > 0) {
            items.forEach((item) => {
              const key = getProductKey(item);
              const qty = getQuantity(item);
              if (key) purchaseQtyMap[key] = (purchaseQtyMap[key] || 0) + qty;
            });
          } else {
            const key = getProductKey(purchase);
            const qty = getQuantity(purchase);
            if (key) purchaseQtyMap[key] = (purchaseQtyMap[key] || 0) + qty;
          }
        });
      }

      // 3. Sold Quantity Calculation
      const salesQtyMap = {};
      if (Array.isArray(salesData)) {
        salesData.forEach((sale) => {
          const items = 
            sale?.sale_items || 
            sale?.sale_details ||
            sale?.items || 
            sale?.products || 
            sale?.details || 
            sale?.order_items ||
            (Array.isArray(sale) ? sale : []);

          if (Array.isArray(items) && items.length > 0) {
            items.forEach((item) => {
              const key = getProductKey(item);
              const qty = getQuantity(item);
              if (key) {
                salesQtyMap[key] = (salesQtyMap[key] || 0) + qty;
              }
            });
          } else {
            const key = getProductKey(sale);
            const qty = getQuantity(sale);
            if (key) {
              salesQtyMap[key] = (salesQtyMap[key] || 0) + qty;
            }
          }
        });
      }

      // 4. Map Final Inventory Array
      const formattedStock = rawProducts.map((prod, index) => {
        const prodName = prod?.name || prod?.product_name || prod?.title || `Product #${index + 1}`;
        const prodId = prod?.id ?? prod?._id ?? prod?.product_id ?? index;

        const rawUnitId = prod?.unit_id || prod?.unitId || (typeof prod?.unit === 'object' ? prod?.unit?.id || prod?.unit?._id : prod?.unit) || '';
        const formattedUnitId = String(rawUnitId).trim().toLowerCase();

        const directShort = (typeof prod?.unit === 'object' && (prod?.unit?.short_name || prod?.unit?.shortName || prod?.unit?.symbol)) || '';
        const mappedShort = unitMap[formattedUnitId] || '';
        const rootShort = prod?.unit_short_name || prod?.short_name || '';
        const fullNameFallback = (typeof prod?.unit === 'object' && prod?.unit?.name) || prod?.unit_name || 'Pcs';

        const unitName = directShort || mappedShort || rootShort || fullNameFallback;

        const brand = prod?.brand?.name || prod?.brand_name || prod?.brand || 'N/A';
        const category = prod?.category?.name || prod?.category_name || prod?.category || 'N/A';

        const key = String(prodId).trim().toLowerCase();
        const nameKey = String(prodName).trim().toLowerCase();

        const totalPurchased = purchaseQtyMap[key] ?? purchaseQtyMap[nameKey] ?? 0;
        const totalSold = salesQtyMap[key] ?? salesQtyMap[nameKey] ?? 0;
        const currentQty = parseFloat(prod?.quantity ?? prod?.stock ?? prod?.qty ?? 0);

        let status = 'In Stock';
        if (currentQty <= 0) {
          status = 'Out of Stock';
        } else if (currentQty <= 5) {
          status = 'Low Stock';
        }

        return {
          id: prodId,
          name: prodName,
          brand,
          category,
          unitName,
          totalPurchased,
          totalSold,
          currentQty,
          status,
        };
      });

      setStockList(formattedStock);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      const errMsg =
        error?.response?.data?.message ||
        (error?.message === 'Network Error'
          ? 'Backend API Connection Refused!'
          : 'Failed to fetch inventory stock.');

      setServerError(errMsg);
      toast.error('Failed to load stock.');
      setStockList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockData();
  }, []);

  const filteredStock = stockList.filter((item) => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(search) ||
      item.brand.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search);
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalItemsCount = stockList.length;
  const totalPurchasedQuantity = stockList.reduce((acc, curr) => acc + curr.totalPurchased, 0);
  const totalSoldQuantity = stockList.reduce((acc, curr) => acc + curr.totalSold, 0);
  const totalStockQuantity = stockList.reduce((acc, curr) => acc + curr.currentQty, 0);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'In Stock':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Low Stock':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Out of Stock':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800">

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-5 rounded-2xl shadow-sm border border-slate-200 mb-6 gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Boxes className="w-6 h-6 text-indigo-600" /> Current Stock Inventory
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Complete inventory overview with stock levels, purchases, and sales history
          </p>
        </div>

        <button
          onClick={fetchStockData}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer shrink-0"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Stock
        </button>
      </div>

      {/* Error Banner */}
      {serverError && (
        <div className="flex items-center justify-between bg-red-50 border border-red-200 p-4 rounded-xl text-red-700 shadow-sm mb-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <div>
              <p className="font-semibold text-sm">Server Error</p>
              <p className="text-xs text-red-600">{serverError}</p>
            </div>
          </div>
          <button
            onClick={fetchStockData}
            className="flex items-center gap-1.5 bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-700 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Products</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{totalItemsCount}</h3>
          </div>
          <PackageCheck className="w-8 h-8 text-indigo-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Purchased Qty</p>
            <h3 className="text-xl font-bold text-blue-600 mt-0.5">{totalPurchasedQuantity}</h3>
          </div>
          <ShoppingBag className="w-8 h-8 text-blue-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Sold Qty</p>
            <h3 className="text-xl font-bold text-rose-600 mt-0.5">{totalSoldQuantity}</h3>
          </div>
          <ShoppingCart className="w-8 h-8 text-rose-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Available Stock Qty</p>
            <h3 className="text-xl font-bold text-indigo-600 mt-0.5">{totalStockQuantity}</h3>
          </div>
          <TrendingUp className="w-8 h-8 text-indigo-500/20" />
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-7 relative">
          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Search Item</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Product, Brand, or Category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Stock Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-600 cursor-pointer"
          >
            <option value="All">All Stock Statuses</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock (≤5)</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        <div className="md:col-span-1 flex items-end h-full">
          {(searchTerm || statusFilter !== 'All') && (
            <button
              onClick={() => { setSearchTerm(''); setStatusFilter('All'); }}
              className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold border border-slate-300 transition-all flex items-center justify-center gap-1 cursor-pointer"
              title="Reset Filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Stock Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden w-full">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse min-w-[800px]">
            <thead className="bg-slate-100 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Brand / Category</th>
                <th className="p-3 text-right">Purchased</th>
                <th className="p-3 text-right text-rose-600">Sold</th>
                <th className="p-3 text-right bg-indigo-50/70 text-indigo-900 border-x border-indigo-100">Current Stock</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
                    <p className="font-semibold text-xs">Loading stock database...</p>
                  </td>
                </tr>
              ) : filteredStock.length > 0 ? (
                filteredStock.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-bold text-slate-900 whitespace-nowrap">
                      {row.name}
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      <div className="font-bold text-slate-800">{row.brand}</div>
                      <div className="text-[11px] text-slate-500 font-medium">{row.category}</div>
                    </td>

                    <td className="p-3 text-right text-slate-600 font-medium">
                      {row.totalPurchased} <span className="text-slate-400 text-[10px]">{row.unitName}</span>
                    </td>

                    <td className="p-3 text-right text-rose-600 font-bold">
                      {row.totalSold} <span className="text-rose-400 text-[10px] font-normal">{row.unitName}</span>
                    </td>

                    <td className="p-3 text-right font-black text-indigo-700 bg-indigo-50/40 border-x border-indigo-100 text-sm">
                      {row.currentQty} <span className="text-xs font-normal text-indigo-500">{row.unitName}</span>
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
                  <td colSpan="6" className="p-10 text-center text-slate-400">
                    <Search className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600 text-xs">No products found</p>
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

export default StockReports;