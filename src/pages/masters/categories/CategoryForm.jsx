import React, { useState, useEffect } from 'react';
import { Tag, Save, X, Power, AlignLeft } from 'lucide-react';
import { toast } from 'react-toastify';

const CategoryForm = ({ 
  initialData = {}, 
  onSubmit, 
  onCancel, 
  isEditing = false 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: true,
  });

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setFormData({
        name: initialData.name || '',
        description: initialData.description || '',
        status: initialData.status ?? true,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Category Name is required!');
      return;
    }

    onSubmit({
      ...initialData,
      name: formData.name.trim(),
      description: formData.description.trim(),
      status: formData.status,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
      
      {/* 1. Category Name */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
          Category Name <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
            <Tag className="w-4 h-4" />
          </span>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Fasteners & Screws"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
          />
        </div>
      </div>

      {/* 2. Description */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
          Description
        </label>
        <div className="relative">
          <span className="absolute top-3 left-0 flex items-center pl-3.5 text-gray-400">
            <AlignLeft className="w-4 h-4" />
          </span>
          <textarea
            name="description"
            rows="3"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter category details..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition resize-none"
          />
        </div>
      </div>

      {/* 3. Status Toggle */}
      <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl">
        <div className="flex items-center gap-2.5">
          <Power className={`w-4 h-4 ${formData.status ? 'text-emerald-600' : 'text-gray-400'}`} />
          <div>
            <p className="text-xs font-semibold text-gray-800 uppercase tracking-wider">Status</p>
            <p className="text-xs text-gray-500">{formData.status ? 'Active' : 'Inactive'}</p>
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            name="status"
            checked={formData.status}
            onChange={handleChange}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
        </label>
      </div>

      {/* 4. Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-200">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition cursor-pointer"
          >
            <X className="w-4 h-4" /> Cancel
          </button>
        )}
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition cursor-pointer"
        >
          <Save className="w-4 h-4" /> {isEditing ? 'Update Category' : 'Save Category'}
        </button>
      </div>
    </form>
  );
};

export default CategoryForm;