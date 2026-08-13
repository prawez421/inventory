import React, { useState, useEffect } from 'react';
import { X, Tag, Upload } from 'lucide-react';
import { toast } from 'react-toastify';
import { getBrandById, updateBrand } from '../../../api/Axios';

const EditBrand = ({ isOpen, onClose, brandId, onBrandUpdated }) => {
  const [formData, setFormData] = useState({
    name: '',
    logo: null,
    previewUrl: '',
    description: '',
    status: 'Active',
  });

  const [fetching, setFetching] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch Existing Brand Data by ID
  useEffect(() => {
    const fetchBrandData = async () => {
      if (!brandId) return;
      try {
        setFetching(true);
        const response = await getBrandById(brandId);
        const brand = response?.data?.data || response?.data || response;

        if (brand) {
          setFormData({
            name: brand.name || '',
            logo: null,
            previewUrl: brand.logo || '',
            description: brand.description || '',
            status: brand.status || 'Active',
          });
        }
      } catch (error) {
        console.error('Error fetching brand details:', error);
        toast.error('Failed to load brand details');
        onClose();
      } finally {
        setFetching(false);
      }
    };

    if (isOpen && brandId) {
      fetchBrandData();
    }
  }, [isOpen, brandId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        logo: file,
        previewUrl: URL.createObjectURL(file),
      }));
    }
  };

  // Submit Updated Data to API
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Please enter a brand name');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append('name', formData.name.trim());
      data.append('description', formData.description || '');
      data.append('status', formData.status);

      if (formData.logo) {
        data.append('logo', formData.logo);
      }

      const response = await updateBrand(brandId, data);
      toast.success(response?.data?.message || 'Brand updated successfully!');

      const updatedBrandObj = response?.data?.data || {
        id: brandId,
        name: formData.name,
        description: formData.description,
        status: formData.status,
        logo: formData.previewUrl,
      };

      // Refresh parent table state
      if (onBrandUpdated) {
        onBrandUpdated(updatedBrandObj);
      }

      onClose();
    } catch (error) {
      console.error('Error updating brand:', error);

      if (error.response?.data?.errors?.name) {
        toast.error(error.response.data.errors.name[0]);
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to update brand. Please try again!');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Tag className="w-5 h-5 text-blue-600" /> Edit Brand
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        {fetching ? (
          <div className="flex items-center justify-center py-12 gap-2 text-slate-600 font-medium">
            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            Loading brand data...
          </div>
        ) : (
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
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter brand name"
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Logo Upload & Preview */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Brand Logo
              </label>
              <div className="flex items-center gap-4">
                {formData.previewUrl && (
                  <img
                    src={formData.previewUrl}
                    alt="Preview"
                    className="w-12 h-12 rounded-lg border border-slate-200 object-cover bg-white"
                  />
                )}
                <label className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg cursor-pointer text-xs font-medium text-slate-700 hover:bg-slate-50 transition">
                  <Upload className="w-4 h-4 text-slate-500" /> Change Logo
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
                Description
              </label>
              <textarea
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief description about the brand"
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

            {/* Modal Footer Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Updating...' : 'Update Brand'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EditBrand;