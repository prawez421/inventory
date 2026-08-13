import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Save, 
  FileText, 
  Building2, 
  Calendar, 
  Hash, 
  Warehouse, 
  CreditCard, 
  Package,
  Loader2,
  CheckCircle2
} from 'lucide-react';

import { 
  getSuppliers, 
  getWarehouses, 
  getProducts, 
  getUnits,
  createPurchase 
} from '../../api/Axios';

const NewPurchase = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [units, setUnits] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // 1. Basic Purchase Info
  const [formData, setFormData] = useState({
    purchase_no: 'PUR-' + Math.floor(100000 + Math.random() * 900000),
    purchase_date: new Date().toISOString().split('T')[0],
    supplier_id: '',
    warehouse_id: '',
    reference_no: '',
    notes: '',
    payment_method: 'Cash',
    paid_amount: 0,
  });

  // 2. Product Items Table (Added buy_price & selling_price)
  const [items, setItems] = useState([
    { 
      id: Date.now(), 
      product_id: '', 
      unit_id: '', 
      unit: '-', 
      quantity: 1, 
      unit_price: 0,     // Buy Price (Purchase Cost)
      selling_price: 0,  // Selling Price (Sales Rate)
      discount: 0, 
      tax: 18, 
      total: 0 
    }
  ]);

  // 3. Payment & Totals Summary
  const [summary, setSummary] = useState({
    subtotal: 0,
    discount_amount: 0,
    tax_amount: 0,
    grand_total: 0,
    due_amount: 0,
    payment_status: 'Due'
  });

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const results = await Promise.allSettled([
          getSuppliers(),
          getWarehouses(),
          getProducts(),
          getUnits()
        ]);

        const [suppliersRes, warehousesRes, productsRes, unitsRes] = results;

        if (suppliersRes.status === 'fulfilled') setSuppliers(suppliersRes.value.data?.data || suppliersRes.value.data || []);
        if (warehousesRes.status === 'fulfilled') setWarehouses(warehousesRes.value.data?.data || warehousesRes.value.data || []);
        if (productsRes.status === 'fulfilled') setProducts(productsRes.value.data?.data || productsRes.value.data || []);
        if (unitsRes.status === 'fulfilled') setUnits(unitsRes.value.data?.data || unitsRes.value.data || []);

      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    updatedItems[index][field] = value;

    if (field === 'product_id') {
      const selectedProduct = products.find(p => p.id === parseInt(value));
      if (selectedProduct) {
        let matchedUnitId = selectedProduct.unit_id || '';
        let matchedUnitName = '-';

        if (selectedProduct.unit && typeof selectedProduct.unit === 'object') {
          matchedUnitName = selectedProduct.unit.name || selectedProduct.unit.unit_name || selectedProduct.unit.short_name || '-';
          matchedUnitId = selectedProduct.unit.id || matchedUnitId;
        } else if (selectedProduct.unit_id) {
          const foundUnit = units.find(u => u.id === parseInt(selectedProduct.unit_id));
          if (foundUnit) {
            matchedUnitName = foundUnit.name || foundUnit.unit_name || foundUnit.short_name || '-';
          }
        }

        updatedItems[index].unit_id = matchedUnitId;
        updatedItems[index].unit = matchedUnitName;
        // Auto-fill Buy Price (Purchase Price)
        updatedItems[index].unit_price = selectedProduct.purchase_price || selectedProduct.cost_price || selectedProduct.price || 0;
        // Auto-fill Selling Price
        updatedItems[index].selling_price = selectedProduct.selling_price || selectedProduct.sales_price || selectedProduct.mrp || 0;
      }
    }

    if (field === 'unit_id') {
      const selectedUnit = units.find(u => u.id === parseInt(value));
      updatedItems[index].unit = selectedUnit ? (selectedUnit.name || selectedUnit.unit_name || selectedUnit.short_name) : '-';
    }

    const qty = parseFloat(updatedItems[index].quantity) || 0;
    const buyPrice = parseFloat(updatedItems[index].unit_price) || 0;
    const disc = parseFloat(updatedItems[index].discount) || 0;
    const tax = parseFloat(updatedItems[index].tax) || 0;

    const baseAmount = qty * buyPrice - disc;
    const taxAmount = (baseAmount * tax) / 100;
    updatedItems[index].total = baseAmount + taxAmount;

    setItems(updatedItems);
  };

  const addItemRow = () => {
    setItems([
      ...items,
      { 
        id: Date.now(), 
        product_id: '', 
        unit_id: '', 
        unit: '-', 
        quantity: 1, 
        unit_price: 0, 
        selling_price: 0, 
        discount: 0, 
        tax: 18, 
        total: 0 
      }
    ]);
  };

  const removeItemRow = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // Recalculations
  useEffect(() => {
    let sub = 0;
    let taxAmt = 0;
    let discAmt = 0;

    items.forEach((item) => {
      const q = parseFloat(item.quantity) || 0;
      const p = parseFloat(item.unit_price) || 0;
      const d = parseFloat(item.discount) || 0;
      const t = parseFloat(item.tax) || 0;

      const base = q * p - d;
      sub += q * p;
      discAmt += d;
      taxAmt += (base * t) / 100;
    });

    const grand = sub - discAmt + taxAmt;
    const paid = parseFloat(formData.paid_amount) || 0;
    const due = grand - paid;

    let status = 'Due';
    if (paid >= grand && grand > 0) {
      status = 'Paid';
    } else if (paid > 0 && paid < grand) {
      status = 'Partial';
    }

    setSummary({
      subtotal: sub,
      discount_amount: discAmt,
      tax_amount: taxAmt,
      grand_total: grand,
      due_amount: due < 0 ? 0 : due,
      payment_status: status
    });
  }, [items, formData.paid_amount]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.supplier_id || !formData.warehouse_id || !formData.purchase_no) {
      alert("Please fill all required supplier, warehouse and purchase details!");
      return;
    }

    const validItems = items.filter(item => item.product_id !== '');
    if (validItems.length === 0) {
      alert("Please select at least one valid product!");
      return;
    }

    const payload = {
      purchase_no: formData.purchase_no,
      purchase_date: formData.purchase_date,
      supplier_id: parseInt(formData.supplier_id),
      warehouse_id: parseInt(formData.warehouse_id),
      reference_no: formData.reference_no,
      notes: formData.notes,
      
      subtotal: summary.subtotal,
      discount_amount: summary.discount_amount,
      tax_amount: summary.tax_amount,
      grand_total: summary.grand_total,
      paid_amount: parseFloat(formData.paid_amount) || 0,
      due_amount: summary.due_amount,
      payment_status: summary.payment_status,
      payment_method: formData.payment_method,

      items: validItems.map(item => ({
        product_id: parseInt(item.product_id),
        unit_id: item.unit_id ? parseInt(item.unit_id) : null,
        quantity: parseFloat(item.quantity),
        unit_price: parseFloat(item.unit_price),       // Buy Price
        selling_price: parseFloat(item.selling_price), // Selling Price
        discount: parseFloat(item.discount) || 0,
        tax: parseFloat(item.tax) || 0,
        total: parseFloat(item.total)
      }))
    };

    try {
      setSubmitting(true);
      const response = await createPurchase(payload);
      
      if (response.status === 201 || response.data?.status === 'success' || response.data?.status === true) {
        alert("Purchase Added Successfully!");
        
        setFormData({
          purchase_no: 'PUR-' + Math.floor(100000 + Math.random() * 900000),
          purchase_date: new Date().toISOString().split('T')[0],
          supplier_id: '',
          warehouse_id: '',
          reference_no: '',
          notes: '',
          payment_method: 'Cash',
          paid_amount: 0,
        });
        setItems([
          { id: Date.now(), product_id: '', unit_id: '', unit: '-', quantity: 1, unit_price: 0, selling_price: 0, discount: 0, tax: 18, total: 0 }
        ]);
      }
    } catch (error) {
      console.error("Purchase Submission Error:", error);
      alert(error.response?.data?.message || "Failed to save purchase entry.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-600">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-2" />
        <p className="text-sm font-semibold">Loading Suppliers & Master Data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 bg-gray-50 min-h-screen text-gray-800">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-xl shadow-sm border border-gray-200 mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-xl shadow-sm">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Purchase Add</h1>
            <p className="text-gray-500 text-xs mt-0.5">Create new purchase record and update inventory stock.</p>
          </div>
        </div>
        <button 
          type="button" 
          onClick={() => window.history.back()}
          className="bg-white hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold border border-gray-300 shadow-sm transition-all flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Purchase List
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: Basic Purchase Details */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600"></div>
          <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-600" /> Purchase Basic Details
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5 flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-gray-400" /> Purchase No *
              </label>
              <input 
                type="text" 
                name="purchase_no" 
                value={formData.purchase_no} 
                onChange={handleInputChange} 
                required 
                className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 font-semibold outline-none" 
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gray-400" /> Purchase Date *
              </label>
              <input 
                type="date" 
                name="purchase_date" 
                value={formData.purchase_date} 
                onChange={handleInputChange} 
                required 
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-blue-600" 
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">
                Supplier *
              </label>
              <select 
                name="supplier_id" 
                value={formData.supplier_id} 
                onChange={handleInputChange} 
                required 
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-blue-600 cursor-pointer"
              >
                <option value="">Choose Supplier</option>
                {suppliers.map((sup) => (
                  <option key={sup.id} value={sup.id}>
                    {sup.supplier_name || sup.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5 flex items-center gap-1">
                <Warehouse className="w-3.5 h-3.5 text-gray-400" /> Warehouse *
              </label>
              <select 
                name="warehouse_id" 
                value={formData.warehouse_id} 
                onChange={handleInputChange} 
                required 
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-blue-600 cursor-pointer"
              >
                <option value="">Select Warehouse</option>
                {warehouses.map((wh) => (
                  <option key={wh.id} value={wh.id}>
                    {wh.warehouse_name || wh.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5 flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-gray-400" /> Reference No (Bill/Inv)
              </label>
              <input 
                type="text" 
                name="reference_no" 
                placeholder="e.g. INV-458" 
                value={formData.reference_no} 
                onChange={handleInputChange} 
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-blue-600" 
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-gray-400" /> Notes
              </label>
              <input 
                type="text" 
                name="notes" 
                placeholder="Additional comments..." 
                value={formData.notes} 
                onChange={handleInputChange} 
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-blue-600" 
              />
            </div>
          </div>
        </div>

        {/* Section 2: Product Items Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
              <Package className="w-4 h-4 text-blue-600" /> Product Items
            </h2>
            <span className="text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full">
              Items: {items.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-600 uppercase text-xs font-bold border-b border-gray-200">
                <tr>
                  <th className="p-3.5 min-w-[200px]">Product</th>
                  <th className="p-3.5 w-28 text-center">Unit</th>
                  <th className="p-3.5 w-24 text-center">Qty</th>
                  <th className="p-3.5 w-28 text-right">Buy Price (₹)</th>
                  <th className="p-3.5 w-28 text-right">Selling Price (₹)</th>
                  <th className="p-3.5 w-24 text-right">Discount (₹)</th>
                  <th className="p-3.5 w-24 text-center">Tax (%)</th>
                  <th className="p-3.5 w-32 text-right">Total (₹)</th>
                  <th className="p-3.5 w-14 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                    
                    {/* Product Select */}
                    <td className="p-3">
                      <select 
                        value={item.product_id} 
                        onChange={(e) => handleItemChange(index, 'product_id', e.target.value)} 
                        required 
                        className="w-full bg-white border border-gray-300 rounded-md p-2 text-sm text-gray-800 focus:border-blue-600 cursor-pointer"
                      >
                        <option value="">Select Item</option>
                        {products.map((prod) => (
                          <option key={prod.id} value={prod.id}>
                            {prod.name || prod.product_name}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Unit Select */}
                    <td className="p-3">
                      <select 
                        value={item.unit_id} 
                        onChange={(e) => handleItemChange(index, 'unit_id', e.target.value)} 
                        className="w-full bg-white border border-gray-300 rounded-md p-2 text-sm text-gray-800 focus:border-blue-600 text-center font-medium cursor-pointer"
                      >
                        <option value="">Select Unit</option>
                        {units.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name || u.unit_name || u.short_name}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Qty */}
                    <td className="p-3">
                      <input 
                        type="number" 
                        min="1" 
                        value={item.quantity} 
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} 
                        className="w-full bg-white border border-gray-300 rounded-md p-2 text-sm text-center font-bold text-gray-900 focus:border-blue-600" 
                      />
                    </td>

                    {/* Buy Price (Purchase Price) */}
                    <td className="p-3">
                      <input 
                        type="number" 
                        min="0" 
                        step="0.01"
                        value={item.unit_price} 
                        onChange={(e) => handleItemChange(index, 'unit_price', e.target.value)} 
                        className="w-full bg-white border border-gray-300 rounded-md p-2 text-sm text-right font-medium text-gray-800 focus:border-blue-600" 
                        placeholder="0.00"
                      />
                    </td>

                    {/* Selling Price (Sales Price) */}
                    <td className="p-3">
                      <input 
                        type="number" 
                        min="0" 
                        step="0.01"
                        value={item.selling_price} 
                        onChange={(e) => handleItemChange(index, 'selling_price', e.target.value)} 
                        className="w-full bg-emerald-50/50 border border-emerald-300 rounded-md p-2 text-sm text-right font-semibold text-emerald-800 focus:border-emerald-600" 
                        placeholder="0.00"
                      />
                    </td>

                    {/* Discount */}
                    <td className="p-3">
                      <input 
                        type="number" 
                        min="0" 
                        value={item.discount} 
                        onChange={(e) => handleItemChange(index, 'discount', e.target.value)} 
                        className="w-full bg-white border border-gray-300 rounded-md p-2 text-sm text-right text-gray-800 focus:border-blue-600" 
                      />
                    </td>

                    {/* Tax (%) */}
                    <td className="p-3">
                      <input 
                        type="number" 
                        min="0" 
                        value={item.tax} 
                        onChange={(e) => handleItemChange(index, 'tax', e.target.value)} 
                        className="w-full bg-white border border-gray-300 rounded-md p-2 text-sm text-center text-gray-800 focus:border-blue-600" 
                      />
                    </td>

                    {/* Total */}
                    <td className="p-3 text-right">
                      <span className="font-bold text-blue-700 text-sm">
                        ₹{item.total.toFixed(2)}
                      </span>
                    </td>

                    {/* Delete Action */}
                    <td className="p-3 text-center">
                      <button 
                        type="button" 
                        onClick={() => removeItemRow(index)} 
                        disabled={items.length === 1}
                        className={`p-1.5 rounded-md font-bold text-sm transition-colors cursor-pointer ${
                          items.length === 1 
                            ? 'text-gray-300 cursor-not-allowed' 
                            : 'text-red-600 hover:bg-red-50'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <button 
              type="button" 
              onClick={addItemRow} 
              className="bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Product Line
            </button>
          </div>
        </div>

        {/* Section 3: Payment Details & Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-600" /> Payment Details
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Payment Method</label>
                <select 
                  name="payment_method" 
                  value={formData.payment_method} 
                  onChange={handleInputChange} 
                  className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm text-gray-800 cursor-pointer"
                >
                  <option value="Cash">Cash</option>
                  <option value="Bank">Bank</option>
                  <option value="UPI">UPI</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Paid Amount (₹)</label>
                <input 
                  type="number" 
                  name="paid_amount" 
                  value={formData.paid_amount} 
                  onChange={handleInputChange} 
                  className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm font-bold text-gray-900" 
                />
              </div>
            </div>

            <div className="pt-2">
              <span className="text-xs font-bold text-gray-500 uppercase block mb-1">Payment Status:</span>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                summary.payment_status === 'Paid' ? 'bg-green-100 text-green-800' :
                summary.payment_status === 'Partial' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                <CheckCircle2 className="w-3.5 h-3.5" /> {summary.payment_status}
              </span>
            </div>
          </div>

          {/* Billing Totals Panel */}
          <div className="bg-gray-900 text-white p-6 rounded-xl shadow-lg flex flex-col justify-between">
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-800 pb-2">
                Payment Summary
              </h2>

              <div className="flex justify-between text-sm text-gray-300">
                <span>Subtotal:</span>
                <span>₹{summary.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-300">
                <span>Discount Amount:</span>
                <span className="text-red-400">-₹{summary.discount_amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-300">
                <span>Tax Amount:</span>
                <span className="text-emerald-400">+₹{summary.tax_amount.toFixed(2)}</span>
              </div>

              <div className="border-t border-gray-800 pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-base font-bold text-gray-200">Grand Total:</span>
                  <span className="text-2xl font-black text-blue-400">₹{summary.grand_total.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center bg-gray-800 p-3 rounded-lg mt-2 border border-gray-700">
                <span className="text-xs font-bold text-red-400 uppercase">Due Amount:</span>
                <span className="text-base font-bold text-red-400">₹{summary.due_amount.toFixed(2)}</span>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={submitting}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-gray-700 text-white py-3 rounded-lg font-bold text-sm tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving Purchase...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Purchase
                </>
              )}
            </button>
          </div>
        </div>

      </form>
    </div>
  );
};

export default NewPurchase;