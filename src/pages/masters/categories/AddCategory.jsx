import React from 'react';
import { PlusCircle } from 'lucide-react';
import CategoryForm from './CategoryForm';

const AddCategory = ({ onSubmit, onCancel }) => {
  return (
    <div className="mb-8 max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
      <div className="flex items-center gap-2 mb-5 pb-3 border-b border-gray-200">
        <PlusCircle className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-900">Create New Category</h2>
      </div>

      <CategoryForm
        onSubmit={onSubmit}
        onCancel={onCancel}
        isEditing={false}
      />
    </div>
  );
};

export default AddCategory;