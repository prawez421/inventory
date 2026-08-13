import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Printer, X, Loader2, AlertTriangle, Building, Calendar } from 'lucide-react';
import { getSaleById } from '../../api/Axios'; // Apni api.js ka relative path verify kar lein

const SalePrint = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const printRef = useRef(null);

  const [sale, setSale] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState(null);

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
        const saleData = resultData.data?.sale || resultData.data || resultData;
        const itemsData = resultData.data?.items || resultData.items || [];

        setSale(saleData);
        setItems(itemsData);
      } else {
        setServerError('Failed to fetch printable invoice.');
      }
    } catch (error) {
      console.error('Error fetching printable invoice:', error);
      setServerError(
        error.response?.data?.message || 'Server Problem! Unable to connect to backend server.'
      );
    } finally {
      setLoading(false);
    }
  };

  // IFRAME PRINT HANDLER
  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;

    // Create a hidden iframe
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';

    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;

    // Inject Printable HTML and Tailwind CSS into iframe
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice #${sale?.id || 'Receipt'}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @page {
              size: A4 portrait;
              margin: 10mm;
            }
            body {
              font-family: Arial, sans-serif;
              color: #111827;
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            table { width: 100%; border-collapse: collapse; }
            tr { page-break-inside: avoid; }
          </style>
        </head>
        <body>
          <div class="p-4">
            ${content.innerHTML}
          </div>
        </body>
      </html>
    `);
    doc.close();

    // Wait for iframe content and styles to load before printing
    iframe.onload = () => {
      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 500);
      }, 300);
    };
  };

  const handleClose = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
        <p className="text-slate-600 font-medium text-sm">Preparing Printable Invoice...</p>
      </div>
    );
  }

  if (serverError || !sale) {
    return (
      <div className="p-6 bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center max-w-md w-full space-y-4">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-800">Print Error</h2>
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
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 overflow-y-auto">
      <div className="bg-white   rounded-2xl shadow-2xl w-full max-w-2xl p-6 relative  top-37 ">
        
        {/* Screen Controls Header */}
        <div className="flex justify-between items-center pb-4 mb-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-gray-800 text-base">
              Print Preview - Invoice #{sale.id}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="bg-indigo-600 cursor-pointer text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-indigo-700 flex items-center gap-2 shadow-sm transition-colors"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="p-2 border border-gray-300 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINT TARGET CONTAINER */}
        <div ref={printRef} className="bg-white p-2">
          
          {/* Header / Store Details */}
          <div className="flex justify-between items-start border-b-2 border-gray-800 pb-4 mb-6">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 uppercase tracking-tight">
                YOUR STORE NAME
              </h1>
              <p className="text-xs text-gray-600 mt-1">
                123 Main Street, City, State, ZIP
              </p>
              <p className="text-xs text-gray-600">
                Phone: +91 98765 43210 | GSTIN: 07AAAAA0000A1Z5
              </p>
            </div>
            <div className="text-right">
              <h2 className="text-lg font-bold text-indigo-700 uppercase">
                Sale Invoice
              </h2>
              <p className="text-xs font-bold text-gray-800 mt-0.5">
                Invoice No: #{sale.id}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Date:{" "}
                {sale.created_at
                  ? new Date(sale.created_at).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "N/A"}
              </p>
            </div>
          </div>

          {/* Customer & Info Grid */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-6 grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-gray-500 uppercase font-bold text-[10px]">
                Billed To (Customer Details)
              </p>
              <h4 className="text-sm font-bold text-gray-900 mt-0.5">
                {sale.customer_name || "N/A"}
              </h4>
              <p className="text-gray-700 font-medium">Mobile: {sale.customer_phone || "-"}</p>
              {sale.customer_email && <p className="text-gray-600">Email: {sale.customer_email}</p>}
              {sale.customer_address && <p className="text-gray-600">Address: {sale.customer_address}</p>}
            </div>
            <div className="text-right flex flex-col justify-center">
              <p className="text-gray-500 uppercase font-bold text-[10px]">
                Payment Status
              </p>
              <p className="text-gray-800 font-medium">Method: {sale.payment_method || "Cash"}</p>
              <p className="text-xs font-bold mt-1">
                Status:{" "}
                <span className={dueAmount === 0 ? "text-green-600" : "text-amber-600"}>
                  {dueAmount === 0 ? "FULLY PAID" : "PARTIAL DUE"}
                </span>
              </p>
            </div>
          </div>

          {/* Items Table */}
          <table className="w-full text-left border-collapse border border-gray-300 text-xs mb-6">
            <thead>
              <tr className="bg-gray-100 text-gray-800 font-bold border-b border-gray-300">
                <th className="p-2 border-r border-gray-300">#</th>
                <th className="p-2 border-r border-gray-300">Item Name</th>
                <th className="p-2 text-center border-r border-gray-300">Qty</th>
                <th className="p-2 text-right border-r border-gray-300">Price (₹)</th>
                <th className="p-2 text-right">Total (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-300 text-gray-800">
              {items && items.length > 0 ? (
                items.map((item, idx) => {
                  const price = parseFloat(item.price || 0);
                  const total = parseFloat(item.total || 0);

                  return (
                    <tr key={idx}>
                      <td className="p-2 border-r border-gray-300 font-medium text-center">
                        {idx + 1}
                      </td>
                      <td className="p-2 border-r border-gray-300 font-medium text-gray-900">
                        {item.product_name}
                      </td>
                      <td className="p-2 text-center border-r border-gray-300 font-semibold">
                        {item.quantity}
                      </td>
                      <td className="p-2 text-right border-r border-gray-300">
                        ₹{price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-2 text-right font-bold text-gray-900">
                        ₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">
                    No items available.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="bg-gray-100 font-bold text-gray-900 border-t-2 border-gray-800">
                <td
                  colSpan={3}
                  className="p-2 text-right border-r border-gray-300 uppercase"
                >
                  Summary Breakdown
                </td>
                <td className="p-2 text-right border-r border-gray-300 text-gray-600 font-normal">
                  Sub Total:
                </td>
                <td className="p-2 text-right font-bold">
                  ₹{Number(sale.sub_total || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </td>
              </tr>
              {parseFloat(sale.tax_amount || 0) > 0 && (
                <tr className="bg-gray-50 text-xs">
                  <td colSpan={3} className="border-r border-gray-300"></td>
                  <td className="p-1.5 text-right border-r border-gray-300 text-gray-600">
                    Tax ({sale.tax_percent || 0}%):
                  </td>
                  <td className="p-1.5 text-right font-medium">
                    ₹{Number(sale.tax_amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              )}
              {parseFloat(sale.discount || 0) > 0 && (
                <tr className="bg-gray-50 text-xs">
                  <td colSpan={3} className="border-r border-gray-300"></td>
                  <td className="p-1.5 text-right border-r border-gray-300 text-gray-600">
                    Discount:
                  </td>
                  <td className="p-1.5 text-right font-medium text-red-600">
                    - ₹{Number(sale.discount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              )}
              <tr className="bg-gray-100 font-extrabold text-gray-900 text-sm border-t border-gray-300">
                <td colSpan={3} className="border-r border-gray-300"></td>
                <td className="p-2 text-right border-r border-gray-300 uppercase text-indigo-700">
                  Grand Total:
                </td>
                <td className="p-2 text-right text-indigo-700">
                  ₹{Number(sale.grand_total || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </td>
              </tr>
              <tr className="bg-white text-xs">
                <td colSpan={3} className="border-r border-gray-300"></td>
                <td className="p-1.5 text-right border-r border-gray-300 text-green-700 font-semibold">
                  Amount Paid:
                </td>
                <td className="p-1.5 text-right font-bold text-green-700">
                  ₹{Number(sale.paid_amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </td>
              </tr>
              {dueAmount > 0 && (
                <tr className="bg-white text-xs">
                  <td colSpan={3} className="border-r border-gray-300"></td>
                  <td className="p-1.5 text-right border-r border-gray-300 text-red-600 font-bold">
                    Balance Due:
                  </td>
                  <td className="p-1.5 text-right font-extrabold text-red-600">
                    ₹{dueAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              )}
            </tfoot>
          </table>

          {/* Signature Line */}
          <div className="mt-12 pt-8 border-t border-gray-200 flex justify-between items-end text-xs text-gray-600">
            <div>
              <p className="italic">
                Note: Computer generated invoice, signature not required.
              </p>
            </div>
            <div className="text-center">
              <div className="border-b border-gray-400 w-44 mb-1"></div>
              <p className="font-bold text-gray-800">Authorized Signatory</p>
            </div>
          </div>

        </div>

        {/* Screen Action Footer */}
        <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2.5 cursor-pointer rounded-xl border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="bg-indigo-600 cursor-pointer text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 flex items-center gap-2 shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
        </div>

      </div>
    </div>
  );
};

export default SalePrint;