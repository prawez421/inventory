import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { 
  getProducts, 
  getCategories, 
  getSales, 
  getPurchases 
} from "../../api/Axios";
import {
  Package,
  Layers,
  AlertTriangle,
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  CheckCircle2,
  Loader2,
  Clock,
  AlertCircle
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();

  const [userName, setUserName] = useState("User");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dynamic Dashboard Stats
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    lowStock: 0,
    totalValue: 0,
    totalSales: 0,
    salesDue: 0,          // NEW: Sales Due Amount
    totalPurchases: 0,
    purchaseDue: 0        // NEW: Purchase Due Amount
  });

  const [lowStockAlerts, setLowStockAlerts] = useState([]);

  // Auth Guard & Initial Data Fetch
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed.name) setUserName(parsed.name);
      } catch (e) {
        console.error("Error parsing user data", e);
      }
    }

    fetchDashboardData();
  }, [navigate]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, salesRes, purchaseRes] = await Promise.allSettled([
        getProducts(),
        getCategories(),
        getSales(),
        getPurchases()
      ]);

      const prodData = prodRes.status === "fulfilled" ? (prodRes.value.data?.data || prodRes.value.data || []) : [];
      const catData = catRes.status === "fulfilled" ? (catRes.value.data?.data || catRes.value.data || []) : [];
      const salesData = salesRes.status === "fulfilled" ? (salesRes.value.data?.data || salesRes.value.data || []) : [];
      const purchaseData = purchaseRes.status === "fulfilled" ? (purchaseRes.value.data?.data || purchaseRes.value.data || []) : [];

      setProducts(prodData);
      setCategories(catData);

      // Low Stock Calculation (stock || quantity <= 5)
      const lowStockItems = prodData.filter((item) => {
        const qty = Number(item.stock ?? item.quantity ?? 0);
        return qty <= 5;
      });

      // Total Inventory Selling Value
      const totalVal = prodData.reduce((acc, item) => {
        const price = parseFloat(item.selling_price || item.price || 0);
        const qty = parseInt(item.stock ?? item.quantity ?? 0);
        return acc + price * qty;
      }, 0);

      // Total Sales & Sales Due
      const totalSalesVal = salesData.reduce((acc, item) => acc + (parseFloat(item.grand_total || 0)), 0);
      const salesDueVal = salesData.reduce((acc, item) => acc + (parseFloat(item.due_amount || 0)), 0);

      // Total Purchases & Purchase Due
      const totalPurchaseVal = purchaseData.reduce((acc, item) => acc + (parseFloat(item.grand_total || 0)), 0);
      const purchaseDueVal = purchaseData.reduce((acc, item) => acc + (parseFloat(item.due_amount || 0)), 0);

      setStats({
        totalProducts: prodData.length,
        totalCategories: catData.length,
        lowStock: lowStockItems.length,
        totalValue: totalVal,
        totalSales: totalSalesVal,
        salesDue: salesDueVal,
        totalPurchases: totalPurchaseVal,
        purchaseDue: purchaseDueVal
      });

      setLowStockAlerts(lowStockItems);
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 bg-slate-50 min-h-screen text-slate-800">
      
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Welcome back,{" "}
            <span className="font-semibold text-slate-700">{userName}</span>!
          </p>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        
        {/* Total Products */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Products
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {loading ? <Loader2 className="w-5 h-5 animate-spin text-slate-400" /> : stats.totalProducts.toLocaleString()}
            </h2>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Categories
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {loading ? <Loader2 className="w-5 h-5 animate-spin text-slate-400" /> : stats.totalCategories.toLocaleString()}
            </h2>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        {/* Low Stock */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Low Stock Items
            </p>
            <h2 className="text-2xl font-bold text-rose-600 mt-1">
              {loading ? <Loader2 className="w-5 h-5 animate-spin text-slate-400" /> : stats.lowStock.toLocaleString()}
            </h2>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* Total Inventory Value */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Inventory Value
            </p>
            <h2 className="text-2xl font-bold text-emerald-600 mt-1">
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
              ) : (
                `₹${stats.totalValue.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
              )}
            </h2>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Secondary Financial Summary Grid (Sales, Sales Due, Purchases, Purchase Due) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        
        {/* Total Sales Summary */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Sales
            </p>
            <h2 className="text-2xl font-bold text-indigo-600 mt-1">
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
              ) : (
                `₹${stats.totalSales.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
              )}
            </h2>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Sales Due (Customer Receivables) */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Sales Due
            </p>
            <h2 className="text-2xl font-bold text-sky-600 mt-1">
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
              ) : (
                `₹${stats.salesDue.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
              )}
            </h2>
          </div>
          <div className="p-3 bg-sky-50 text-sky-600 rounded-lg">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Total Purchases Summary */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Purchases
            </p>
            <h2 className="text-2xl font-bold text-amber-600 mt-1">
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
              ) : (
                `₹${stats.totalPurchases.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
              )}
            </h2>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* Purchase Due (Vendor Payables) */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Purchase Due
            </p>
            <h2 className="text-2xl font-bold text-rose-600 mt-1">
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
              ) : (
                `₹${stats.purchaseDue.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
              )}
            </h2>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Recent Products Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-bold text-slate-800 text-lg">
              Recent Products
            </h2>
            <span className="text-xs font-medium text-slate-500">
              Latest 8 Items
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs uppercase font-semibold text-slate-500 tracking-wider">
                <tr>
                  <th className="py-3 px-6">ID</th>
                  <th className="py-3 px-6">Product Name</th>
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Selling Price</th>
                  <th className="py-3 px-6 text-center">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-1 text-indigo-600" />
                      Loading products...
                    </td>
                  </tr>
                ) : products.length > 0 ? (
                  products.slice(0, 8).map((row) => {
                    const currentStock = Number(row.stock ?? row.quantity ?? 0);
                    const sellingPrice = parseFloat(row.selling_price || row.price || 0);

                    return (
                      <tr
                        key={row.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3.5 px-6 font-mono text-xs text-slate-500">
                          #{row.id}
                        </td>
                        <td className="py-3.5 px-6 font-medium text-slate-800">
                          {row.product_name || row.name}
                        </td>
                        <td className="py-3.5 px-6 text-slate-500 text-xs font-medium">
                          {row.category?.name || row.category?.category_name || "Uncategorized"}
                        </td>
                        <td className="py-3.5 px-6 text-slate-700 font-semibold">
                          ₹
                          {sellingPrice.toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className="py-3.5 px-6 text-center">
                          {currentStock <= 5 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                              {currentStock} Units
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {currentStock} Units
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-slate-400">
                      No products found in stock.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-slate-800 text-lg">
                Low Stock Alerts
              </h2>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="py-8 text-center text-slate-400">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto mb-1 text-rose-500" />
                  <p className="text-xs">Checking inventory levels...</p>
                </div>
              ) : lowStockAlerts.length > 0 ? (
                lowStockAlerts.slice(0, 6).map((item) => {
                  const currentStock = Number(item.stock ?? item.quantity ?? 0);
                  return (
                    <div
                      key={item.id}
                      className="flex justify-between items-center p-3 rounded-lg bg-slate-50 border border-slate-100"
                    >
                      <div>
                        <p className="font-medium text-slate-800 text-sm">
                          {item.product_name || item.name}
                        </p>
                        <p className="text-xs text-rose-600 font-medium mt-0.5">
                          Only {currentStock} remaining
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 bg-rose-100 text-rose-700 rounded">
                        Refill Needed
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-600">
                    All stock levels are healthy!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;