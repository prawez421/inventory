import React, { useRef } from "react";
import { Printer, X } from "lucide-react";

export default function SupplierLedgerPrint({
  supplier,
  ledgerData = [],
  totals = {},
  totalDebit: propTotalDebit = 0,
  totalCredit: propTotalCredit = 0,
  finalBalance: propFinalBalance = 0,
  fromDate = "",
  toDate = "",
  onClose,
}) {
  const printRef = useRef(null);

  if (!supplier) return null;

  // Extract totals with fallbacks
  const totalPurchase = totals.totalDebit ?? propTotalDebit;
  const totalPaid = totals.totalCredit ?? propTotalCredit;
  const finalBalance = totals.finalBalance ?? propFinalBalance;

  // PRINT HANDLER
  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;

    // Create a hidden iframe
    const iframe = document.createElement("iframe");
    iframe.style.position = "absolute";
    iframe.style.width = "0px";
    iframe.style.height = "0px";
    iframe.style.border = "none";

    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;

    // Inject Printable HTML and Tailwind CSS into iframe
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Supplier Ledger - ${supplier.company_name || supplier.supplier_name || "Statement"}</title>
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

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 overflow-y-auto">
      <div className="bg-white mt-[200px] rounded-2xl shadow-2xl w-full max-w-4xl p-6 relative my-8">
        
        {/* Screen Controls Header */}
        <div className="flex justify-between items-center pb-4 mb-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-gray-800 text-base">
              Print Preview - Supplier Ledger
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="bg-blue-600 cursor-pointer text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-blue-700 flex items-center gap-2 shadow-sm transition-colors"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
            <button
              type="button"
              onClick={onClose}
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
                Hardware Store Name
              </h1>
              <p className="text-xs text-gray-600 mt-1">
                Main Market Road, Giridih, Jharkhand - 815301
              </p>
              <p className="text-xs text-gray-600">
                Phone: +91 98765 43210 | GSTIN: 20ABCDE1234F1Z5
              </p>
            </div>
            <div className="text-right">
              <h2 className="text-lg font-bold text-blue-700 uppercase">
                Supplier Ledger
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Date:{" "}
                {new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
              {(fromDate || toDate) && (
                <p className="text-xs font-medium text-gray-600 mt-0.5">
                  Period: {fromDate || "Start"} to {toDate || "Present"}
                </p>
              )}
            </div>
          </div>

          {/* Supplier Info */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-6 grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-gray-500 uppercase font-bold text-[10px]">
                Supplier Details
              </p>
              <h4 className="text-sm font-bold text-gray-900 mt-0.5">
                {supplier.company_name || supplier.supplier_name}
              </h4>
              <p className="text-gray-700 font-medium">{supplier.supplier_name}</p>
              <p className="text-gray-600">
                {supplier.address ? `${supplier.address}, ` : ""}
                {supplier.district || supplier.city ? `${supplier.district || supplier.city}, ` : ""}
                {supplier.state || ""}
              </p>
            </div>
            <div className="text-right flex flex-col justify-center">
              <p className="text-gray-500 uppercase font-bold text-[10px]">
                Contact Info
              </p>
              <p className="text-gray-800 font-medium">Mobile: {supplier.mobile || supplier.phone || "-"}</p>
              <p className="text-gray-800">
                GSTIN: {supplier.gst || supplier.gst_number || "N/A"}
              </p>
            </div>
          </div>

          {/* Ledger Table */}
          <table className="w-full text-left border-collapse border border-gray-300 text-xs mb-6">
            <thead>
              <tr className="bg-gray-100 text-gray-800 font-bold border-b border-gray-300">
                <th className="p-2 border-r border-gray-300">Purchase No</th>
                <th className="p-2 border-r border-gray-300">Date</th>
                <th className="p-2 border-r border-gray-300">Description</th>
                <th className="p-2 text-right border-r border-gray-300">Purchase (₹)</th>
                <th className="p-2 text-right border-r border-gray-300">Paid (₹)</th>
                <th className="p-2 text-right border-r border-gray-300">Due (₹)</th>
                <th className="p-2 text-center border-r border-gray-300">Payment</th>
                <th className="p-2 text-right">Balance (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-300 text-gray-800">
              {ledgerData.length > 0 ? (
                ledgerData.map((row, idx) => {
                  const pAmt = parseFloat(row.purchase_amount || 0);
                  const paidAmt = parseFloat(row.paid_amount || row.amount || row.credit || 0);
                  const dueAmt = parseFloat(row.due_amount || 0);
                  const runBal = parseFloat(row.running_balance || row.balance || 0);

                  return (
                    <tr key={row.id || idx}>
                      <td className="p-2 border-r border-gray-300 font-mono font-bold">
                        {row.purchase_no || row.voucherNo || row.voucher_no || "-"}
                      </td>
                      <td className="p-2 border-r border-gray-300">
                        {row.date || row.payment_date || "-"}
                      </td>
                      <td className="p-2 border-r border-gray-300 font-medium">
                        {row.description || row.particulars || "N/A"}
                      </td>
                      <td className="p-2 text-right border-r border-gray-300 font-bold text-gray-900">
                        {pAmt > 0 ? pAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 }) : "-"}
                      </td>
                      <td className="p-2 text-right border-r border-gray-300 font-semibold text-green-600">
                        {paidAmt > 0 ? paidAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 }) : "-"}
                      </td>
                      <td className="p-2 text-right border-r border-gray-300 font-semibold text-red-600">
                        {dueAmt > 0 ? dueAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 }) : "-"}
                      </td>
                      <td className="p-2 text-center border-r border-gray-300 font-medium">
                        {row.payment_type || "N/A"}
                      </td>
                      <td className="p-2 text-right font-bold text-gray-900">
                        ₹{Math.abs(runBal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        {runBal < 0 ? " Cr" : " Dr"}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-4 text-center text-gray-500">
                    No transaction records found.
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
                  Total Summary
                </td>
                <td className="p-2 text-right border-r border-gray-300 text-gray-900 font-extrabold">
                  ₹{Number(totalPurchase).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </td>
                <td className="p-2 text-right border-r border-gray-300 text-green-700 font-extrabold">
                  ₹{Number(totalPaid).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </td>
                <td colSpan={2} className="p-2 text-right border-r border-gray-300 uppercase text-gray-600">
                  Net Outstanding
                </td>
                <td className="p-2 text-right text-blue-800 font-extrabold">
                  ₹{Math.abs(Number(finalBalance)).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Signature Line */}
          <div className="mt-12 pt-8 border-t border-gray-200 flex justify-between items-end text-xs text-gray-600">
            <div>
              <p className="italic">
                Note: Computer generated statement, signature not required.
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
            onClick={onClose}
            className="px-5 py-2.5 cursor-pointer rounded-xl border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="bg-blue-600 cursor-pointer text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 flex items-center gap-2 shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
        </div>

      </div>
    </div>
  );
}