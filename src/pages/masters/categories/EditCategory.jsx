import React from 'react';
import { Edit3 } from 'lucide-react';
import CategoryForm from './CategoryForm';

const EditCategory = ({ categoryData, onSubmit, onCancel }) => {
  return (
    <div className="mb-8 max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
      <div className="flex items-center gap-2 mb-5 pb-3 border-b border-gray-200">
        <Edit3 className="w-5 h-5 text-amber-500" />
        <h2 className="text-lg font-semibold text-gray-900">Edit Category</h2>
      </div>

      <CategoryForm
        initialData={categoryData}
        onSubmit={onSubmit}
        onCancel={onCancel}
        isEditing={true}
      />
    </div>
  );
};

export default EditCategory;