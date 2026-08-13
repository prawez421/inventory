import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Plus, Trash2, Save, Loader2, AlertTriangle, User, ShoppingBag, CreditCard 
} from 'lucide-react';
import { getSaleById, updateSale, getProducts } from '../../api/Axios'; // Apni Axios file ka relative path check kar lein

const SaleEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  // Products List State for Dropdown
  const [productsList, setProductsList] = useState([]);

  // Customer State
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    address: ''
  });

  // Selected Items State
  const [items, setItems] = useState([]);

  // Payment Summary State
  const [paymentSummary, setPaymentSummary] = useState({
    subTotal: 0,
    taxPercent: 0,
    taxAmount: 0,
    discount: 0,
    grandTotal: 0,
    paidAmount: 0,
    dueAmount: 0,
    paymentMethod: 'Cash'
  });

  // Fetch Products Dropdown & Invoice Details
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setServerError(null);

        // Fetch products list and sale details simultaneously
        const [productsRes, saleRes] = await Promise.all([
          getProducts(),
          getSaleById(id)
        ]);

        if (productsRes?.data?.data) {
          setProductsList(productsRes.data.data);
        }

        const resultData = saleRes.data;
        if (resultData?.status || saleRes.status === 200) {
          const saleData = resultData.data?.sale || resultData.data || resultData;
          const itemsData = resultData.data?.items || resultData.items || [];

          // Pre-fill Customer Information
          setCustomer({
            name: saleData.customer_name || '',
            phone: saleData.customer_phone || '',
            email: saleData.customer_email || '',
            address: saleData.customer_address || ''
          });

          // Pre-fill Items
          const formattedItems = itemsData.map((item) => ({
            productId: item.product_id,
            productName: item.product_name,
            quantity: item.quantity,
            price: parseFloat(item.price),
            total: parseFloat(item.total)
          }));
          setItems(formattedItems);

          // Pre-fill Summary
          setPaymentSummary({
            subTotal: parseFloat(saleData.sub_total || 0),
            taxPercent: parseFloat(saleData.tax_percent || 0),
            taxAmount: parseFloat(saleData.tax_amount || 0),
            discount: parseFloat(saleData.discount || 0),
            grandTotal: parseFloat(saleData.grand_total || 0),
            paidAmount: parseFloat(saleData.paid_amount || 0),
            dueAmount: parseFloat(saleData.due_amount || 0),
            paymentMethod: saleData.payment_method || 'Cash'
          });
        } else {
          setServerError('Failed to fetch invoice details.');
        }
      } catch (error) {
        console.error('Error loading sale edit data:', error);
        setServerError(
          error.response?.data?.message || 'Server Problem! Unable to connect to backend server.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Recalculate Totals whenever Items, Tax, Discount, or Paid Amount changes
  useEffect(() => {
    const newSubTotal = items.reduce((acc, item) => acc + (parseFloat(item.total) || 0), 0);
    const taxAmt = (newSubTotal * (parseFloat(paymentSummary.taxPercent) || 0)) / 100;
    const gTotal = Math.max(0, newSubTotal + taxAmt - (parseFloat(paymentSummary.discount) || 0));
    const dueAmt = Math.max(0, gTotal - (parseFloat(paymentSummary.paidAmount) || 0));

    setPaymentSummary((prev) => ({
      ...prev,
      subTotal: newSubTotal,
      taxAmount: taxAmt,
      grandTotal: gTotal,
      dueAmount: dueAmt
    }));
  }, [items, paymentSummary.taxPercent, paymentSummary.discount, paymentSummary.paidAmount]);

  // Handle Customer Form Input
  const handleCustomerChange = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  // Add Item Row
  const handleAddItem = () => {
    setItems([
      ...items,
      { productId: '', productName: '', quantity: 1, price: 0, total: 0 }
    ]);
  };

  // Remove Item Row
  const handleRemoveItem = (index) => {
    if (items.length === 1) {
      alert('At least one item is required in the sale invoice.');
      return;
    }
    const updatedItems = items.filter((_, i) => i !== index);
    setItems(updatedItems);
  };

  // Handle Item Dropdown & Quantity Changes
  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    const targetItem = { ...updatedItems[index] };

    if (field === 'productId') {
      const selectedProduct = productsList.find((p) => p.id === parseInt(value));
      if (selectedProduct) {
        targetItem.productId = selectedProduct.id;
        targetItem.productName = selectedProduct.product_name;
        targetItem.price = parseFloat(selectedProduct.selling_price || 0);
        targetItem.quantity = 1;
        targetItem.total = targetItem.price * targetItem.quantity;
      } else {
        targetItem.productId = '';
        targetItem.productName = '';
        targetItem.price = 0;
        targetItem.total = 0;
      }
    } else if (field === 'quantity') {
      const qty = parseInt(value) || 1;
      targetItem.quantity = qty;
      targetItem.total = targetItem.price * qty;
    } else if (field === 'price') {
      const prc = parseFloat(value) || 0;
      targetItem.price = prc;
      targetItem.total = prc * targetItem.quantity;
    }

    updatedItems[index] = targetItem;
    setItems(updatedItems);
  };

  // Submit Updated Sale
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (items.some((i) => !i.productId || i.quantity <= 0)) {
      alert('Please select valid products and quantities for all rows.');
      return;
    }

    const payload = {
      customer: {
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address
      },
      items: items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: item.price,
        total: item.total
      })),
      paymentSummary: {
        subTotal: paymentSummary.subTotal,
        taxPercent: paymentSummary.taxPercent,
        taxAmount: paymentSummary.taxAmount,
        discount: paymentSummary.discount,
        grandTotal: paymentSummary.grandTotal,
        paidAmount: paymentSummary.paidAmount,
        dueAmount: paymentSummary.dueAmount,
        paymentMethod: paymentSummary.paymentMethod
      }
    };

    try {
      setSubmitting(true);
      const response = await updateSale(id, payload);

      if (response.status === 200 || response.data?.status) {
        alert('Sale invoice updated successfully!');
        navigate(`/sales/invoice/${id}`);
      } else {
        alert(response.data?.message || 'Failed to update sale invoice.');
      }
    } catch (error) {
      console.error('Error updating sale:', error);
      alert(error.response?.data?.message || 'Server error occurred during update.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
        <p className="text-slate-600 font-medium text-sm">Fetching Invoice for Editing...</p>
      </div>
    );
  }

  if (serverError) {
    return (
      <div className="p-6 bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center max-w-md w-full space-y-4">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-800">Error Loading Invoice</h2>
          <p className="text-sm text-slate-600">{serverError}</p>
          <button
            onClick={() => navigate('/sales')}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg transition text-sm"
          >
            Back to Sales List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Top Navigation */}
        <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/sales')}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-slate-800">
              Edit Sale Invoice <span className="text-indigo-600">#{id}</span>
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Customer Info Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <h2 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2 border-b pb-3">
              <User className="w-4 h-4 text-indigo-600" /> Customer Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Customer Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={customer.name}
                  onChange={handleCustomerChange}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number *</label>
                <input
                  type="text"
                  name="phone"
                  required
                  maxLength="10"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={customer.phone}
                  onChange={handleCustomerChange}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={customer.email}
                  onChange={handleCustomerChange}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
                <input
                  type="text"
                  name="address"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={customer.address}
                  onChange={handleCustomerChange}
                />
              </div>
            </div>
          </div>

          {/* Items Selection Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-indigo-600" /> Items List
              </h2>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold text-xs px-3 py-1.5 rounded-lg transition"
              >
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 text-xs font-bold uppercase bg-slate-50">
                    <th className="py-2.5 px-3">Product</th>
                    <th className="py-2.5 px-3 w-28 text-center">Qty</th>
                    <th className="py-2.5 px-3 w-36 text-right">Price (₹)</th>
                    <th className="py-2.5 px-3 w-36 text-right">Total (₹)</th>
                    <th className="py-2.5 px-3 w-16 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {items.map((item, index) => (
                    <tr key={index}>
                      <td className="py-3 px-3">
                        <select
                          className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={item.productId}
                          onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                        >
                          <option value="">Select Product...</option>
                          {productsList.map((prod) => (
                            <option key={prod.id} value={prod.id}>
                              {prod.product_name} (Stock: {prod.quantity})
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3 px-3">
                        <input
                          type="number"
                          min="1"
                          max="10"
                          className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-center text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                        />
                      </td>

                      <td className="py-3 px-3 text-right">
                        <input
                          type="number"
                          step="0.01"
                          className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-right text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={item.price}
                          onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                        />
                      </td>

                      <td className="py-3 px-3 text-right font-semibold text-slate-800">
                        ₹{item.total.toFixed(2)}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="text-red-500 hover:text-red-700 p-1 rounded transition"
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

          {/* Payment Summary Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <h2 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2 border-b pb-3">
              <CreditCard className="w-4 h-4 text-indigo-600" /> Payment & Summary
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Method</label>
                  <select
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={paymentSummary.paymentMethod}
                    onChange={(e) =>
                      setPaymentSummary({ ...paymentSummary, paymentMethod: e.target.value })
                    }
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI / QR Code</option>
                    <option value="Card">Credit/Debit Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Tax (%)</label>
                    <input
                      type="number"
                      min="0"
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={paymentSummary.taxPercent}
                      onChange={(e) =>
                        setPaymentSummary({
                          ...paymentSummary,
                          taxPercent: parseFloat(e.target.value) || 0
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Discount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={paymentSummary.discount}
                      onChange={(e) =>
                        setPaymentSummary({
                          ...paymentSummary,
                          discount: parseFloat(e.target.value) || 0
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Paid Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-emerald-600"
                    value={paymentSummary.paidAmount}
                    onChange={(e) =>
                      setPaymentSummary({
                        ...paymentSummary,
                        paidAmount: parseFloat(e.target.value) || 0
                      })
                    }
                  />
                </div>
              </div>

              {/* Summary Calculations Right Panel */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-sm justify-center flex flex-col">
                <div className="flex justify-between text-slate-600">
                  <span>Sub Total:</span>
                  <span>₹{paymentSummary.subTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tax Amount:</span>
                  <span>₹{paymentSummary.taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount:</span>
                  <span className="text-red-500">- ₹{paymentSummary.discount.toFixed(2)}</span>
                </div>
                <hr className="border-slate-300 my-1" />
                <div className="flex justify-between font-bold text-base text-slate-800">
                  <span>Grand Total:</span>
                  <span className="text-indigo-600">₹{paymentSummary.grandTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Paid Amount:</span>
                  <span>₹{paymentSummary.paidAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-red-600 font-bold text-base">
                  <span>Remaining Due:</span>
                  <span>₹{paymentSummary.dueAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/sales')}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-sm transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition shadow-sm disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving Changes...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Changes
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default SaleEdit;