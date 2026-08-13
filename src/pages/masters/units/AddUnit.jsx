import React, { useState } from 'react';
import { Ruler, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { createUnit } from '../../../api/Axios';

const AddUnit = ({ isOpen, onClose, onUnitAdded }) => {
  // Fix: shortName ki jagah short_name
  const initialFormState = { name: '', short_name: '', example: '' };
  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleClose = () => {
    setFormData(initialFormState);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Fix: short_name check
    if (!formData.name.trim() || !formData.short_name.trim()) {
      toast.error('Unit Name and Short Name are required!');
      return;
    }

    setLoading(true);

    try {
      const response = await createUnit(formData);
      toast.success(response.data.message || 'Unit added successfully!');

      if (onUnitAdded) {
        onUnitAdded(response.data.data);
      }

      handleClose();
    } catch (error) {
      console.error('Error adding unit:', error);
      toast.error(error.response?.data?.message || 'Failed to add unit.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between p-4 border-b bg-slate-50">
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-800">Add New Unit</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Unit Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Meter, Kilogram, Pieces"
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Short Name / Symbol <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="short_name" // Fix: name="short_name"
              required
              placeholder="e.g. m, kg, pcs, ltr"
              value={formData.short_name} // Fix: formData.short_name
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Example / Usage (Optional)
            </label>
            <input
              type="text"
              name="example"
              placeholder="e.g. Wire, Pipe, Cement, Paint"
              value={formData.example}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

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
              {loading ? 'Saving...' : 'Save Unit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUnit;