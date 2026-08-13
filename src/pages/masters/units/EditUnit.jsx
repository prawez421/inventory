import React, { useState, useEffect } from 'react';
import { X, Ruler } from 'lucide-react';
import { toast } from 'react-toastify';
import { getUnitById, updateUnit } from '../../../api/Axios';

const EditUnit = ({ isOpen, onClose, unitId, onUnitUpdated }) => {
  const [formData, setFormData] = useState({ name: '', short_name: '', example: '' });
  const [fetching, setFetching] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUnit = async () => {
      if (!unitId) return;
      try {
        setFetching(true);
        const response = await getUnitById(unitId);
        const unit = response?.data?.data || response?.data || response;

        if (unit) {
          setFormData({
            name: unit.name || '',
            short_name: unit.short_name || unit.shortName || '',
            example: unit.example || '',
          });
        }
      } catch (error) {
        console.error('Error fetching unit:', error);
        toast.error('Failed to load unit details');
        onClose();
      } finally {
        setFetching(false);
      }
    };

    if (isOpen && unitId) {
      fetchUnit();
    }
  }, [isOpen, unitId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.short_name.trim()) {
      toast.error('Unit Name and Short Name are required!');
      return;
    }

    setLoading(true);

    try {
      const response = await updateUnit(unitId, formData);
      toast.success(response?.data?.message || 'Unit updated successfully!');
      
      const updatedUnitObj = response?.data?.data || { id: unitId, ...formData };
      
      // Notify parent component to refresh table data
      if (onUnitUpdated) {
        onUnitUpdated(updatedUnitObj);
      }
      
      onClose();
    } catch (error) {
      console.error('Error updating unit:', error);
      toast.error(error?.response?.data?.message || 'Failed to update unit.');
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
            <Ruler className="w-5 h-5 text-blue-600" /> Edit Unit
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
            Loading unit details...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Kilogram"
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Short Name / Symbol <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="short_name"
                required
                value={formData.short_name}
                onChange={handleChange}
                placeholder="e.g. kg"
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Example / Usage
              </label>
              <input
                type="text"
                name="example"
                value={formData.example}
                onChange={handleChange}
                placeholder="e.g. Weight measurement"
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Modal Footer */}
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
                {loading ? 'Updating...' : 'Update Unit'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EditUnit;