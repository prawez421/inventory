import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import PermissionsGrid from './PermissionsGrid';

export default function RoleModal({
  isOpen,
  onClose,
  editingRole,
  permissionsGrouped,
  apiBaseUrl,
  onSuccess
}) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: []
  });
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    if (editingRole) {
      setFormData({
        name: editingRole.name || '',
        description: editingRole.description || '',
        permissions: editingRole.permissions
          ? editingRole.permissions.map((p) => p.id)
          : []
      });
    } else {
      setFormData({ name: '', description: '', permissions: [] });
    }
  }, [editingRole, isOpen]);

  if (!isOpen) return null;

  // Single Permission Checkbox Toggle Logic
  const handlePermissionToggle = (permId) => {
    setFormData((prev) => {
      const currentPermissions = prev.permissions || [];
      const exists = currentPermissions.some(
        (id) => String(id) === String(permId)
      );

      return {
        ...prev,
        permissions: exists
          ? currentPermissions.filter((id) => String(id) !== String(permId))
          : [...currentPermissions, permId]
      };
    });
  };

  // Module "Select All / Deselect All" Logic
  const handleSelectModuleAll = (modulePermissions) => {
    const modulePerms = Array.isArray(modulePermissions) ? modulePermissions : [];
    const modulePermIds = modulePerms.map((p) => p.id);

    setFormData((prev) => {
      const currentPermissions = prev.permissions || [];
      
      const isAllSelected =
        modulePermIds.length > 0 &&
        modulePermIds.every((id) =>
          currentPermissions.some((selectedId) => String(selectedId) === String(id))
        );

      if (isAllSelected) {
        // Deselect all for this module
        return {
          ...prev,
          permissions: currentPermissions.filter(
            (id) => !modulePermIds.some((mId) => String(mId) === String(id))
          )
        };
      } else {
        // Select all for this module (Merge uniquely)
        const updatedList = [...currentPermissions];
        modulePermIds.forEach((mId) => {
          if (!updatedList.some((id) => String(id) === String(mId))) {
            updatedList.push(mId);
          }
        });
        return { ...prev, permissions: updatedList };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);

    const token = localStorage.getItem('token');
    const url = editingRole
      ? `${apiBaseUrl}/roles/${editingRole.id}`
      : `${apiBaseUrl}/roles`;

    const method = editingRole ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` })
        },
        body: JSON.stringify(formData)
      });

      const responseData = await res.json();

      if (responseData.status) {
        onSuccess();
        onClose();
      } else {
        alert(responseData.message || 'Operation failed');
      }
    } catch (err) {
      alert('An error occurred while saving.');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col my-8">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {editingRole ? 'Edit Role & Permissions' : 'Create New Role'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form id="roleForm" onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Sales Manager"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                rows="2"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Briefly describe what this role accesses..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>

          {/* Module-wise Permissions Sub-component */}
          <PermissionsGrid
            permissionsGrouped={permissionsGrouped}
            selectedPermissions={formData.permissions}
            onTogglePermission={handlePermissionToggle}
            onSelectModuleAll={handleSelectModuleAll}
          />
        </form>

        {/* Modal Footer */}
        <div className="p-4 border-t border-gray-200 flex items-center justify-end gap-3 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="roleForm"
            disabled={submitLoading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {editingRole ? 'Update Role' : 'Save Role'}
          </button>
        </div>
      </div>
    </div>
  );
}