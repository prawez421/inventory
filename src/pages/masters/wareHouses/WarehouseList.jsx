import React, { useState, useEffect } from 'react';
import { getWarehouses } from '../../../api/Axios'; // Adjust path if needed

const WarehouseList = ({
  warehouses: propWarehouses = [],
  loading: parentLoading = false,
  onAddClick,
  onEditClick,
  onViewClick,
  onDeleteClick,
}) => {
  const [warehouses, setWarehouses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(false);

  // Fetch warehouses from backend whenever search or status filter changes
  useEffect(() => {
    fetchData();
  }, [searchTerm, statusFilter]);

  // Sync if parent passes propWarehouses directly
  useEffect(() => {
    if (propWarehouses && propWarehouses.length > 0) {
      setWarehouses(propWarehouses);
    }
  }, [propWarehouses]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Backend call with query params: /api/warehouses?search=...&status=...
      const response = await getWarehouses(
        searchTerm,
        statusFilter === 'All' ? '' : statusFilter
      );
      
      if (response.data && response.data.data) {
        setWarehouses(response.data.data);
      } else if (Array.isArray(response.data)) {
        setWarehouses(response.data);
      }
    } catch (error) {
      console.error('Error fetching warehouses from backend:', error);
      // Fallback to propWarehouses if API call fails
      setWarehouses(propWarehouses);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    if (onDeleteClick) {
      onDeleteClick(id);
    }
  };

  const isDataLoading = loading || parentLoading;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md p-6 border border-gray-100">
        {/* Header Area */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Warehouse List</h1>
            <p className="text-sm text-gray-500">
              Manage all your godowns and store locations.
            </p>
          </div>
          <button
            onClick={onAddClick}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            {/* Plus Icon */}
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add New Warehouse
          </button>
        </div>

        {/* Search & Status Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            placeholder="Search by name, code, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Warehouse Table */}
        <div className="overflow-x-auto">
          {isDataLoading ? (
            <div className="flex flex-col justify-center items-center py-12">
              <span className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
              <span className="text-xs text-gray-500 mt-2 font-medium">Loading warehouses...</span>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b text-gray-700 uppercase text-xs">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Warehouse Name</th>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {warehouses.length > 0 ? (
                  warehouses.map((wh) => (
                    <tr key={wh.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 font-semibold text-gray-600">
                        #{wh.id}
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-900">
                        {wh.name}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        <span className="bg-gray-200 text-gray-800 px-2 py-1 rounded text-xs font-mono">
                          {wh.code}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{wh.location}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 text-xs rounded-full font-medium ${
                            wh.status === 'Active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {wh.status || 'Active'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center space-x-2">
                        {/* View Button */}
                        <button
                          onClick={() => onViewClick && onViewClick(wh)}
                          className="text-gray-700 hover:text-black font-medium text-xs border border-gray-300 hover:border-gray-500 px-2.5 py-1 rounded inline-flex items-center gap-1 transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                          View
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => onEditClick && onEditClick(wh)}
                          className="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-600 hover:border-blue-800 px-2.5 py-1 rounded inline-flex items-center gap-1 transition-colors cursor-pointer"
                          title="Edit Warehouse"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                          Edit
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDelete(wh.id)}
                          className="text-red-600 hover:text-red-800 font-medium text-xs border border-red-600 hover:border-red-800 px-2.5 py-1 rounded inline-flex items-center gap-1 transition-colors cursor-pointer"
                          title="Delete Warehouse"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="py-6 text-center text-gray-500">
                      No warehouse found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default WarehouseList;