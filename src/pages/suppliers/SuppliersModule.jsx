import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";
import AddSupplier from "./AddSupplier";
import SupplierList from "./SupplierList";
import SupplierView from "./SupplierView";
import { getSuppliers } from "../../api/Axios";

export default function SuppliersModule() {
  const location = useLocation();
  const navigate = useNavigate();

  // Current URL Path
  const currentPath = location.pathname.toLowerCase();

  // States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch Suppliers List from Backend API
  const fetchSuppliers = async () => {
    try {
      setIsLoading(true);
      const res = await getSuppliers();
      const data = res.data?.data || res.data || [];
      setSuppliers(data);

      if (data.length > 0 && !selectedSupplier) {
        setSelectedSupplier(data[0]);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load suppliers from database!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  // 1. Supplier Add Callback Handler
  const handleAddSupplier = () => {
    fetchSuppliers();
  };

  // 2. Supplier Update Callback Handler
  const handleUpdateSupplier = () => {
    fetchSuppliers();
  };

  // 3. Supplier Delete Callback Handler
  const handleDeleteSupplier = (supplierId) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== supplierId));
    fetchSuppliers();
  };

  // 4. View Supplier Detail Handler
  const handleViewSupplier = (supplier) => {
    setSelectedSupplier(supplier);
    navigate("/suppliers/view");
  };

  // 5. View Supplier Ledger Handler
  const handleViewLedger = (supplier) => {
    setSelectedSupplier(supplier);
    navigate("/suppliers/ledger");
  };

  // 6. Back to List View
  const handleBackToList = () => {
    navigate("/suppliers/list");
  };

  // Route base Modal Trigger
  const shouldShowAddModal = isAddModalOpen || currentPath === "/suppliers/add";

  return (
    <div className="flex  h-screen bg-gray-50 font-sans relative">
      {/* Global Toast Container */}
      <Toaster position="top-right" reverseOrder={false} />

      <main className="flex-1 pt-8    overflow-y-auto">
        {/* Supplier List View */}
        {(currentPath === "/suppliers/list" ||
          currentPath === "/suppliers" ||
          currentPath === "/suppliers/add") && (
          <SupplierList
            suppliers={suppliers}
            isLoading={isLoading}
            onRefresh={fetchSuppliers}
            onViewSupplier={handleViewSupplier}
            onViewLedger={handleViewLedger}
            onAddNew={() => setIsAddModalOpen(true)}
            onUpdateSupplier={handleUpdateSupplier}
            onDeleteSupplier={handleDeleteSupplier}
          />
        )}

        {/* Supplier View Detail Page */}
        {(currentPath === "/suppliers/view" ||
          currentPath.startsWith("/suppliers/view/")) && (
          <SupplierView
            supplier={selectedSupplier}
            onBack={handleBackToList}
          />
        )}

      </main>

      {/* Add Supplier Popup Modal */}
      <AddSupplier
        isOpen={shouldShowAddModal}
        onClose={() => {
          setIsAddModalOpen(false);
          if (currentPath === "/suppliers/add") {
            navigate("/suppliers/list");
          }
        }}
        onAddSuccess={handleAddSupplier}
      />
    </div>
  );
}