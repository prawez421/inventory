import React, { useState } from 'react';
import { Search, Edit2, Trash2, Tag, Loader2 } from 'lucide-react';

const CategoryList = ({ categories, loading, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // 1. Filter by search term
  // 2. Sort in Ascending Order (ASC) by ID
  const sortedAndFilteredCategories = categories
    .filter((cat) =>
      cat.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cat.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => (a.id || a._id) - (b.id || b._id)); // ASC Order Sort

  return (
    <div>
      {/* Search Input */}
      <div className="mb-6 max-w-md">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400 pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by category name or description..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition shadow-sm"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12 text-gray-500 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-sm font-medium">Loading categories...</span>
          </div>
        ) : sortedAndFilteredCategories.length === 0 ? (
          <div className="text-center p-12 text-gray-400">
            <Tag className="w-10 h-10 mx-auto mb-2 opacity-40 text-gray-400" />
            <p className="text-sm font-medium text-gray-500">No Categories found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="p-4">Category Id</th>
                  <th className="p-4">Category Name</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {sortedAndFilteredCategories.map((cat) => (
                  <tr key={cat._id || cat.id} className="hover:bg-gray-50/80 transition">
                    <td className="p-4 font-semibold text-gray-900">
                      {cat.id || cat._id}
                    </td>
                    <td className="p-4 font-semibold text-gray-900">
                      {cat.name}
                    </td>
                    <td className="p-4 text-gray-600">
                      {cat.description || <span className="text-gray-400 text-xs">No description</span>}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${
                        cat.status 
                          ? 'bg-green-100 text-green-800 border-green-300' 
                          : 'bg-gray-100 text-gray-600 border-gray-300'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          cat.status ? 'bg-green-600' : 'bg-gray-400'
                        }`}></span>
                        {cat.status ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEdit(cat)}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                          title="Edit Category"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(cat._id || cat.id)}
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Delete Category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryList;