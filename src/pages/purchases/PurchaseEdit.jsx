import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  Building2,
  Warehouse,
  Calendar,
  FileText,
  DollarSign,
} from "lucide-react";

import {
  getPurchaseById,
  updatePurchase,
  getSuppliers,
  getWarehouses,
  getProducts,
  getUnits,
} from "../../api/Axios";

export default function PurchaseEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Loading & State variables
  const [pageLoading, setPageLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Dropdowns data
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [units, setUnits] = useState([]);

  // Form main fields
  const [formData, setFormData] = useState({
    purchase_no: "",
    purchase_date: "",
    supplier_id: "",
    warehouse_id: "",
    reference_no: "",
    notes: "",
    payment_status: "Due",
    payment_method: "Cash",
    discount_amount: 0,
    tax_amount: 0,
    paid_amount: 0,
  });

  // Purchase Items list state (Added selling_price)
  const [items, setItems] = useState([
    {
      product_id: "",
      unit_id: "",
      quantity: 1,
      unit_price: 0,     // Buy Price (Purchase Price)
      selling_price: 0,  // Selling Price
      discount: 0,
      tax: 0,
      total: 0,
    },
  ]);

  // ==========================================
  // FETCH INITIAL DROPDOWNS & PURCHASE DETAILS
  // ==========================================
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setPageLoading(true);
        setErrorMessage("");

        // Fetch Dropdown options simultaneously
        const [supRes, whRes, prodRes, unitRes, purchaseRes] =
          await Promise.all([
            getSuppliers(),
            getWarehouses(),
            getProducts(),
            getUnits(),
            getPurchaseById(id),
          ]);

        // Set Dropdowns
        setSuppliers(Array.isArray(supRes.data) ? supRes.data : supRes.data?.data || []);
        setWarehouses(Array.isArray(whRes.data) ? whRes.data : whRes.data?.data || []);
        setProducts(Array.isArray(prodRes.data) ? prodRes.data : prodRes.data?.data || []);
        setUnits(Array.isArray(unitRes.data) ? unitRes.data : unitRes.data?.data || []);

        // Fill Purchase Data
        const p = purchaseRes.data?.data || purchaseRes.data;

        if (p) {
          setFormData({
            purchase_no: p.purchase_no || "",
            purchase_date: p.purchase_date ? p.purchase_date.split("T")[0] : "",
            supplier_id: p.supplier_id || "",
            warehouse_id: p.warehouse_id || "",
            reference_no: p.reference_no || "",
            notes: p.notes || "",
            payment_status: p.payment_status || "Due",
            payment_method: p.payment_method || "Cash",
            discount_amount: parseFloat(p.discount_amount || 0),
            tax_amount: parseFloat(p.tax_amount || 0),
            paid_amount: parseFloat(p.paid_amount || 0),
          });

          // Pre-fill Purchase Items
          if (p.items && p.items.length > 0) {
            const mappedItems = p.items.map((item) => ({
              product_id: item.product_id || "",
              unit_id: item.unit_id || "",
              quantity: parseFloat(item.quantity || 1),
              unit_price: parseFloat(item.unit_price || item.purchase_price || 0),
              selling_price: parseFloat(item.selling_price || item.product?.selling_price || 0),
              discount: parseFloat(item.discount || 0),
              tax: parseFloat(item.tax || 0),
              total: parseFloat(item.total || 0),
            }));
            setItems(mappedItems);
          }
        } else {
          setErrorMessage("Purchase details could not be found.");
        }
      } catch (err) {
        console.error("Error fetching purchase details:", err);
        setErrorMessage(
          err.response?.data?.message || "Failed to load purchase record."
        );
      } finally {
        setPageLoading(false);
      }
    };

    fetchInitialData();
  }, [id]);

  // ==========================================
  // DYNAMIC CALCULATIONS
  // ==========================================
  const calculateSubtotal = () => {
    return items.reduce((acc, item) => acc + (parseFloat(item.total) || 0), 0);
  };

  const subtotal = calculateSubtotal();
  const grandTotal =
    subtotal -
    (parseFloat(formData.discount_amount) || 0) +
    (parseFloat(formData.tax_amount) || 0);
  const dueAmount = grandTotal - (parseFloat(formData.paid_amount) || 0);

  // Sync Payment Status based on Paid vs Grand Total
  const getAutoPaymentStatus = (paid, total) => {
    if (paid >= total && total > 0) return "Paid";
    if (paid > 0 && paid < total) return "Partial";
    return "Due";
  };

  // ==========================================
  // HANDLERS FOR ITEMS
  // ==========================================
  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    const targetItem = { ...updatedItems[index], [field]: value };

    // Auto update Buy Price & Selling Price if product is selected
    if (field === "product_id") {
      const selectedProd = products.find((p) => p.id === parseInt(value));
      if (selectedProd) {
        targetItem.unit_price = parseFloat(selectedProd.purchase_price || selectedProd.cost_price || selectedProd.price || 0);
        targetItem.selling_price = parseFloat(selectedProd.selling_price || selectedProd.sales_price || selectedProd.mrp || 0);
        targetItem.unit_id = selectedProd.unit_id || targetItem.unit_id;
      }
    }

    // Line total calculation based on Buy Price (unit_price)
    const qty = parseFloat(targetItem.quantity) || 0;
    const price = parseFloat(targetItem.unit_price) || 0;
    const disc = parseFloat(targetItem.discount) || 0;
    const tax = parseFloat(targetItem.tax) || 0;

    const baseAmount = qty * price - disc;
    const itemTax = (baseAmount * tax) / 100;
    targetItem.total = Math.max(0, baseAmount + itemTax);

    updatedItems[index] = targetItem;
    setItems(updatedItems);
  };

  const addItemRow = () => {
    setItems([
      ...items,
      {
        product_id: "",
        unit_id: "",
        quantity: 1,
        unit_price: 0,
        selling_price: 0,
        discount: 0,
        tax: 0,
        total: 0,
      },
    ]);
  };

  const removeItemRow = (index) => {
    if (items.length === 1) {
      alert("At least one product item is required.");
      return;
    }
    const filtered = items.filter((_, i) => i !== index);
    setItems(filtered);
  };

  const handleMainChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "paid_amount") {
        const paid = parseFloat(value) || 0;
        updated.payment_status = getAutoPaymentStatus(paid, grandTotal);
      }

      return updated;
    });
  };

  // ==========================================
  // FORM SUBMISSION
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage("");

    // Validate Items
    const invalidItem = items.find(
      (item) => !item.product_id || parseFloat(item.quantity) <= 0
    );

    if (invalidItem) {
      setErrorMessage("Please ensure all items have a valid product and quantity.");
      setSubmitting(false);
      return;
    }

    const payload = {
      ...formData,
      subtotal: subtotal.toFixed(2),
      discount_amount: parseFloat(formData.discount_amount || 0).toFixed(2),
      tax_amount: parseFloat(formData.tax_amount || 0).toFixed(2),
      grand_total: grandTotal.toFixed(2),
      paid_amount: parseFloat(formData.paid_amount || 0).toFixed(2),
      due_amount: dueAmount.toFixed(2),
      items: items.map((i) => ({
        product_id: parseInt(i.product_id),
        unit_id: i.unit_id ? parseInt(i.unit_id) : null,
        quantity: parseFloat(i.quantity),
        unit_price: parseFloat(i.unit_price),       // Buy Price
        selling_price: parseFloat(i.selling_price), // Selling Price
        discount: parseFloat(i.discount || 0),
        tax: parseFloat(i.tax || 0),
        total: parseFloat(i.total),
      })),
    };

    try {
      await updatePurchase(id, payload);
      navigate("/purchase/list");
    } catch (err) {
      console.error("Update purchase failed:", err);
      setErrorMessage(
        err.response?.data?.message || "Failed to update purchase entry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-600">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-2" />
        <p className="text-sm font-semibold">Loading purchase details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto my-8 px-4 sm:px-6 lg:px-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <button
            type="button"
            onClick={() => navigate("/purchase/list")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 mb-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Purchase List
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Edit Purchase Order #{formData.purchase_no}
          </h1>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Primary Order Info */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" /> General Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Purchase No */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Purchase No <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="purchase_no"
                value={formData.purchase_no}
                onChange={handleMainChange}
                required
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Purchase Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="purchase_date"
                value={formData.purchase_date}
                onChange={handleMainChange}
                required
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Reference No */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Reference / Invoice No
              </label>
              <input
                type="text"
                name="reference_no"
                value={formData.reference_no}
                onChange={handleMainChange}
                placeholder="Supplier Invoice #"
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Supplier Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" /> Supplier <span className="text-rose-500">*</span>
              </label>
              <select
                name="supplier_id"
                value={formData.supplier_id}
                onChange={handleMainChange}
                required
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
              >
                <option value="">Select Supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.supplier_name || s.company_name || s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Warehouse Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Warehouse className="w-3.5 h-3.5 text-slate-400" /> Warehouse <span className="text-rose-500">*</span>
              </label>
              <select
                name="warehouse_id"
                value={formData.warehouse_id}
                onChange={handleMainChange}
                required
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
              >
                <option value="">Select Warehouse</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.warehouse_name || w.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Payment Method
              </label>
              <select
                name="payment_method"
                value={formData.payment_method}
                onChange={handleMainChange}
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
                <option value="UPI / Online">UPI / Online</option>
              </select>
            </div>
          </div>
        </div>

        {/* Card 2: Items Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-base font-bold text-slate-800">Purchased Products</h2>
            <button
              type="button"
              onClick={addItemRow}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Item Row
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 border-collapse">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3.5 w-52">Product <span className="text-rose-500">*</span></th>
                  <th className="p-3.5 w-24">Unit</th>
                  <th className="p-3.5 w-20 text-center">Qty <span className="text-rose-500">*</span></th>
                  <th className="p-3.5 w-28 text-right">Buy Price (₹)</th>
                  <th className="p-3.5 w-28 text-right">Selling Price (₹)</th>
                  <th className="p-3.5 w-24 text-center">Disc (₹)</th>
                  <th className="p-3.5 w-20 text-center">Tax (%)</th>
                  <th className="p-3.5 w-28 text-right">Total (₹)</th>
                  <th className="p-3.5 w-12 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60">
                    {/* Select Product */}
                    <td className="p-3">
                      <select
                        value={item.product_id}
                        onChange={(e) => handleItemChange(idx, "product_id", e.target.value)}
                        required
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                      >
                        <option value="">Select Product</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.product_name || p.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Unit Select */}
                    <td className="p-3">
                      <select
                        value={item.unit_id}
                        onChange={(e) => handleItemChange(idx, "unit_id", e.target.value)}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                      >
                        <option value="">Default</option>
                        {units.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Quantity */}
                    <td className="p-3">
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
                        required
                        className="w-full p-2 text-center bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </td>

                    {/* Buy Price (Purchase Price) */}
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={item.unit_price}
                        onChange={(e) => handleItemChange(idx, "unit_price", e.target.value)}
                        required
                        className="w-full p-2 text-right bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </td>

                    {/* Selling Price */}
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={item.selling_price}
                        onChange={(e) => handleItemChange(idx, "selling_price", e.target.value)}
                        className="w-full p-2 text-right bg-emerald-50/50 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </td>

                    {/* Line Discount */}
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={item.discount}
                        onChange={(e) => handleItemChange(idx, "discount", e.target.value)}
                        className="w-full p-2 text-center bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </td>

                    {/* Line Tax % */}
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={item.tax}
                        onChange={(e) => handleItemChange(idx, "tax", e.target.value)}
                        className="w-full p-2 text-center bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </td>

                    {/* Total Amount */}
                    <td className="p-3 text-right font-bold text-slate-900">
                      ₹{parseFloat(item.total || 0).toFixed(2)}
                    </td>

                    {/* Remove Action */}
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition cursor-pointer"
                        title="Remove row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Card 3: Summary & Payments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Notes */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Purchase Notes / Instructions
            </label>
            <textarea
              name="notes"
              rows="4"
              value={formData.notes}
              onChange={handleMainChange}
              placeholder="Add order remarks..."
              className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            ></textarea>
          </div>

          {/* Calculations Box */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-3">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Items Subtotal:</span>
              <span className="font-semibold text-slate-900">₹{subtotal.toFixed(2)}</span>
            </div>

            {/* Overall Discount */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-600">Overall Discount (₹):</span>
              <input
                type="number"
                min="0"
                step="any"
                name="discount_amount"
                value={formData.discount_amount}
                onChange={handleMainChange}
                className="w-28 p-1.5 text-right bg-white border border-slate-200 rounded-lg font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Overall Tax */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-600">Overall Tax (₹):</span>
              <input
                type="number"
                min="0"
                step="any"
                name="tax_amount"
                value={formData.tax_amount}
                onChange={handleMainChange}
                className="w-28 p-1.5 text-right bg-white border border-slate-200 rounded-lg font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-bold text-blue-600">
              <span>Grand Total:</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>

            {/* Paid Amount */}
            <div className="flex justify-between items-center text-xs pt-2">
              <span className="font-bold text-emerald-700 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" /> Paid Amount (₹):
              </span>
              <input
                type="number"
                min="0"
                step="any"
                name="paid_amount"
                value={formData.paid_amount}
                onChange={handleMainChange}
                className="w-28 p-1.5 text-right bg-emerald-50 border border-emerald-200 rounded-lg font-bold text-emerald-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div className="flex justify-between text-xs font-bold text-rose-600 pt-1">
              <span>Due Balance:</span>
              <span>₹{dueAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate("/purchase/list")}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition shadow-md shadow-blue-500/20 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Saving Changes...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Update Purchase Order
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}