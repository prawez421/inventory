import React, { useState, useEffect } from "react";
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  FileText,
  Hash,
  BadgeAlert,
  CheckCircle2,
  Eye,
  Search,
  RotateCcw,
  Loader2,
  ShoppingBag,
  ArrowLeft,
  CreditCard,
  X,
  Wallet,
  ArrowRight,
  Printer,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getPurchases, createSupplierPayment } from "../../api/Axios";
import SupplierLedgerPrint from "./SupplierLedgerPrint";

export default function SupplierView({ supplier, onBack }) {
  const navigate = useNavigate();
  const today = new Date().toISOString().split("T")[0];

  // States
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Payment Modal States
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null); // Null means General/Bulk Supplier Payment
  const [payAmount, setPayAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [paymentDate, setPaymentDate] = useState(today);
  const [notes, setNotes] = useState("");
  const [isSubmittingPay, setIsSubmittingPay] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Fetch Purchase History for this specific supplier
  const fetchSupplierPurchases = async () => {
    if (!supplier?.id) return;
    try {
      setLoading(true);
      const res = await getPurchases(searchTerm, statusFilter);
      const data = res.data?.data || res.data || [];

      // Filter purchases for the current supplier
      const filtered = data.filter(
        (p) =>
          p.supplier_id === supplier.id ||
          p.supplier?.id === supplier.id ||
          p.supplier?.supplier_name === supplier.supplier_name
      );

      setPurchases(filtered);
    } catch (error) {
      console.error("Error fetching supplier purchases:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupplierPurchases();
  }, [supplier?.id, statusFilter]);

  // Calculate Overall Totals
  const totalPurchasesAmount = purchases.reduce(
    (sum, p) => sum + parseFloat(p.grand_total || 0),
    0
  );
  const totalPaidAmount = purchases.reduce(
    (sum, p) => sum + parseFloat(p.paid_amount || 0),
    0
  );
  const totalDueAmount = purchases.reduce(
    (sum, p) => sum + parseFloat(p.due_amount || 0),
    0
  );

  // Open Payment Modal (Bulk / Custom Partial Pay — invoice-level pay removed from table)
  const handleOpenPayModal = (purchase = null, prefillAmount = null) => {
    setSelectedPurchase(purchase);
    if (purchase) {
      const due = parseFloat(purchase.due_amount || 0);
      setPayAmount(due > 0 ? due : "");
      setNotes(`Payment for Purchase Invoice #${purchase.purchase_no || purchase.id}`);
    } else {
      // Bulk or Custom Partial Pay
      setPayAmount(prefillAmount !== null ? prefillAmount : totalDueAmount > 0 ? totalDueAmount : "");
      setNotes(`Supplier Balance Payment - ${supplier.supplier_name}`);
    }
    setIsPayModalOpen(true);
  };

  // Apply a paid amount locally across purchase rows (oldest-first),
  // so the table reflects the payment immediately, even before the
  // backend's own recompute lands on refetch.
  const applyOptimisticPayment = (paidNow, targetPurchaseId) => {
    setPurchases((prev) => {
      let remaining = parseFloat(paidNow) || 0;

      // Single-invoice payment: only touch that one row.
      if (targetPurchaseId) {
        return prev.map((p) => {
          if (p.id !== targetPurchaseId) return p;
          const grandTotal = parseFloat(p.grand_total || 0);
          const alreadyPaid = parseFloat(p.paid_amount || 0);
          const newPaid = Math.min(alreadyPaid + remaining, grandTotal);
          const newDue = Math.max(grandTotal - newPaid, 0);
          return { ...p, paid_amount: newPaid, due_amount: newDue };
        });
      }

      // Bulk / partial supplier payment: allocate oldest-due-first
      // across purchases that still have a due amount.
      const sorted = [...prev].sort(
        (a, b) => new Date(a.purchase_date) - new Date(b.purchase_date)
      );

      const updatedById = {};
      for (const p of sorted) {
        const grandTotal = parseFloat(p.grand_total || 0);
        const alreadyPaid = parseFloat(p.paid_amount || 0);
        const due = Math.max(grandTotal - alreadyPaid, 0);
        if (due <= 0 || remaining <= 0) continue;

        const applied = Math.min(due, remaining);
        remaining -= applied;

        const newPaid = alreadyPaid + applied;
        updatedById[p.id] = {
          ...p,
          paid_amount: newPaid,
          due_amount: Math.max(grandTotal - newPaid, 0),
        };
      }

      return prev.map((p) => updatedById[p.id] || p);
    });
  };

  // Submit Payment
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();

    if (!payAmount || parseFloat(payAmount) <= 0) {
      toast.error("Please enter a valid payment amount!");
      return;
    }

    try {
      setIsSubmittingPay(true);
      const payload = {
        supplier_id: supplier.id,
        purchase_id: selectedPurchase ? selectedPurchase.id : null,
        amount: parseFloat(payAmount),
        payment_mode: paymentMode,
        payment_date: paymentDate,
        notes: notes,
      };

      const res = await createSupplierPayment(payload);
      toast.success(res.data?.message || "Payment recorded successfully!");

      // Optimistically reflect the payment in the table right away,
      // in case the backend response for the refetch is delayed or
      // doesn't recompute paid/due amounts server-side.
      applyOptimisticPayment(
        parseFloat(payAmount),
        selectedPurchase ? selectedPurchase.id : null
      );

      setIsPayModalOpen(false);
      fetchSupplierPurchases(); // Refresh list to pull the real, backend-computed values
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit payment entry!"
      );
    } finally {
      setIsSubmittingPay(false);
    }
  };

  if (!supplier) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 text-center text-gray-500 w-full">
        <Building2 className="w-12 h-12 mx-auto text-gray-300 mb-3" />
        <p className="font-semibold text-sm">
          Please select a supplier to view complete profile and purchase history.
        </p>
      </div>
    );
  }

  // Calculate Status Badge Style
  const getStatusBadge = (status) => {
    const s = (status || "").toLowerCase();
    switch (s) {
      case "paid":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "partial":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "due":
      case "unpaid":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  // Filter Purchase Search Locally
  const filteredPurchases = purchases.filter((p) => {
    const pNo = p.purchase_no || `PUR-${p.id}`;
    const warehouse = p.warehouse?.warehouse_name || p.warehouse?.name || "";
    return (
      pNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      warehouse.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="w-full max-w-full overflow-hidden p-2 sm:p-4 md:p-6 bg-gray-50 min-h-screen text-gray-800 space-y-6 pb-24">
      {/* 1. TOP HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-2xl shadow-sm border border-gray-200 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-xl shadow-sm">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {supplier.supplier_name || "Supplier Profile"}
            </h1>
            <p className="text-gray-500 text-xs mt-0.5 flex items-center gap-2">
              <span>{supplier.company_name || "N/A"}</span>
              {supplier.supplier_code && (
                <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                  #{supplier.supplier_code}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPrintModal(true)}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Ledger
          </button>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-2 bg-white hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-xl text-xs font-semibold border border-gray-300 transition-all cursor-pointer shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Suppliers
            </button>
          )}
        </div>
      </div>

      {/* 2. SUPPLIER COMPLETE DETAILS CARD */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600"></div>

        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-5 flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-600" /> Complete Supplier Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
          <div className="space-y-1">
            <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
              Supplier Name
            </p>
            <p className="font-bold text-gray-900 text-sm">
              {supplier.supplier_name || "-"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
              Company Name
            </p>
            <p className="font-semibold text-gray-800">
              {supplier.company_name || "-"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
              Supplier Code
            </p>
            <p className="font-mono font-bold text-blue-600">
              {supplier.supplier_code || `SUP-${supplier.id}`}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
              <Phone className="w-3 h-3" /> Phone
            </p>
            <p className="font-medium text-gray-800">
              {supplier.phone || supplier.mobile || "-"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
              <Mail className="w-3 h-3" /> Email
            </p>
            <p className="font-medium text-gray-800 truncate" title={supplier.email}>
              {supplier.email || "-"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
              <Hash className="w-3 h-3" /> GST Number
            </p>
            <p className="font-mono font-semibold text-gray-800">
              {supplier.gstin || supplier.gst_number || supplier.gst || "-"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
              Current Due
            </p>
            <p className="font-extrabold text-rose-600 text-sm">
              ₹
              {parseFloat(
                supplier.due_amount || supplier.current_due || totalDueAmount
              ).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
              Status
            </p>
            <div>
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold border ${
                  (supplier.status || "active").toLowerCase() === "active"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                {(supplier.status || "active").toLowerCase() === "active" ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <BadgeAlert className="w-3 h-3" />
                )}
                {supplier.status || "Active"}
              </span>
            </div>
          </div>

          <div className="space-y-1 md:col-span-2">
            <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
              <MapPin className="w-3 h-3" /> Address
            </p>
            <p className="font-medium text-gray-700">
              {supplier.address || "-"}
            </p>
          </div>

          <div className="space-y-1 md:col-span-2">
            <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
              City / State / Pincode
            </p>
            <p className="font-medium text-gray-700">
              {[supplier.city, supplier.state, supplier.pincode]
                .filter(Boolean)
                .join(", ") || "-"}
            </p>
          </div>
        </div>
      </div>

      {/* 3. PURCHASE HISTORY TABLE SECTION */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden space-y-4 p-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-blue-600" /> Purchase History
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              List of all purchases made from {supplier.supplier_name}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search Purchase No..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-300 rounded-lg outline-none focus:border-blue-600"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white border border-gray-300 rounded-lg outline-none focus:border-blue-600 cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Due">Due</option>
            </select>

            {(searchTerm || statusFilter !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("All");
                }}
                className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg border border-gray-300 text-xs font-bold transition-all"
                title="Reset Filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse min-w-[800px]">
            <thead className="bg-gray-100 text-gray-600 uppercase text-[11px] font-bold border-b border-gray-200">
              <tr>
                <th className="p-3 whitespace-nowrap">Purchase No</th>
                <th className="p-3 whitespace-nowrap">Date</th>
                <th className="p-3 whitespace-nowrap">Warehouse</th>
                <th className="p-3 text-right whitespace-nowrap">Total (₹)</th>
                <th className="p-3 text-right whitespace-nowrap">Paid (₹)</th>
                <th className="p-3 text-right whitespace-nowrap">Due (₹)</th>
                <th className="p-3 text-center whitespace-nowrap">Status</th>
                <th className="p-3 text-center whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
                    <p className="font-semibold text-xs">
                      Loading purchase records...
                    </p>
                  </td>
                </tr>
              ) : filteredPurchases.length > 0 ? (
                filteredPurchases.map((row) => {
                  const paidAmt = parseFloat(row.paid_amount || 0);
                  const grandTotal = parseFloat(row.grand_total || 0);
                  const dueAmt = parseFloat(
                    row.due_amount ?? Math.max(grandTotal - paidAmt, 0)
                  );
                  const paymentStatus =
                    row.payment_status ||
                    row.status ||
                    (dueAmt <= 0 ? "Paid" : paidAmt > 0 ? "Partial" : "Due");
                  const pNo = row.purchase_no || `PUR-${row.id}`;

                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="p-3 font-bold text-gray-900 whitespace-nowrap">
                        {pNo}
                      </td>

                      <td className="p-3 text-gray-600 whitespace-nowrap">
                        {row.purchase_date}
                      </td>

                      <td className="p-3 text-gray-600 whitespace-nowrap">
                        {row.warehouse?.warehouse_name ||
                          row.warehouse?.name ||
                          "-"}
                      </td>

                      <td className="p-3 text-right font-bold text-gray-900 whitespace-nowrap">
                        ₹
                        {grandTotal.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </td>

                      <td className="p-3 text-right font-medium text-emerald-600 whitespace-nowrap">
                        ₹
                        {paidAmt.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </td>

                      <td className="p-3 text-right font-semibold text-rose-600 whitespace-nowrap">
                        ₹
                        {dueAmt.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </td>

                      <td className="p-3 text-center whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                            paymentStatus
                          )}`}
                        >
                          {paymentStatus}
                        </span>
                      </td>

                      {/* Action: only View — invoice-level Pay button removed. Use the bulk / partial pay buttons below the table. */}
                      <td className="p-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/purchase/invoice/${row.id}`)
                          }
                          className="px-2.5 py-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-semibold text-[11px] border border-blue-200 inline-flex items-center gap-1 cursor-pointer"
                          title="View Invoice"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-gray-400">
                    <ShoppingBag className="w-7 h-7 mx-auto mb-2 text-gray-300" />
                    <p className="font-semibold text-gray-600 text-xs">
                      No purchase records found
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      No purchase orders registered for this supplier yet.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
            {/* Table Footer Summary */}
            {filteredPurchases.length > 0 && (
              <tfoot>
                <tr className="bg-gray-100 font-bold text-gray-900 border-t-2 border-gray-300 text-xs">
                  <td colSpan="3" className="p-3 text-right uppercase">
                    Total Summary:
                  </td>
                  <td className="p-3 text-right text-gray-900 font-extrabold whitespace-nowrap">
                    ₹
                    {totalPurchasesAmount.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="p-3 text-right text-emerald-600 font-extrabold whitespace-nowrap">
                    ₹
                    {totalPaidAmount.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="p-3 text-right text-rose-600 font-extrabold whitespace-nowrap">
                    ₹
                    {totalDueAmount.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td colSpan="2"></td>
                </tr>
              </tfoot>
            )}
            
          </table>
        </div>

        {/* 4. TOTAL SUMMARY VIEW (below table) + Bulk / Partial Payment Actions */}
        <div className="bg-slate-800/95 rounded-2xl py-4 px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="grid grid-cols-3 gap-6 text-xs w-full sm:w-auto">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-gray-400 font-semibold text-[10px] uppercase">
                  Total Purchase Value
                </p>
                <p className="font-extrabold text-white text-sm">
                  ₹
                  {totalPurchasesAmount.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                  })}
                </p>
              </div>
            </div>

            <div>
              <p className="text-gray-400 font-semibold text-[10px] uppercase">
                Total Paid
              </p>
              <p className="font-extrabold text-emerald-400 text-sm">
                ₹
                {totalPaidAmount.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>

            <div>
              <p className="text-gray-400 font-semibold text-[10px] uppercase">
                Net Remaining Due
              </p>
              <p className="font-extrabold text-rose-400 text-sm">
                ₹
                {totalDueAmount.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {/* Custom Partial Pay Button */}
            <button
              type="button"
              onClick={() => handleOpenPayModal(null, "")}
              className="flex-1 sm:flex-initial px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-bold text-xs border border-gray-300 transition-all cursor-pointer shadow-sm"
            >
              Pay Any Amount (Partial)
            </button>

            {/* Pay Full Due Button */}
            <button
              type="button"
              disabled={totalDueAmount <= 0}
              onClick={() => handleOpenPayModal(null, totalDueAmount)}
              className={`flex-1 sm:flex-initial px-5 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm ${
                totalDueAmount > 0
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              Pay Full Due (₹
              {totalDueAmount.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
              })}
              ) <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>


      {/* 5. PAYMENT MODAL POPUP */}
      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative animate-in fade-in zoom-in duration-150">
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-3 border-b border-gray-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">
                    {selectedPurchase
                      ? "Record Invoice Payment"
                      : "Record Supplier Payment"}
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    {selectedPurchase
                      ? selectedPurchase?.purchase_no ||
                        `PUR-${selectedPurchase?.id}`
                      : supplier.supplier_name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPayModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handlePaymentSubmit} className="space-y-4 text-xs">
              {/* Purchase Details Banner */}
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200/60 flex justify-between items-center">
                <div>
                  <span className="text-gray-400 font-medium block">
                    {selectedPurchase ? "Invoice Total" : "Supplier Total Due"}
                  </span>
                  <span className="font-bold text-gray-800 text-xs">
                    ₹
                    {(selectedPurchase
                      ? parseFloat(selectedPurchase?.grand_total || 0)
                      : totalDueAmount
                    ).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 font-medium block">
                    Remaining Due
                  </span>
                  <span className="font-extrabold text-rose-600 text-xs">
                    ₹
                    {(selectedPurchase
                      ? parseFloat(selectedPurchase?.due_amount || 0)
                      : totalDueAmount
                    ).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Payment Amount (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="1"
                  placeholder="Enter amount (e.g. 500, 1000)"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-500 font-bold text-gray-900"
                />
              </div>

              {/* Payment Mode */}
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Payment Mode
                </label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-500 bg-white"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI / QR</option>
                  <option value="Bank Transfer">Bank Transfer / NEFT</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Card">Card</option>
                </select>
              </div>

              {/* Payment Date */}
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Payment Date
                </label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-500 bg-white"
                />
              </div>

              {/* Remarks */}
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Remarks / Notes
                </label>
                <input
                  type="text"
                  placeholder="Payment notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-500"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPayModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPay}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  {isSubmittingPay ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    "Submit Payment"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. PRINT LEDGER MODAL */}
      {showPrintModal && (
        <SupplierLedgerPrint
          supplier={supplier}
          ledgerData={purchases}
          totals={{
            totalDebit: totalPurchasesAmount,
            totalCredit: totalPaidAmount,
            finalBalance: totalDueAmount,
          }}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
}