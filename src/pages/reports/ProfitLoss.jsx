import React, { useState, useEffect, useCallback } from 'react';
import { getProfitLoss } from '../../api/Axios';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  Receipt,
  ShoppingBag,
  Download,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const EMPTY_FINANCIALS = {
  totalSales: 0,
  costOfGoodsSold: 0,
  grossProfit: 0,
  expenses: [],
  totalExpenses: 0,
  netProfit: 0,
  profitMargin: 0
};

const ProfitLoss = () => {
  const [dateFilter, setDateFilter] = useState('today');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  const [financials, setFinancials] = useState(EMPTY_FINANCIALS);

  // Date Range Helper
  const getDateRange = useCallback((filter) => {
    const now = new Date();
    let start = new Date();
    let end = new Date();

    if (filter === 'today') {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    } else if (filter === 'this_month') {
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    } else if (filter === 'custom' && startDate && endDate) {
      start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
    }

    const formatDateStr = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };

    return {
      startStr: formatDateStr(start),
      endStr: formatDateStr(end)
    };
  }, [startDate, endDate]);

  const fetchProfitLossData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { startStr, endStr } = getDateRange(dateFilter);
      const response = await getProfitLoss(startStr, endStr);

      if (response && response.data) {
        const payload = response.data.data || response.data;

        // --- COGS Calculation: Buy Price * Sold Items ---
        const purchaseItems = payload.purchase_items || payload.purchaseItems || payload.items || [];
        
        let calculatedCOGS = 0;

        if (Array.isArray(purchaseItems) && purchaseItems.length > 0) {
          calculatedCOGS = purchaseItems.reduce((sum, item) => {
            const soldQty = Number(item.quantity ?? item.qty ?? item.sold_quantity ?? 0);
            const buyPrice = Number(item.unit_price ?? item.buy_price ?? item.cost_price ?? 0);
            return sum + (soldQty * buyPrice);
          }, 0);
        } else {
          // Fallback agar backend se directly cogs numeric field aati ho
          calculatedCOGS = Number(payload.costOfGoodsSold ?? payload.cogs ?? payload.cost_of_goods_sold ?? 0);
        }

        const totalSales = Number(payload.totalSales ?? payload.total_sales ?? 0);
        const grossProfit = totalSales - calculatedCOGS;
        const expenses = Array.isArray(payload.expenses) ? payload.expenses : [];
        const totalExpenses = Number(payload.totalExpenses ?? payload.total_expenses ?? 0);
        const netProfit = grossProfit - totalExpenses;
        const profitMargin = totalSales > 0 ? (netProfit / totalSales) * 100 : 0;

        setFinancials({
          totalSales,
          costOfGoodsSold: calculatedCOGS,
          grossProfit,
          expenses,
          totalExpenses,
          netProfit,
          profitMargin
        });
        setHasLoadedOnce(true);
      } else {
        throw new Error('Empty response from server');
      }
    } catch (err) {
      console.error('Profit & Loss fetch failed:', err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Data load nahi ho paaya. Please try again.'
      );
      if (!hasLoadedOnce) {
        setFinancials(EMPTY_FINANCIALS);
      }
    } finally {
      setLoading(false);
    }
  }, [dateFilter, getDateRange, hasLoadedOnce]);

  useEffect(() => {
    if (dateFilter !== 'custom' || (startDate && endDate)) {
      fetchProfitLossData();
    }
  }, [dateFilter, startDate, endDate, fetchProfitLossData]);

  const isProfit = financials.netProfit >= 0;

  const formatCurrency = (val) => {
    return Number(val || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="w-full p-4 md:p-6 bg-slate-50 min-h-screen text-slate-800">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-5 rounded-2xl shadow-sm border border-slate-200 mb-6 gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <PieChart className="w-6 h-6 text-indigo-600" /> Profit & Loss Report
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Apne Karobar Ka Real-time Munafa Aur Nuqsan Dekhein
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchProfitLossData}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-2 rounded-xl font-bold text-xs border border-indigo-200 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Report
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={() => setDateFilter('today')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              dateFilter === 'today' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Today
          </button>
          <button
            onClick={() => setDateFilter('this_month')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              dateFilter === 'this_month' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            This Month
          </button>
          <button
            onClick={() => setDateFilter('custom')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              dateFilter === 'custom' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Custom Range
          </button>
        </div>

        {dateFilter === 'custom' && (
          <div className="flex items-center gap-2 w-full md:w-auto">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-600"
            />
            <span className="text-xs text-slate-400 font-bold">To</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-600"
            />
          </div>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-3 rounded-xl mb-6">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Net Profit Banner */}
      <div className={`p-5 rounded-2xl border shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4 ${
        isProfit ? 'bg-emerald-500/10 border-emerald-200 text-emerald-950' : 'bg-rose-500/10 border-rose-200 text-rose-950'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl ${isProfit ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
            {isProfit ? <CheckCircle2 className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Net Financial Status</span>
            <h2 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2 mt-0.5">
              {isProfit ? 'Net Profit: ' : 'Net Loss: '}
              <span>₹{formatCurrency(Math.abs(financials.netProfit))}</span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-slate-200/60 shadow-xs">
          <span className="text-xs font-semibold text-slate-600">Net Margin:</span>
          <span className={`text-sm font-bold flex items-center gap-0.5 ${isProfit ? 'text-emerald-600' : 'text-rose-600'}`}>
            {isProfit ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            {financials.profitMargin.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Sales Revenue</p>
            <h3 className="text-xl font-bold text-slate-900 mt-1">₹{formatCurrency(financials.totalSales)}</h3>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><ShoppingBag className="w-6 h-6" /></div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Cost of Goods (COGS)</p>
            <h3 className="text-xl font-bold text-amber-600 mt-1">₹{formatCurrency(financials.costOfGoodsSold)}</h3>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><Receipt className="w-6 h-6" /></div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Gross Profit</p>
            <h3 className="text-xl font-bold text-indigo-600 mt-1">₹{formatCurrency(financials.grossProfit)}</h3>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><TrendingUp className="w-6 h-6" /></div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Total Expenses</p>
            <h3 className="text-xl font-bold text-rose-600 mt-1">₹{formatCurrency(financials.totalExpenses)}</h3>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl"><TrendingDown className="w-6 h-6" /></div>
        </div>
      </div>

      {/* Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" /> Income Breakdown
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between p-3 bg-slate-50 rounded-xl font-semibold">
              <span>Gross Sales Revenue</span>
              <span>₹{formatCurrency(financials.totalSales)}</span>
            </div>
            <div className="flex justify-between p-3 bg-amber-50/50 text-amber-900 rounded-xl font-semibold">
              <div>
                <span>Less: COGS</span>
                <p className="text-[10px] text-amber-700/80 font-normal">
                  (Buy Price × Sold Items)
                </p>
              </div>
              <span>- ₹{formatCurrency(financials.costOfGoodsSold)}</span>
            </div>
            <div className="flex justify-between p-3 bg-indigo-50/60 text-indigo-950 rounded-xl font-bold">
              <span>Gross Profit</span>
              <span>₹{formatCurrency(financials.grossProfit)}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-rose-600" /> Operating Expenses
            </h3>
            <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100">
              Total: ₹{formatCurrency(financials.totalExpenses)}
            </span>
          </div>
          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {loading && !hasLoadedOnce ? (
              <p className="text-xs text-slate-400 text-center py-4">Loading...</p>
            ) : (!financials.expenses || financials.expenses.length === 0) ? (
              <p className="text-xs text-slate-400 text-center py-4">Is duration me koi kharcha nahi milaa.</p>
            ) : (
              financials.expenses.map((exp, index) => (
                <div key={exp.id || index} className="flex justify-between items-center p-2.5 hover:bg-slate-50 rounded-lg text-xs border border-slate-100 transition-colors">
                  <div>
                    <p className="font-bold text-slate-800">{exp.title || exp.name || 'Expense'}</p>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">{exp.category || 'Other'}</span>
                  </div>
                  <span className="font-bold text-rose-600">- ₹{formatCurrency(exp.amount)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default ProfitLoss;