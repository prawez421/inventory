import React, { useState } from "react";
import { Users, Plus, Phone, Eye, Edit, Trash2, Search, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import SupplierEdit from "./SupplierEdit";
import { deleteSupplier } from "../../api/Axios";

export default function SupplierList({
  suppliers = [],
  onViewSupplier,
  onViewLedger,
  onAddNew,
  onUpdateSupplier,
  onDeleteSupplier,
  isLoading = false,
  onRefresh,
}) {
  // Modal State for Edit Supplier
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedSupplierForEdit, setSelectedSupplierForEdit] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Search Filter State
  const [searchTerm, setSearchTerm] = useState("");

  // Edit Button Click Handler
  const handleEditClick = (supplier) => {
    setSelectedSupplierForEdit(supplier);
    setIsEditModalOpen(true);
  };

  // Delete Action Handler
  const handleDeleteClick = async (supplier) => {
    const supplierName = supplier.supplier_name || supplier.company_name || "Supplier";
    
    if (window.confirm(`Are you sure you want to delete "${supplierName}"?`)) {
      try {
        setDeletingId(supplier.id);
        const res = await deleteSupplier(supplier.id);
        
        toast.success(res.data?.message || "Supplier deleted successfully!");

        if (onDeleteSupplier) {
          onDeleteSupplier(supplier.id);
        } else if (onRefresh) {
          onRefresh();
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to delete supplier from database!"
        );
      } finally {
        setDeletingId(null);
      }
    }
  };

  // Filter Suppliers Based on Search Input
  const filteredSuppliers = suppliers.filter((sup) => {
    const term = searchTerm.toLowerCase();
    const code = sup.supplier_code || sup.code || "";
    const name = sup.supplier_name || "";
    const company = sup.company_name || "";
    const phone = sup.phone || sup.mobile || "";
    const gst = sup.gst_number || sup.gst || "";

    return (
      code.toLowerCase().includes(term) ||
      name.toLowerCase().includes(term) ||
      company.toLowerCase().includes(term) ||
      phone.includes(term) ||
      gst.toLowerCase().includes(term)
    );
  });

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <Users className="w-6 h-6 text-blue-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-800">Supplier List</h2>
            <p className="text-xs text-gray-500">Total Suppliers: {suppliers.length}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search code, name, phone, GST..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
            />
          </div>

          {/* Add Button */}
          <button
            type="button"
            onClick={onAddNew}
            className="bg-blue-600 cursor-pointer text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Add New Supplier
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto  rounded-lg border border-gray-100">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b">
              <th className="p-3.5">Supplier Code</th>
              <th className="p-3.5">Supplier Name</th>
              <th className="p-3.5">Company</th>
              <th className="p-3.5">Phone</th>
              <th className="p-3.5">GST No.</th>
              <th className="p-3.5 text-right">Current Due (₹)</th>
              <th className="p-3.5 text-center">Status</th>
              <th className="p-3.5 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-600 text-sm">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-gray-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
                  Fetching suppliers from database...
                </td>
              </tr>
            ) : filteredSuppliers.length > 0 ? (
              filteredSuppliers.map((sup) => {
                // Direct Due Amount mapping from Backend API/Database
                const dueBalance = parseFloat(
                  sup.due_amount ?? 
                  sup.current_due ?? 
                  sup.purchases_sum_due_amount ?? 
                  sup.due ?? 
                  0
                );

                const status = sup.status || "Active";

                return (
                  <tr key={sup.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Supplier Code */}
                    <td className="p-3.5 font-semibold text-gray-800 whitespace-nowrap">
                      {sup.supplier_code || sup.code || `-`}
                    </td>

                    {/* Supplier Name */}
                    <td className="p-3.5 font-medium text-gray-900 whitespace-nowrap">
                      {sup.supplier_name || "-"}
                    </td>

                    {/* Company */}
                    <td className="p-3.5 text-gray-600 whitespace-nowrap">
                      {sup.company_name || "-"}
                    </td>

                    {/* Phone */}
                    <td className="p-3.5 whitespace-nowrap">
                      <span className="flex items-center gap-1 text-gray-600">
                        <Phone className="w-3.5 h-3.5 text-gray-400" /> {sup.phone || sup.mobile || "-"}
                      </span>
                    </td>

                    {/* GST No. */}
                    <td className="p-3.5 text-xs text-gray-600 uppercase whitespace-nowrap">
                      {sup.gst_number || sup.gst || "-"}
                    </td>

                    {/* Current Due Column (Database Direct Value) */}
                    <td className="p-3.5 text-right font-semibold whitespace-nowrap">
                      {dueBalance > 0 ? (
                        <span className="text-rose-600 bg-rose-50 px-2.5 py-1 rounded-md text-xs border border-rose-100">
                          ₹{dueBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </span>
                      ) : dueBalance < 0 ? (
                        <span className="text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md text-xs border border-blue-100">
                          ₹{Math.abs(dueBalance).toLocaleString("en-IN", { minimumFractionDigits: 2 })} (Adv)
                        </span>
                      ) : (
                        <span className="text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md text-xs border border-emerald-100">
                          ₹0.00
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="p-3.5 text-center whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
                          status.toLowerCase() === "active"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : "bg-gray-100 text-gray-600 border-gray-200"
                        }`}
                      >
                        {status}
                      </span>
                    </td>

                    {/* Actions: View / Edit / Delete */}
                    <td className="p-3.5">
                      <div className="flex justify-center items-center gap-2">
                        {/* View Supplier Details */}
                        <button
                          type="button"
                          onClick={() => onViewSupplier && onViewSupplier(sup)}
                          className="bg-indigo-50 cursor-pointer text-indigo-600 p-2 rounded-lg text-xs font-medium hover:bg-indigo-100 flex items-center gap-1 transition-colors"
                          title="View Supplier Profile & Purchase History"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>

                        {/* Edit Supplier */}
                        <button
                          type="button"
                          onClick={() => handleEditClick(sup)}
                          className="bg-gray-100 cursor-pointer text-gray-600 p-2 rounded-lg hover:bg-gray-200 transition-colors"
                          title="Edit Supplier"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Supplier */}
                        <button
                          type="button"
                          disabled={deletingId === sup.id}
                          onClick={() => handleDeleteClick(sup)}
                          className="bg-red-50 cursor-pointer text-red-600 p-2 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                          title="Delete Supplier"
                        >
                          {deletingId === sup.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="p-8 text-center text-gray-500">
                  No suppliers found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal Popup Container */}
      <SupplierEdit
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        supplierData={selectedSupplierForEdit}
        onUpdateSuccess={(updatedSupplier) => {
          if (onUpdateSupplier) {
            onUpdateSupplier(updatedSupplier);
          } else if (onRefresh) {
            onRefresh();
          }
          setIsEditModalOpen(false);
        }}
      />
    </div>
  );
}