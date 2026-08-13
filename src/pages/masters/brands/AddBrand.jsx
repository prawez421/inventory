import React, { useState, useEffect } from 'react';
import { Tag, Upload, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { createBrand } from '../../../api/Axios'; // 👈 Connected api.js function

const AddBrand = ({ isOpen, onClose, onBrandAdded }) => {
  const initialFormState = {
    name: '',
    logo: null,
    previewUrl: '',
    description: '',
    status: 'Active',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(false);

  // Clean memory leaks when image preview changes or component unmounts
  useEffect(() => {
    return () => {
      if (formData.previewUrl) {
        URL.revokeObjectURL(formData.previewUrl);
      }
    };
  }, [formData.previewUrl]);

  // Agar popup open nahi hai toh render mat karo
  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Free old preview URL memory if exists
      if (formData.previewUrl) {
        URL.revokeObjectURL(formData.previewUrl);
      }

      setFormData((prev) => ({
        ...prev,
        logo: file,
        previewUrl: URL.createObjectURL(file),
      }));
    }
  };

  const handleClose = () => {
    // Reset form state & revoke object URL
    if (formData.previewUrl) {
      URL.revokeObjectURL(formData.previewUrl);
    }
    setFormData(initialFormState);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Please enter a brand name');
      return;
    }

    setLoading(true);

    try {
      // 1. Prepare FormData for file & text fields
      const data = new FormData();
      data.append('name', formData.name.trim());
      data.append('description', formData.description || '');
      data.append('status', formData.status);

      if (formData.logo) {
        data.append('logo', formData.logo);
      }

      // 2. Call backend API from api.js
      const response = await createBrand(data);

      // 3. Toast Notification
      toast.success(response.data.message || 'Brand added successfully!');

      // 4. Trigger parent callback with newly created brand data
      if (onBrandAdded) {
        onBrandAdded(response.data.data);
      }

      // 5. Reset & Close modal
      handleClose();
    } catch (error) {
      console.error('Error adding brand:', error);

      // Backend validation error message display
      if (error.response?.data?.errors?.name) {
        toast.error(error.response.data.errors.name[0]);
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to add brand. Please try again!');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-slate-50">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-800">Add New Brand</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Brand Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Brand Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Asian Paints, Supreme, Havells"
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Brand Logo */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Brand Logo (Optional)
            </label>
            <div className="flex items-center gap-4">
              {formData.previewUrl && (
                <img
                  src={formData.previewUrl}
                  alt="Preview"
                  className="w-12 h-12 rounded-lg border object-cover"
                />
              )}
              <label className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg cursor-pointer text-xs font-medium text-slate-700 hover:bg-slate-50 transition">
                <Upload className="w-4 h-4 text-slate-500" /> Choose Logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description (Optional)
            </label>
            <textarea
              name="description"
              rows="3"
              placeholder="Write a brief description about the brand..."
              value={formData.description}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Status <span className="text-rose-500">*</span>
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 border rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Brand'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBrand;