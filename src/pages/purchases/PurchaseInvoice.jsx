import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Printer, ArrowLeft, Building2, Warehouse, FileText, CheckCircle2, Loader2, AlertTriangle } from "lucide-react";

// API Import
import { getPurchaseById } from "../../api/Axios";

export default function PurchaseInvoice() {
  const { id } = useParams(); // URL parameter: /purchase/invoice/:id
  const navigate = useNavigate();
  const printRef = useRef(null);

  // States
  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ==========================================
  // FETCH PURCHASE INVOICE FROM BACKEND
  // ==========================================
  useEffect(() => {
    const fetchInvoiceData = async () => {
      if (!id) {
        setLoading(false);
        setError("Please select a valid purchase order from the list.");
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await getPurchaseById(id);
        const data = response.data?.data || response.data;

        if (data) {
          setPurchase(data);
        } else {
          setError("Purchase invoice not found.");
        }
      } catch (err) {
        console.error("Error fetching purchase invoice:", err);
        setError(err.response?.data?.message || "Failed to load purchase invoice details.");
      } finally {
        setLoading(false);
      }
    };

    fetchInvoiceData();
  }, [id]);

  // IFRAME PRINT HANDLER
  const handlePrint = () => {
    const content = printRef.current;
    if (!content || !purchase) return;

    const iframe = document.createElement("iframe");
    iframe.style.position = "absolute";
    iframe.style.width = "0px";
    iframe.style.height = "0px";
    iframe.style.border = "none";

    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Purchase Invoice - ${purchase.purchase_no || purchase.reference_no || `PUR-${purchase.id}`}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 10mm;
            }
            body {
              font-family: Arial, sans-serif;
              color: #1e293b;
              margin: 0;
              padding: 0;
              font-size: 11px;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .banner {
              background-color: #0f172a !important;
              color: #ffffff !important;
              padding: 20px;
              display: flex;
              justify-content: space-between;
              border-radius: 8px 8px 0 0;
            }
            .banner h1 { margin: 0; font-size: 20px; color: #ffffff !important; }
            .badge {
              background-color: #059669 !important;
              color: #ffffff !important;
              padding: 4px 10px;
              border-radius: 12px;
              font-weight: bold;
              font-size: 10px;
              text-transform: uppercase;
              display: inline-block;
            }
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 16px;
              padding: 16px;
              background-color: #f8fafc;
              border-bottom: 1px solid #e2e8f0;
            }
            .card {
              background-color: #ffffff;
              padding: 12px;
              border: 1px solid #cbd5e1;
              border-radius: 6px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 16px;
            }
            th {
              background-color: #f1f5f9 !important;
              color: #475569;
              text-transform: uppercase;
              font-size: 10px;
              padding: 8px;
              border-top: 1px solid #cbd5e1;
              border-bottom: 1px solid #cbd5e1;
              text-align: left;
            }
            td {
              padding: 8px;
              border-bottom: 1px solid #e2e8f0;
            }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .font-bold { font-weight: bold; }
            .totals-container {
              display: flex;
              justify-content: space-between;
              margin-top: 20px;
              padding-top: 16px;
              border-top: 1px solid #e2e8f0;
            }
            .totals-box {
              width: 240px;
              background-color: #f8fafc;
              padding: 12px;
              border: 1px solid #cbd5e1;
              border-radius: 6px;
            }
            .row { display: flex; justify-content: space-between; margin-bottom: 4px; }
            .grand-total {
              border-top: 1px solid #cbd5e1;
              padding-top: 4px;
              font-size: 13px;
              font-weight: bold;
              color: #2563eb;
            }
            .signatures {
              margin-top: 50px;
              display: flex;
              justify-content: space-between;
            }
            .sig-line {
              border-top: 1px solid #94a3b8;
              width: 150px;
              text-align: center;
              padding-top: 4px;
              font-weight: bold;
              color: #475569;
            }
          </style>
        </head>
        <body>
          ${content.innerHTML}
        </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 500);
    }, 200);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-100 text-slate-600">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-2" />
        <p className="text-sm font-semibold">Loading purchase invoice details...</p>
      </div>
    );
  }

  if (error || !purchase) {
    return (
      <div className="max-w-3xl mx-auto my-12 p-8 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-800">{error || "Invoice Not Found"}</h2>
        <p className="text-xs text-slate-500 mt-1 mb-6">Select a purchase voucher from the directory to view its invoice.</p>
        <button
          onClick={() => navigate('/purchase/list')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all cursor-pointer"
        >
          Go to Purchase Directory
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 bg-slate-100 min-h-screen text-slate-800">
      
      {/* Action Header */}
      <div className="flex justify-between items-center mb-6">
        <button
          type="button"
          onClick={() => navigate('/purchase/list')}
          className="flex items-center gap-2 bg-white text-slate-700 px-4 py-2 rounded-xl border border-slate-200 shadow-sm font-semibold text-sm hover:bg-slate-50 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to List
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md hover:bg-blue-700 transition-all cursor-pointer active:scale-95"
        >
          <Printer className="w-4 h-4" /> Print Invoice
        </button>
      </div>

      {/* PRINT TARGET CONTAINER */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div ref={printRef}>
          
          {/* Top Banner */}
          <div className="banner bg-slate-900 text-white p-6 flex justify-between items-start">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 bg-blue-600/30 border border-blue-400/30 px-3 py-1 rounded-full text-xs font-semibold text-blue-300">
                <FileText className="w-3.5 h-3.5" /> Purchase Voucher
              </div>
              <h1 className="text-2xl font-black text-white">PURCHASE INVOICE</h1>
              <p className="text-slate-400 text-xs mt-1">
                Purchase No: <span className="text-white font-mono font-semibold">{purchase.purchase_no || `PUR-${purchase.id}`}</span>
              </p>
            </div>

            <div className="text-right space-y-2">
              <span className="badge inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600 text-white font-bold rounded-xl text-xs uppercase">
                <CheckCircle2 className="w-3.5 h-3.5" /> {purchase.payment_status || "Completed"}
              </span>
              <p className="text-xs text-slate-400 block mt-1">
                Ref Code: <span className="font-bold text-slate-200">{purchase.reference_no || 'N/A'}</span>
              </p>
              <p className="text-xs text-slate-400 block">
                Date: <span className="font-semibold text-slate-200">{purchase.purchase_date}</span>
              </p>
            </div>
          </div>

          {/* Supplier & Delivery Info */}
          <div className="info-grid p-6 grid grid-cols-2 gap-6 bg-slate-50 border-b border-slate-200 text-xs">
            <div className="card bg-white p-4 rounded-xl border border-slate-200">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Building2 className="w-4 h-4 text-blue-600" /> Supplier Details
              </h3>
              <p className="font-bold text-slate-900 text-sm">
                {purchase.supplier?.supplier_name || purchase.supplier?.company_name || purchase.supplier?.name || 'N/A'}
              </p>
              <p className="text-slate-600">{purchase.supplier?.address || 'N/A'}</p>
              <p className="text-slate-600">Phone: <span className="font-semibold text-slate-800">{purchase.supplier?.phone || purchase.supplier?.mobile || 'N/A'}</span></p>
              <p className="text-slate-600">GSTIN: <span className="font-mono font-semibold text-slate-800">{purchase.supplier?.gstin || purchase.supplier?.gst_number || 'N/A'}</span></p>
            </div>

            <div className="card bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Warehouse className="w-4 h-4 text-blue-600" /> Delivered To (Warehouse)
                </h3>
                <p className="font-bold text-slate-900 text-sm">
                  {purchase.warehouse?.warehouse_name || purchase.warehouse?.name || `Warehouse #${purchase.warehouse_id}`}
                </p>
                <p className="text-slate-600 text-xs mt-1">Payment Method: <span className="font-semibold text-slate-800">{purchase.payment_method || 'Cash'}</span></p>
              </div>
              <p className="text-[10px] text-slate-400 border-t pt-2 mt-2">Stock updated in inventory system.</p>
            </div>
          </div>

          {/* Table */}
          <div className="p-6">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-600 uppercase font-bold border-y border-slate-200">
                  <th className="p-3 w-10 text-center">#</th>
                  <th className="p-3">Item Description</th>
                  <th className="p-3 text-center">Qty / Unit</th>
                  <th className="p-3 text-right">Unit Price (₹)</th>
                  <th className="p-3 text-center">Discount (₹)</th>
                  <th className="p-3 text-center">Tax (%)</th>
                  <th className="p-3 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {purchase.items && purchase.items.length > 0 ? (
                  purchase.items.map((item, index) => {
                    const price = parseFloat(item.unit_price || item.price || 0);
                    const qty = parseFloat(item.quantity || 0);
                    const disc = parseFloat(item.discount || 0);
                    const tax = parseFloat(item.tax || item.gst_percent || 0);
                    const total = parseFloat(item.total || item.subtotal || (qty * price) - disc);

                    return (
                      <tr key={item.id || index}>
                        <td className="p-3 text-center font-bold text-slate-400">{index + 1}</td>
                        <td className="p-3 font-bold text-slate-800">
                          {item.product?.product_name || item.product?.name || `Product #${item.product_id}`}
                        </td>
                        <td className="p-3 text-center font-semibold text-slate-700">
                          {qty} {item.unit?.name || item.product?.unit?.name || 'Pcs'}
                        </td>
                        <td className="p-3 text-right text-slate-700">₹{price.toFixed(2)}</td>
                        <td className="p-3 text-center text-slate-600">₹{disc.toFixed(2)}</td>
                        <td className="p-3 text-center text-slate-600">{tax}%</td>
                        <td className="p-3 text-right font-bold text-slate-900">
                          ₹{total.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="p-4 text-center text-slate-400">No items available.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Totals */}
            <div className="totals-container flex justify-between items-start mt-6 pt-4 border-t border-slate-200">
              <div className="text-[11px] text-slate-500 max-w-xs space-y-1">
                <p className="font-bold text-slate-700">Notes / Remarks:</p>
                <p className="italic">{purchase.notes || "No special notes provided."}</p>
                <div className="pt-2">
                  <p className="font-bold text-slate-700">Terms & Conditions:</p>
                  <p>1. Goods received in good condition.</p>
                  <p>2. Subject to local jurisdiction terms.</p>
                </div>
              </div>

              <div className="totals-box bg-slate-50 p-4 rounded-xl border border-slate-200 w-64 text-xs space-y-1.5">
                <div className="row flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-900">₹{parseFloat(purchase.subtotal || 0).toFixed(2)}</span>
                </div>
                <div className="row flex justify-between text-slate-600">
                  <span>Discount Total:</span>
                  <span className="font-semibold text-slate-900">-₹{parseFloat(purchase.discount_amount || 0).toFixed(2)}</span>
                </div>
                <div className="row flex justify-between text-slate-600">
                  <span>Tax Amount:</span>
                  <span className="font-semibold text-slate-900">+₹{parseFloat(purchase.tax_amount || 0).toFixed(2)}</span>
                </div>
                <div className="grand-total row flex justify-between font-bold text-blue-600 border-t border-slate-300 pt-1.5 text-sm">
                  <span>Grand Total:</span>
                  <span>₹{parseFloat(purchase.grand_total || 0).toFixed(2)}</span>
                </div>
                <div className="row flex justify-between text-emerald-700 font-bold pt-1">
                  <span>Paid Amount:</span>
                  <span>₹{parseFloat(purchase.paid_amount || 0).toFixed(2)}</span>
                </div>
                <div className="row flex justify-between text-rose-600 font-bold">
                  <span>Balance Due:</span>
                  <span>₹{parseFloat(purchase.due_amount || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Signatures */}
            <div className="signatures mt-12 pt-6 flex justify-between text-xs text-slate-600">
              <div className="sig-line border-t border-slate-400 w-36 text-center pt-1 font-bold">
                Receiver's Signature
              </div>
              <div className="sig-line border-t border-slate-400 w-36 text-center pt-1 font-bold">
                Authorized Signatory
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}