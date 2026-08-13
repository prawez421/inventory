import React, { useState, useEffect } from 'react';
import { updateWarehouse } from '../../../api/Axios'; // Path ke hisab se adjust karein

const INITIAL_FORM_STATE = {
  id: '',
  name: '',
  code: '',
  location: '',
  address: '',
  manager_name: '',
  phone: '',
  email: '',
  status: 'Active',
};

const EditWarehouse = ({ warehouseData, onUpdate, onCancel, existingCodes = [] }) => {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (warehouseData) {
      setFormData({
        ...INITIAL_FORM_STATE,
        ...warehouseData,
        // Backend key mismatch handling (manager or manager_name)
        manager_name: warehouseData.manager_name || warehouseData.manager || '',
      });
    }
  }, [warehouseData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    if (warehouseData) {
      setFormData({
        ...INITIAL_FORM_STATE,
        ...warehouseData,
        manager_name: warehouseData.manager_name || warehouseData.manager || '',
      });
    } else {
      setFormData(INITIAL_FORM_STATE);
    }
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mandatory Validation
    if (!formData.name.trim() || !formData.code.trim() || !formData.location.trim()) {
      setErrorMessage('Please fill in all mandatory (* marked) fields!');
      return;
    }

    // Duplicate Warehouse Code Check (Client side)
    const isDuplicate = existingCodes.some(
      (item) =>
        String(item.code).toLowerCase() === formData.code.trim().toLowerCase() &&
        String(item.id) !== String(formData.id)
    );

    if (isDuplicate) {
      setErrorMessage(`Warehouse Code "${formData.code}" is already in use by another warehouse.`);
      return;
    }

    setErrorMessage('');
    setLoading(true);

    try {
      // Backend request payload (passing both manager & manager_name keys)
      const payload = {
        ...formData,
        manager: formData.manager_name,
      };

      // Call Laravel Backend API: PUT /api/warehouses/{id}
      const response = await updateWarehouse(formData.id, payload);

      if (onUpdate) {
        onUpdate(response.data.data || formData);
      }
    } catch (error) {
      console.error('Update Warehouse Error:', error);

      // Handle Laravel Validation Errors (422) or Server Error Message
      if (error.response && error.response.data) {
        const resData = error.response.data;
        if (resData.errors) {
          const firstErrorKey = Object.keys(resData.errors)[0];
          setErrorMessage(resData.errors[firstErrorKey][0]);
        } else if (resData.message) {
          setErrorMessage(resData.message);
        } else {
          setErrorMessage('Failed to update warehouse. Please try again.');
        }
      } else {
        setErrorMessage('Network error. Unable to reach backend server.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-2xl mx-auto border border-gray-100">
      {/* Header */}
      <div className="flex justify-between items-center mb-1">
        <h2 className="text-xl font-bold text-gray-800">Edit Warehouse</h2>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 font-bold text-lg disabled:opacity-50"
          >
            ✕
          </button>
        )}
      </div>
      <p className="text-xs text-gray-500 mb-6">
        Update warehouse details (ID: {formData.id}).
      </p>

      {/* Error / Alert Box */}
      {errorMessage && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 flex justify-between items-center">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage('')}
            className="font-bold ml-2 text-red-800"
          >
            ✕
          </button>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Warehouse Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Warehouse Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              placeholder="e.g. Main Store"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              required
            />
          </div>

          {/* Warehouse Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Warehouse Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="code"
              placeholder="e.g. WH001"
              value={formData.code}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              required
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="location"
              placeholder="e.g. Giridih"
              value={formData.location}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              required
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Manager Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Manager Name</label>
            <input
              type="text"
              name="manager_name"
              placeholder="e.g. John Doe"
              value={formData.manager_name || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input
              type="text"
              name="phone"
              placeholder="e.g. 9876543210"
              value={formData.phone || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              placeholder="e.g. store@example.com"
              value={formData.email || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          {/* Address */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <textarea
              name="address"
              rows="2"
              placeholder="Enter full address..."
              value={formData.address || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-100 font-medium transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow transition-colors inline-flex items-center gap-2 disabled:opacity-50"
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            )}
            {loading ? 'Updating...' : 'Update Warehouse'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditWarehouse;