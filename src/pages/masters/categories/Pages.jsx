import React, { useState, useEffect } from 'react';
import { Plus, FolderTree } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';

// Sub Components Imports
import AddCategory from './AddCategory';
import EditCategory from './EditCategory';
import CategoryList from './CategoryList';

function Pages() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // UI States
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Fetch Categories
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://127.0.0.1:8000/api/categories', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategories(response.data?.data || response.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch categories!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Submit Handler (Add / Edit)
  const handleFormSubmit = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      
      if (editingCategory) {
        const response = await axios.put(
          `http://127.0.0.1:8000/api/categories/${editingCategory._id || editingCategory.id}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success(response.data?.message || 'Category updated successfully!');
      } else {
        const response = await axios.post(
          'http://127.0.0.1:8000/api/categories',
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success(response.data?.message || 'Category added successfully!');
      }

      setShowAddForm(false);
      setEditingCategory(null);
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong!');
    }
  };

  // Delete Handler
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`http://127.0.0.1:8000/api/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(response.data?.message || 'Category deleted!');
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete category!');
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen text-gray-900">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-900">
            <FolderTree className="w-7 h-7 text-blue-600" />
            Category Management
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Manage product categories, GST rates, measurement units, and warehouse locations
          </p>
        </div>

        {!showAddForm && !editingCategory && (
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-sm transition cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" /> Add New Category
          </button>
        )}
      </div>

      {/* Forms */}
      {showAddForm && (
        <AddCategory
          parentCategories={categories}
          onSubmit={handleFormSubmit}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {editingCategory && (
        <EditCategory
          categoryData={editingCategory}
          parentCategories={categories}
          onSubmit={handleFormSubmit}
          onCancel={() => setEditingCategory(null)}
        />
      )}

      {/* Data Table */}
      <CategoryList
        categories={categories}
        loading={loading}
        onEdit={(cat) => {
          setShowAddForm(false);
          setEditingCategory(cat);
        }}
        onDelete={handleDelete}
      />

    </div>
  );
}

export default Pages;