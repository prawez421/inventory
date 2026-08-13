import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  RotateCcw, 
  ArrowLeft, 
  Building2, 
  AlertCircle, 
  PackageX, 
  CheckCircle2,
  Loader2,
  CheckSquare,
  Square,
  RefreshCw,
  Zap
} from 'lucide-react';

// API Service Imports
import { 
  getSuppliers, 
  getPurchases, 
  getPurchaseById, 
  createPurchaseReturn 
} from '../../api/Axios';

const PurchaseReturn = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryRefNo = searchParams.get('ref');

  // State Management
  const [suppliers, setSuppliers] = useState([]);
  const [purchasesList, setPurchasesList] = useState([]);
  
  const [supplierId, setSupplierId] = useState('');
  const [purchaseId, setPurchaseId] = useState('');
  const [returnReason, setReturnReason] = useState('Damaged Product');
  
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ==========================================
  // 1. INITIAL LOAD (Suppliers & Purchases)
  // ==========================================
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [supRes, purRes] = await Promise.all([
          getSuppliers(),
          getPurchases()
        ]);

        const loadedSuppliers = Array.isArray(supRes.data) ? supRes.data : supRes.data?.data || [];
        const loadedPurchases = Array.isArray(purRes.data) ? purRes.data : purRes.data?.data || [];

        setSuppliers(loadedSuppliers);
        setPurchasesList(loadedPurchases);

        // Auto Select if query param `ref` exists
        if (queryRefNo) {
          const matched = loadedPurchases.find(
            p => p.purchase_no === queryRefNo || p.reference_no === queryRefNo || p.id === parseInt(queryRefNo)
          );
          if (matched) {
            setSupplierId(matched.supplier_id);
            setPurchaseId(matched.id);
            fetchInvoiceItems(matched.id);
          }
        }
      } catch (error) {
        console.error("Error fetching return initial data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [queryRefNo]);

  // ==========================================
  // 2. FETCH ITEMS OF SELECTED PURCHASE INVOICE
  // ==========================================
  const fetchInvoiceItems = async (pId) => {
    if (!pId) {
      setItems([]);
      return;
    }

    try {
      setLoadingItems(true);
      const res = await getPurchaseById(pId);
      const purchaseData = res.data?.data || res.data;

      if (purchaseData && purchaseData.items) {
        const mappedItems = purchaseData.items.map(item => ({
          product_id: item.product_id,
          product_name: item.product?.product_name || item.product?.name || `Product #${item.product_id}`,
          purchasedQty: parseFloat(item.quantity) || 0,
          unit: item.unit?.name || item.product?.unit?.name || 'Pcs',
          price: parseFloat(item.unit_price || item.price) || 0,
          gst: parseFloat(item.tax || item.gst_percent) || 0,
          returnQty: 0,
          isSelected: false // Bulk selection control
        }));

        setItems(mappedItems);
        if (purchaseData.supplier_id) {
          setSupplierId(purchaseData.supplier_id);
        }
      }
    } catch (error) {
      console.error("Error loading purchase items:", error);
      alert("Failed to load invoice items details.");
    } finally {
      setLoadingItems(false);
    }
  };

  const handleInvoiceChange = (e) => {
    const val = e.target.value;
    setPurchaseId(val);
    fetchInvoiceItems(val);
  };

  // Individual item qty change
  const handleReturnQtyChange = (index, qty) => {
    const updated = [...items];
    const val = parseFloat(qty) || 0;
    const maxQty = updated[index].purchasedQty;
    const finalQty = val > maxQty ? maxQty : val;

    updated[index].returnQty = finalQty;
    updated[index].isSelected = finalQty > 0;
    setItems(updated);
  };

  // Checkbox toggle per row
  const handleToggleSelectRow = (index) => {
    const updated = [...items];
    const currentStatus = updated[index].isSelected;
    updated[index].isSelected = !currentStatus;

    if (!currentStatus) {
      // Checked -> Fill full purchased Qty automatically
      updated[index].returnQty = updated[index].purchasedQty;
    } else {
      // Unchecked -> Reset Qty to 0
      updated[index].returnQty = 0;
    }

    setItems(updated);
  };

  // ==========================================
  // BULK ACTIONS HANDLERS
  // ==========================================
  
  // Toggle All Checkboxes
  const handleSelectAll = () => {
    const allSelected = items.length > 0 && items.every(i => i.isSelected);
    const updated = items.map(item => ({
      ...item,
      isSelected: !allSelected,
      returnQty: !allSelected ? item.purchasedQty : 0
    }));
    setItems(updated);
  };

  // Bulk Return Full Qty for Selected Items
  const handleBulkFullReturn = () => {
    if (items.length === 0) return;
    const updated = items.map(item => ({
      ...item,
      isSelected: true,
      returnQty: item.purchasedQty
    }));
    setItems(updated);
  };

  // Bulk Reset All Quantities
  const handleResetAll = () => {
    const updated = items.map(item => ({
      ...item,
      isSelected: false,
      returnQty: 0
    }));
    setItems(updated);
  };

  const calculateTotalReturn = () => {
    return items.reduce((sum, item) => sum + (item.returnQty * item.price), 0);
  };

  const totalReturnItemsCount = items.filter((item) => item.returnQty > 0).length;
  const isAllSelected = items.length > 0 && items.every(i => i.isSelected);

  // ==========================================
  // 3. SUBMIT PURCHASE RETURN TO BACKEND API
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!supplierId || !purchaseId) {
      alert("Please select both Supplier and Purchase Invoice!");
      return;
    }

    const returnItems = items.filter((item) => item.returnQty > 0);

    if (returnItems.length === 0) {
      alert("Please select at least 1 item quantity to return.");
      return;
    }

    const payload = {
      purchase_id: parseInt(purchaseId),
      supplier_id: parseInt(supplierId),
      reason: returnReason,
      items: returnItems.map(item => ({
        product_id: item.product_id,
        return_qty: item.returnQty,
        unit_price: item.price,
        tax: item.gst
      }))
    };

    try {
      setSubmitting(true);
      const response = await createPurchaseReturn(payload);

      if (response.status === 201 || response.data?.status === true) {
        alert("Purchase Return Processed & Stock Deducted Successfully!");
        navigate('/purchase/list');
      }
    } catch (error) {
      console.error("Purchase return error:", error);
      alert(error.response?.data?.message || "Failed to process purchase return.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-100 text-slate-600">
        <Loader2 className="w-10 h-10 animate-spin text-rose-600 mb-2" />
        <p className="text-sm font-semibold">Loading Invoices & Suppliers Data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 bg-slate-100 min-h-screen text-slate-800">
      
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl flex items-center justify-center">
            <RotateCcw className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Purchase Return Entry</h1>
            <p className="text-slate-500 text-xs mt-0.5">Return single or bulk goods to supplier and adjust stock automatically.</p>
          </div>
        </div>

        <button 
          type="button"
          onClick={() => navigate('/purchase/list')}
          className="flex items-center gap-2 bg-white text-slate-700 px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm text-xs font-semibold hover:bg-slate-50 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Purchase List
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: Selection Details */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-600"></div>
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-rose-600" /> 1. Invoice & Supplier Mapping
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Select Supplier *</label>
              <select 
                value={supplierId} 
                onChange={(e) => setSupplierId(e.target.value)} 
                required 
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:bg-white focus:border-rose-600 transition-colors cursor-pointer"
              >
                <option value="">Choose Supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.supplier_name || s.company_name || s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Select Purchase Invoice *</label>
              <select 
                value={purchaseId} 
                onChange={handleInvoiceChange} 
                required 
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:bg-white focus:border-rose-600 transition-colors cursor-pointer"
              >
                <option value="">Choose Purchase Voucher</option>
                {purchasesList.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.purchase_no || `PUR-${p.id}`} {p.reference_no ? `(${p.reference_no})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Return Reason *</label>
              <select 
                value={returnReason} 
                onChange={(e) => setReturnReason(e.target.value)} 
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:bg-white focus:border-rose-600 transition-colors cursor-pointer"
              >
                <option value="Damaged Product">Damaged Product</option>
                <option value="Wrong Item Delivered">Wrong Item Delivered</option>
                <option value="Quality Issue">Quality Issue</option>
                <option value="Excess Stock">Excess Stock</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Items Table with Bulk Actions */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          
          {/* Header & Bulk Controls Toolbar */}
          <div className="p-5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                <PackageX className="w-4 h-4 text-rose-600" /> 2. Items Eligible for Return
              </h2>
              <span className="text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-3 py-0.5 rounded-full mt-1 inline-block">
                Items Selected: {totalReturnItemsCount} of {items.length}
              </span>
            </div>

            {/* Bulk Action Buttons */}
            {items.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleBulkFullReturn}
                  className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                  title="Return 100% quantity for all items"
                >
                  <Zap className="w-3.5 h-3.5" /> Return All Full Qty
                </button>

                <button
                  type="button"
                  onClick={handleResetAll}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Reset all return quantities"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reset Qty
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100/70 text-slate-600 uppercase text-xs font-bold border-b border-slate-200">
                  <th className="p-4 w-12 text-center">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      disabled={items.length === 0}
                      className="text-slate-600 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Select / Deselect All Items"
                    >
                      {isAllSelected ? (
                        <CheckSquare className="w-5 h-5 text-rose-600" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400" />
                      )}
                    </button>
                  </th>
                  <th className="p-4 min-w-[200px]">Product Description</th>
                  <th className="p-4 text-center">Purchased Qty</th>
                  <th className="p-4 text-right">Unit Price (₹)</th>
                  <th className="p-4 text-center w-36">Return Qty</th>
                  <th className="p-4 text-right">Refund Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {loadingItems ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-1 text-rose-600" />
                      Loading invoice items...
                    </td>
                  </tr>
                ) : items.length > 0 ? (
                  items.map((item, index) => {
                    const itemRefund = item.returnQty * item.price;
                    return (
                      <tr 
                        key={item.product_id || index} 
                        className={`transition-colors ${
                          item.isSelected ? 'bg-rose-50/20' : 'hover:bg-slate-50/50'
                        }`}
                      >
                        {/* Checkbox per Row */}
                        <td className="p-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleSelectRow(index)}
                            className="text-slate-600 hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            {item.isSelected ? (
                              <CheckSquare className="w-5 h-5 text-rose-600" />
                            ) : (
                              <Square className="w-5 h-5 text-slate-400" />
                            )}
                          </button>
                        </td>

                        <td className="p-4 font-bold text-slate-900">{item.product_name}</td>
                        <td className="p-4 text-center font-medium text-slate-600">
                          {item.purchasedQty} {item.unit}
                        </td>
                        <td className="p-4 text-right font-medium text-slate-600">₹{item.price.toFixed(2)}</td>
                        <td className="p-4">
                          <input
                            type="number"
                            min="0"
                            max={item.purchasedQty}
                            value={item.returnQty}
                            onChange={(e) => handleReturnQtyChange(index, e.target.value)}
                            className={`w-full border rounded-xl p-2 text-center font-bold text-sm focus:outline-none transition-colors ${
                              item.returnQty > 0 
                                ? 'border-rose-500 bg-rose-50/40 text-rose-900' 
                                : 'border-slate-300 bg-white text-slate-800 focus:border-rose-500'
                            }`}
                          />
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          ₹{itemRefund.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-400">
                      Select a purchase invoice to populate returnable items.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: Summary Cards & Submit Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 leading-relaxed space-y-1">
              <p className="font-bold text-slate-800 text-sm">Return Policy & Stock Adjustment:</p>
              <p>Submitting this form will automatically decrease stock quantities from your store warehouse for all selected return items and create a debit note credit against the vendor.</p>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg flex flex-col justify-between space-y-4">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                Refund Summary
              </p>
              <div className="flex justify-between items-center mt-3">
                <span className="text-sm font-semibold text-slate-300">Total Return Credit:</span>
                <span className="text-2xl font-black text-rose-400">₹{calculateTotalReturn().toFixed(2)}</span>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={submitting}
              className="w-full bg-rose-600 hover:bg-rose-500 active:bg-rose-700 disabled:bg-slate-700 text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Processing Return...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Process Purchase Return
                </>
              )}
            </button>
          </div>

        </div>

      </form>
    </div>
  );
};

export default PurchaseReturn;