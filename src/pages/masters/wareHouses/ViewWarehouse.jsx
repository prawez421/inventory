import React, { useState, useEffect } from 'react';
import { getWarehouseById } from '../../../api/Axios'; // Path ke hisab se adjust karein

const ViewWarehouse = ({ warehouseData, onClose }) => {
  const [details, setDetails] = useState(warehouseData);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Agar warehouseData me sirf basic details hain, toh backend se full details fetch karein
    if (warehouseData?.id) {
      fetchWarehouseDetails(warehouseData.id);
    } else {
      setDetails(warehouseData);
    }
  }, [warehouseData]);

  const fetchWarehouseDetails = async (id) => {
    setLoading(true);
    try {
      const response = await getWarehouseById(id);
      if (response.data && response.data.data) {
        setDetails(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching warehouse details:', error);
      // Fail hone par local prop fallback use karein
      setDetails(warehouseData);
    } finally {
      setLoading(false);
    }
  };

  if (!warehouseData) return null;

  return (
    <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-2xl mx-auto border border-gray-100">
      {/* Header */}
      <div className="flex justify-between items-start mb-4 border-b pb-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            {details?.name || warehouseData.name}
          </h2>
          <span className="inline-block mt-1 text-xs font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded border">
            Code: {details?.code || warehouseData.code}
          </span>
        </div>
        <button
          onClick={onClose}
          type="button"
          className="text-gray-400 hover:text-gray-600 font-bold text-lg p-1"
        >
          ✕
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-8">
          <span className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
          <span className="text-xs text-gray-500 mt-2 font-medium">Loading details...</span>
        </div>
      ) : (
        /* Details Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-400 block text-xs font-medium uppercase">Location</span>
            <span className="font-medium text-gray-800">
              {details?.location || warehouseData.location || 'N/A'}
            </span>
          </div>

          <div>
            <span className="text-gray-400 block text-xs font-medium uppercase">Status</span>
            <span
              className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                (details?.status || warehouseData.status) === 'Active'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {details?.status || warehouseData.status || 'Active'}
            </span>
          </div>

          <div>
            <span className="text-gray-400 block text-xs font-medium uppercase">Manager Name</span>
            <span className="font-medium text-gray-800">
              {/* Backend key fallback (manager_name / manager / managerName) */}
              {details?.manager_name ||
                details?.manager ||
                details?.managerName ||
                warehouseData.manager_name ||
                warehouseData.manager ||
                warehouseData.managerName ||
                'N/A'}
            </span>
          </div>

          <div>
            <span className="text-gray-400 block text-xs font-medium uppercase">Phone Number</span>
            <span className="font-medium text-gray-800">
              {details?.phone || warehouseData.phone || 'N/A'}
            </span>
          </div>

          <div className="sm:col-span-2">
            <span className="text-gray-400 block text-xs font-medium uppercase">Email</span>
            <span className="font-medium text-gray-800">
              {details?.email || warehouseData.email || 'N/A'}
            </span>
          </div>

          <div className="sm:col-span-2">
            <span className="text-gray-400 block text-xs font-medium uppercase">Address</span>
            <span className="font-medium text-gray-800 whitespace-pre-line">
              {details?.address || warehouseData.address || 'N/A'}
            </span>
          </div>
        </div>
      )}

      {/* Close Action */}
      <div className="mt-6 pt-3 border-t flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="bg-gray-800 hover:bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ViewWarehouse;