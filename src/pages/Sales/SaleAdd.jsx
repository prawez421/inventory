import React, { useState, useEffect } from 'react';
import { Plus, Trash2, User, ShoppingBag, CreditCard, Receipt, Package, Loader2 } from 'lucide-react';
import { getProducts, createSale } from '../../api/Axios'; // Apni api.js ka relative path yahan verify kar lein

const SaleAdd = () => {
  const [productsList, setProductsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [customer, setCustomer] = useState({ name: '', phone: '', email: '', address: '' });
  const [items, setItems] = useState([
    { id: Date.now(), productId: '', productName: '', quantity: 1, price: 0, stock: 0, total: 0 },
  ]);
  const [payment, setPayment] = useState({ method: 'Cash', discount: 0, taxPercent: 5, paidAmount: 0 });

  // 1. Fetch Products using Axios API helper
  useEffect(() => {
    const fetchProductsData = async () => {
      try {
        setLoading(true);
        const response = await getProducts();
        
        // Handling both Axios array response or object response (e.g., response.data.data)
        const resultData = response.data;
        const productsArray = Array.isArray(resultData)
          ? resultData
          : resultData?.data || resultData?.products || [];

        setProductsList(productsArray);
      } catch (error) {
        console.error('Error fetching products:', error);
        alert('Failed to load products list from server.');
      } finally {
        setLoading(false);
      }
    };

    fetchProductsData();
  }, []);

  // 2. Select Product Handler
  const handleProductSelect = (index, selectedProductId) => {
    const selectedProd = productsList.find((p) => String(p.id || p._id) === String(selectedProductId));
    const updatedItems = [...items];

    if (selectedProd) {
      updatedItems[index].productId = selectedProd.id || selectedProd._id;
      updatedItems[index].productName = selectedProd.product_name || selectedProd.name || '';
      updatedItems[index].price = parseFloat(selectedProd.selling_price || selectedProd.price || 0);
      updatedItems[index].stock = parseInt(selectedProd.quantity || selectedProd.stock || 0);

      const defaultQty = updatedItems[index].stock > 0 ? 1 : 0;
      updatedItems[index].quantity = defaultQty;
      updatedItems[index].total = defaultQty * updatedItems[index].price;
    } else {
      updatedItems[index] = { ...updatedItems[index], productId: '', productName: '', price: 0, stock: 0, total: 0 };
    }

    setItems(updatedItems);
  };

  // 3. Quantity Change Handler
  const handleQuantityChange = (index, value) => {
    let qty = parseInt(value) || 0;
    const currentItem = items[index];

    if (qty > 10) {
      qty = 10;
      alert('Maximum 10 quantity allowed per item.');
    }

    if (currentItem.stock > 0 && qty > currentItem.stock) {
      qty = currentItem.stock;
      alert(`Only ${currentItem.stock} units available in stock!`);
    }

    const updatedItems = [...items];
    updatedItems[index].quantity = qty;
    updatedItems[index].total = qty * updatedItems[index].price;
    setItems(updatedItems);
  };

  const addItemRow = () => {
    setItems([...items, { id: Date.now(), productId: '', productName: '', quantity: 1, price: 0, stock: 0, total: 0 }]);
  };

  const removeItemRow = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // Calculations
  const subTotal = items.reduce((sum, item) => sum + (item.total || 0), 0);
  const taxAmount = (subTotal * (parseFloat(payment.taxPercent) || 0)) / 100;
  const grandTotal = Math.max(0, subTotal + taxAmount - (parseFloat(payment.discount) || 0));
  const dueAmount = Math.max(0, grandTotal - (parseFloat(payment.paidAmount) || 0));

  // 4. Submit Form using Axios API Helper
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = {
      customer,
      items,
      paymentSummary: {
        subTotal,
        taxPercent: parseFloat(payment.taxPercent) || 0,
        taxAmount,
        discount: parseFloat(payment.discount) || 0,
        grandTotal,
        paidAmount: parseFloat(payment.paidAmount) || 0,
        dueAmount,
        paymentMethod: payment.method,
      },
    };

    try {
      const response = await createSale(formData);

      if (response.data && (response.data.status || response.status === 201 || response.status === 200)) {
        alert('Sale Created Successfully!');
        // Reset Form
        setCustomer({ name: '', phone: '', email: '', address: '' });
        setItems([{ id: Date.now(), productId: '', productName: '', quantity: 1, price: 0, stock: 0, total: 0 }]);
        setPayment({ method: 'Cash', discount: 0, taxPercent: 5, paidAmount: 0 });
      } else {
        alert(response.data.message || 'Error creating sale');
      }
    } catch (error) {
      console.error('Error submitting sale:', error);
      const errorMessage = error.response?.data?.message || 'Network Error! Check your server connection.';
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Receipt className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Create New Sale</h1>
              <p className="text-sm text-slate-500">Select product, stock & enter quantity (Max 10)</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* SECTION 1: Customer Details */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4 text-slate-800 font-semibold border-b pb-3">
              <User className="w-5 h-5 text-indigo-600" />
              <h2>Customer Details</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter Name"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="Enter 10 digit number"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={customer.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setCustomer({ ...customer, phone: value });
                  }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="john@example.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                <textarea
                  rows="2"
                  placeholder="Street address, City, State, ZIP"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: Order Items */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4 border-b pb-3">
              <div className="flex items-center gap-2 text-slate-800 font-semibold">
                <ShoppingBag className="w-5 h-5 text-indigo-600" />
                <h2>Order Items</h2>
              </div>
              <button
                type="button"
                onClick={addItemRow}
                className="flex items-center gap-1 text-sm bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-100 font-medium transition"
              >
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 text-sm">
                    <th className="py-2 px-3 w-72">Select Product</th>
                    <th className="py-2 px-3 w-28">Stock</th>
                    <th className="py-2 px-3 w-32">Price (₹)</th>
                    <th className="py-2 px-3 w-32">Qty (Max 10)</th>
                    <th className="py-2 px-3 w-32">Total (₹)</th>
                    <th className="py-2 px-3 w-16 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, index) => (
                    <tr key={item.id}>
                      <td className="py-3 px-3">
                        {loading ? (
                          <div className="flex items-center gap-2 text-slate-400 text-sm py-1">
                            <Loader2 className="w-4 h-4 animate-spin" /> Loading products...
                          </div>
                        ) : (
                          <select
                            required
                            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                            value={item.productId}
                            onChange={(e) => handleProductSelect(index, e.target.value)}
                          >
                            <option value="">-- Select Product --</option>
                            {productsList.map((prod) => {
                              const pId = prod.id || prod._id;
                              const pName = prod.product_name || prod.name;
                              const pPrice = prod.selling_price || prod.price;
                              const pStock = prod.quantity || prod.stock;
                              return (
                                <option key={pId} value={pId}>
                                  {pName} | Price: ₹{pPrice} | Stock: {pStock}
                                </option>
                              );
                            })}
                          </select>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                          item.stock > 5 ? 'bg-emerald-100 text-emerald-700' : item.stock > 0 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                        }`}>
                          <Package className="w-3 h-3" /> {item.stock}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <input
                          type="number"
                          readOnly
                          className="w-full px-3 py-1.5 border border-slate-200 bg-slate-50 text-slate-700 rounded-lg"
                          value={item.price}
                        />
                      </td>

                      <td className="py-3 px-3">
                        <input
                          type="number"
                          min="1"
                          max="10"
                          required
                          disabled={!item.productId || item.stock === 0}
                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(index, e.target.value)}
                        />
                      </td>

                      <td className="py-3 px-3 font-semibold text-slate-700">
                        ₹{item.total.toFixed(2)}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => removeItemRow(index)}
                          disabled={items.length === 1}
                          className="text-red-500 hover:text-red-700 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* SECTION 3: Payment Details */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4 text-slate-800 font-semibold border-b pb-3">
              <CreditCard className="w-5 h-5 text-indigo-600" />
              <h2>Payment Details & Summary</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Payment Method</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={payment.method}
                    onChange={(e) => setPayment({ ...payment, method: e.target.value })}
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card">Credit/Debit Card</option>
                    <option value="UPI">UPI / QR Code</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Tax (%)</label>
                    <input
                      type="number"
                      min="0"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={payment.taxPercent}
                      onChange={(e) => setPayment({ ...payment, taxPercent: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Discount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={payment.discount}
                      onChange={(e) => setPayment({ ...payment, discount: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Paid Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={payment.paidAmount}
                    onChange={(e) => setPayment({ ...payment, paidAmount: e.target.value })}
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 justify-between flex flex-col">
                <div className="space-y-2">
                  <div className="flex justify-between text-slate-600 text-sm">
                    <span>Sub Total:</span>
                    <span className="font-medium">₹{subTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 text-sm">
                    <span>Tax ({payment.taxPercent || 0}%):</span>
                    <span className="font-medium">₹{taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 text-sm">
                    <span>Discount:</span>
                    <span className="font-medium text-red-500">- ₹{parseFloat(payment.discount || 0).toFixed(2)}</span>
                  </div>
                  <hr className="my-2 border-slate-200" />
                  <div className="flex justify-between text-slate-800 font-bold text-lg">
                    <span>Grand Total:</span>
                    <span className="text-indigo-600">₹{grandTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 text-sm pt-2">
                    <span>Paid Amount:</span>
                    <span className="font-medium text-green-600">₹{parseFloat(payment.paidAmount || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 text-sm">
                    <span>Due Amount:</span>
                    <span className="font-semibold text-red-600">₹{dueAmount.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition duration-200 shadow-md shadow-indigo-100 flex justify-center items-center gap-2 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save & Complete Sale'}
                </button>
              </div>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default SaleAdd;