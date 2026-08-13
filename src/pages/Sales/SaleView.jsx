import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Printer, ArrowLeft, CreditCard, Loader2, AlertTriangle, 
  CheckCircle2, Building, Calendar, DollarSign 
} from 'lucide-react';
import { getSaleById, updateSalePayment } from '../../api/Axios'; // Apni api.js ka path check kar lein

const SaleView = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [sale, setSale] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState(null);

  // Pay Modal States
  const [showPayModal, setShowPayModal] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Cash');
  const [submittingPayment, setSubmittingPayment] = useState(false);

  useEffect(() => {
    fetchSaleDetails();
  }, [id]);

  const fetchSaleDetails = async () => {
    try {
      setLoading(true);
      setServerError(null);

      const response = await getSaleById(id);
      const resultData = response.data;

      if (resultData?.status || response.status === 200) {
        // Backend data handling
        const saleData = resultData.data?.sale || resultData.data || resultData;
        const itemsData = resultData.data?.items || resultData.items || [];

        setSale(saleData);
        setItems(itemsData);
        setPayAmount(parseFloat(saleData.due_amount || 0));
      } else {
        setServerError('Failed to fetch invoice details.');
      }
    } catch (error) {
      console.error('Error fetching sale invoice:', error);
      setServerError(
        error.response?.data?.message || 'Server Problem! Unable to connect to backend server.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle Payment Submit
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    const amountToPay = parseFloat(payAmount);

    if (amountToPay <= 0 || amountToPay > parseFloat(sale.due_amount)) {
      alert('Please enter a valid amount less than or equal to total due amount.');
      return;
    }

    try {
      setSubmittingPayment(true);

      const newPaidAmount = parseFloat(sale.paid_amount) + amountToPay;
      const newDueAmount = Math.max(0, parseFloat(sale.grand_total) - newPaidAmount);

      const payload = {
        amount_paid: amountToPay,
        paid_amount: newPaidAmount,
        due_amount: newDueAmount,
        payment_method: payMethod,
      };

      const response = await updateSalePayment(id, payload);

      if (response.status === 200 || response.data?.status) {
        alert('Payment processed successfully!');
        setShowPayModal(false);
        fetchSaleDetails(); // Refresh Invoice Data
      } else {
        alert(response.data?.message || 'Failed to update payment.');
      }
    } catch (error) {
      console.error('Payment Error:', error);
      alert(error.response?.data?.message || 'Server Problem! Could not complete transaction.');
    } finally {
      setSubmittingPayment(false);
    }
  };

  // Navigate to SalePrint.jsx Route
  const handlePrint = () => {
    navigate(`/sales/print/${id}`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
        <p className="text-slate-600 font-medium text-sm">Loading Invoice Details...</p>
      </div>
    );
  }

  if (serverError || !sale) {
    return (
      <div className="p-6 bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center max-w-md w-full space-y-4">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-800">Server Problem Encountered</h2>
          <p className="text-sm text-slate-600">{serverError || 'Invoice record not found.'}</p>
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

  const dueAmount = parseFloat(sale.due_amount || 0);

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Top Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <button
            onClick={() => navigate('/sales')}
            className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 font-medium text-sm transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sales
          </button>

          <div className="flex items-center gap-3">
            {/* Pay Due Button (Active only when Due > 0) */}
            {dueAmount > 0 && (
              <button
                onClick={() => setShowPayModal(true)}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition shadow-sm"
              >
                <CreditCard className="w-4 h-4" /> Pay Due (₹{dueAmount.toFixed(2)})
              </button>
            )}

            {/* Print Invoice Button linked to SalePrint.jsx */}
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition shadow-sm"
            >
              <Printer className="w-4 h-4" /> Print Invoice
            </button>
          </div>
        </div>

        {/* INVOICE CARD CONTAINER */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 space-y-8">
          
          {/* Header & Status */}
          <div className="flex flex-col sm:flex-row justify-between items-start border-b border-slate-200 pb-6 gap-4">
            <div>
              <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
                <Building className="w-6 h-6" /> YOUR STORE NAME
              </div>
              <p className="text-xs text-slate-500 mt-1">123 Main Street, City, State, ZIP</p>
              <p className="text-xs text-slate-500">Phone: +91 9876543210 | GSTIN: 07AAAAA0000A1Z5</p>
            </div>

            <div className="sm:text-right">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                dueAmount === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                {dueAmount === 0 ? 'FULLY PAID' : `PARTIAL DUE (₹${dueAmount.toFixed(2)})`}
              </span>
              <h2 className="text-2xl font-black text-slate-800 mt-2">INVOICE</h2>
              <p className="text-sm font-semibold text-indigo-600">#{sale.id}</p>
              <p className="text-xs text-slate-500 flex items-center sm:justify-end gap-1 mt-1">
                <Calendar className="w-3.5 h-3.5" /> 
                {sale.created_at ? new Date(sale.created_at).toLocaleDateString('en-IN') : 'N/A'}
              </p>
            </div>
          </div>

          {/* Customer Details & Payment Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div>
              <p className="text-xs font-bold uppercase text-slate-400 mb-1">Billed To:</p>
              <p className="font-bold text-slate-800 text-base">{sale.customer_name || 'N/A'}</p>
              <p className="text-sm text-slate-600">{sale.customer_phone}</p>
              {sale.customer_email && <p className="text-sm text-slate-600">{sale.customer_email}</p>}
              {sale.customer_address && <p className="text-xs text-slate-500 mt-1">{sale.customer_address}</p>}
            </div>

            <div className="sm:text-right space-y-1">
              <p className="text-xs font-bold uppercase text-slate-400 mb-1">Payment Method:</p>
              <p className="font-semibold text-slate-700 text-sm">{sale.payment_method || 'Cash'}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600 text-xs font-bold uppercase">
                  <th className="py-2.5 px-3">Item Name</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Price (₹)</th>
                  <th className="py-2.5 px-3 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {items && items.length > 0 ? (
                  items.map((item, index) => (
                    <tr key={index}>
                      <td className="py-3 px-3 font-medium text-slate-800">{item.product_name}</td>
                      <td className="py-3 px-3 text-center text-slate-600">{item.quantity}</td>
                      <td className="py-3 px-3 text-right text-slate-600">₹{parseFloat(item.price).toFixed(2)}</td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-800">₹{parseFloat(item.total).toFixed(2)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-4 text-center text-slate-400 text-xs">No item data recorded.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Summary Breakdown */}
          <div className="flex justify-end pt-4 border-t border-slate-200">
            <div className="w-full sm:w-72 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Sub Total:</span>
                <span>₹{parseFloat(sale.sub_total || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax ({sale.tax_percent || 0}%):</span>
                <span>₹{parseFloat(sale.tax_amount || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Discount:</span>
                <span className="text-red-500">- ₹{parseFloat(sale.discount || 0).toFixed(2)}</span>
              </div>
              <hr className="border-slate-200 my-1" />
              <div className="flex justify-between text-base font-bold text-slate-800">
                <span>Grand Total:</span>
                <span className="text-indigo-600">₹{parseFloat(sale.grand_total || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Paid Amount:</span>
                <span>₹{parseFloat(sale.paid_amount || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-red-600 font-bold text-base">
                <span>Remaining Due:</span>
                <span>₹{dueAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* PAY DUE MODAL */}
      {showPayModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-600" /> Settle Pending Due
              </h3>
              <button onClick={() => setShowPayModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Total Outstanding Due</label>
                <input
                  type="text"
                  readOnly
                  className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-red-600 font-bold text-sm"
                  value={`₹${dueAmount.toFixed(2)}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Amount (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  max={dueAmount}
                  min="1"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Method</label>
                <select
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI / QR Code</option>
                  <option value="Card">Credit/Debit Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 rounded-lg text-sm transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPayment}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 rounded-lg text-sm transition flex justify-center items-center gap-2 disabled:opacity-50"
                >
                  {submittingPayment ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default SaleView;