import React, { useState, useEffect } from 'react';
import WarehouseList from './WarehouseList';
import AddWarehouse from './AddWarehouse';
import EditWarehouse from './EditWarehouse';
import ViewWarehouse from './ViewWarehouse';
import { getWarehouses, deleteWarehouse } from '../../../api/Axios'; // Adjust import path if needed

function App() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'add' | 'edit' | 'view' | null
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);

  // --- TOAST STATE ---
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Show Toast Helper Function
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  // Fetch all warehouses from Laravel Backend
  const fetchWarehouses = async () => {
    setLoading(true);
    try {
      const response = await getWarehouses();
      // Laravel API response format: response.data.data
      if (response.data && response.data.data) {
        setWarehouses(response.data.data);
      } else if (Array.isArray(response.data)) {
        setWarehouses(response.data);
      }
    } catch (error) {
      console.error('Error fetching warehouses:', error);
      showToast('Failed to fetch warehouses from server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  // Close popup modal
  const closeModal = () => {
    setActiveModal(null);
    setSelectedWarehouse(null);
  };

  // Callback when a new warehouse is added in AddWarehouse component
  const handleSaveSuccess = () => {
    closeModal();
    fetchWarehouses(); // Refresh list from backend
    showToast('Warehouse added successfully! 🎉', 'success');
  };

  // Callback when a warehouse is updated in EditWarehouse component
  const handleUpdateSuccess = () => {
    closeModal();
    fetchWarehouses(); // Refresh list from backend
    showToast('Warehouse updated successfully! ✏️', 'success');
  };

  // Delete Warehouse (Backend API Call)
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this warehouse?')) {
      try {
        await deleteWarehouse(id);
        fetchWarehouses(); // Refresh list from backend
        showToast('Warehouse deleted successfully! 🗑️', 'error');
      } catch (error) {
        console.error('Delete warehouse error:', error);
        const errMsg = error.response?.data?.message || 'Failed to delete warehouse.';
        showToast(errMsg, 'error');
      }
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-50">
      {/* ------------ TOAST NOTIFICATION ------------ */}
      {toast.show && (
        <div className="fixed top-5 right-5 z-50 flex items-center animate-bounce">
          <div
            className={`px-4 py-3 rounded-lg shadow-lg text-white font-medium flex items-center space-x-2 text-sm ${
              toast.type === 'error' ? 'bg-red-600' : 'bg-green-600'
            }`}
          >
            <span>{toast.message}</span>
            <button
              onClick={() => setToast({ ...toast, show: false })}
              className="ml-3 font-bold hover:text-gray-200 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Table / Main List */}
      <WarehouseList
        warehouses={warehouses}
        loading={loading}
        onAddClick={() => setActiveModal('add')}
        onEditClick={(wh) => {
          setSelectedWarehouse(wh);
          setActiveModal('edit');
        }}
        onViewClick={(wh) => {
          setSelectedWarehouse(wh);
          setActiveModal('view');
        }}
        onDeleteClick={handleDelete}
      />

      {/* ------------ POPUP / MODAL OVERLAY ------------ */}
      {activeModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl">
            {/* ADD MODAL */}
            {activeModal === 'add' && (
              <AddWarehouse
                onSave={handleSaveSuccess}
                onCancel={closeModal}
                existingCodes={warehouses.map((w) => w.code)}
              />
            )}

            {/* EDIT MODAL */}
            {activeModal === 'edit' && (
              <EditWarehouse
                warehouseData={selectedWarehouse}
                onUpdate={handleUpdateSuccess}
                onCancel={closeModal}
                existingCodes={warehouses}
              />
            )}

            {/* VIEW MODAL */}
            {activeModal === 'view' && (
              <ViewWarehouse
                warehouseData={selectedWarehouse}
                onClose={closeModal}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;