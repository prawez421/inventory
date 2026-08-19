import React, { useState, useEffect } from 'react';
import { Shield, Plus, Edit2, Trash2, Loader2, AlertCircle, X, CheckSquare, Square } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8000/api';

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [permissionsGrouped, setPermissionsGrouped] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    status: 'Active',
    permissions: [] // Stores Numeric IDs
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      };

      const [rolesRes, permRes] = await Promise.all([
        fetch(`${API_BASE_URL}/roles`, { headers }),
        fetch(`${API_BASE_URL}/permissions`, { headers })
      ]);

      const rolesData = await rolesRes.json();
      const permData = await permRes.json();

      if (rolesData.status) {
        setRoles(rolesData.data || []);
      }

      if (permData.status) {
        let rawPerms = permData.data || {};
        const grouped = {};

        // Helper function to extract group name dynamically
        const getGroupName = (perm) => {
          if (!perm) return 'General';
          return (
            perm.module_name ||
            perm.module ||
            perm.group_name ||
            perm.group ||
            perm.category ||
            'General'
          );
        };

        if (Array.isArray(rawPerms)) {
          // If flat array format
          rawPerms.forEach((perm) => {
            const groupName = getGroupName(perm);
            if (!grouped[groupName]) grouped[groupName] = [];
            grouped[groupName].push(perm);
          });
        } else if (typeof rawPerms === 'object' && rawPerms !== null) {
          // If object format, check if keys are groups or flat items
          Object.entries(rawPerms).forEach(([key, value]) => {
            if (Array.isArray(value)) {
              grouped[key] = value;
            } else if (typeof value === 'object' && value !== null) {
              if (value.id) {
                // Flat key-value object
                const groupName = getGroupName(value);
                if (!grouped[groupName]) grouped[groupName] = [];
                grouped[groupName].push(value);
              } else {
                // Nested group object
                grouped[key] = Object.values(value);
              }
            }
          });
        }

        setPermissionsGrouped(grouped);
      }
    } catch (err) {
      setError('Failed to fetch roles or permissions.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (role = null) => {
    setEditingRole(role);
    if (role) {
      const mappedPerms = role.permissions
        ? role.permissions.map((p) => Number(typeof p === 'object' ? p.id : p)).filter((val) => !isNaN(val))
        : [];

      setFormData({
        name: role.name || '',
        slug: role.slug || '',
        description: role.description || '',
        status: role.status || 'Active',
        permissions: mappedPerms
      });
    } else {
      setFormData({
        name: '',
        slug: '',
        description: '',
        status: 'Active',
        permissions: []
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRole(null);
  };

  const handleNameChange = (e) => {
    const nameVal = e.target.value;
    const generatedSlug = nameVal
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '');

    setFormData((prev) => ({
      ...prev,
      name: nameVal,
      slug: generatedSlug
    }));
  };

  const handlePermissionToggle = (permId) => {
    const numId = Number(permId);
    if (isNaN(numId)) return;

    setFormData((prev) => {
      const exists = prev.permissions.includes(numId);
      if (exists) {
        return {
          ...prev,
          permissions: prev.permissions.filter((p) => p !== numId)
        };
      } else {
        return {
          ...prev,
          permissions: [...prev.permissions, numId]
        };
      }
    });
  };

  const handleGlobalSelectAll = () => {
    const allIds = [];
    Object.values(permissionsGrouped).forEach((group) => {
      const list = Array.isArray(group) ? group : Object.values(group || {});
      list.forEach((p) => {
        const id = Number(p.id);
        if (!isNaN(id)) allIds.push(id);
      });
    });

    const isAllGlobalSelected = allIds.length > 0 && allIds.every((id) => formData.permissions.includes(id));

    setFormData((prev) => ({
      ...prev,
      permissions: isAllGlobalSelected ? [] : allIds
    }));
  };

  const handleModuleToggle = (modulePermissions) => {
    const safePerms = Array.isArray(modulePermissions) ? modulePermissions : Object.values(modulePermissions || {});
    const modulePermIds = safePerms.map((p) => Number(p.id)).filter((val) => !isNaN(val));

    const allSelected = modulePermIds.length > 0 && modulePermIds.every((id) => formData.permissions.includes(id));

    setFormData((prev) => {
      if (allSelected) {
        return {
          ...prev,
          permissions: prev.permissions.filter((id) => !modulePermIds.includes(id))
        };
      } else {
        const merged = Array.from(new Set([...prev.permissions, ...modulePermIds]));
        return {
          ...prev,
          permissions: merged
        };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);

    try {
      const token = localStorage.getItem('token');
      const isEdit = !!editingRole;
      const url = isEdit
        ? `${API_BASE_URL}/roles/${editingRole.id}`
        : `${API_BASE_URL}/roles`;

      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(token && { Authorization: `Bearer ${token}` })
        },
        body: JSON.stringify(formData)
      });

      const responseData = await res.json();

      if (res.ok && responseData.status) {
        handleCloseModal();
        fetchInitialData();
      } else {
        alert(responseData.message || 'Operation failed.');
      }
    } catch (err) {
      alert('Error saving role details.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteRole = async (role) => {
    if (role.is_system) {
      alert('System roles cannot be deleted!');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete role: ${role.name}?`)) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/roles/${role.id}`, {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
          ...(token && { Authorization: `Bearer ${token}` })
        }
      });

      const responseData = await res.json();
      if (responseData.status) {
        setRoles((prev) => prev.filter((r) => r.id !== role.id));
      } else {
        alert(responseData.message || 'Failed to delete role.');
      }
    } catch (err) {
      alert('Failed to delete role.');
    }
  };

  const totalPermsCount = Object.values(permissionsGrouped).reduce((acc, curr) => {
    const list = Array.isArray(curr) ? curr : Object.values(curr || {});
    return acc + list.length;
  }, 0);

  const isAllGlobalSelected = totalPermsCount > 0 && formData.permissions.length === totalPermsCount;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="mt-2 text-sm text-gray-500 font-medium">Loading Roles & Permissions...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="w-7 h-7 text-indigo-600" />
            Roles Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage system roles, assign permissions, and set access rights.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Role
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Role List Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-600 uppercase tracking-wider">
                <th className="py-3.5 px-4 w-12 text-center">#</th>
                <th className="py-3.5 px-4">Role Name</th>
                <th className="py-3.5 px-4">Slug</th>
                <th className="py-3.5 px-4">Description</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {roles.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">
                    No roles found.
                  </td>
                </tr>
              ) : (
                roles.map((role, idx) => (
                  <tr key={role.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-4 text-center font-medium text-gray-500">{idx + 1}</td>
                    <td className="py-3.5 px-4 font-bold text-gray-900">{role.name}</td>
                    <td className="py-3.5 px-4 font-mono text-xs text-indigo-600 bg-indigo-50/50 rounded px-2 py-0.5 w-fit">
                      {role.slug}
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 max-w-xs truncate">
                      {role.description || '-'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          role.status === 'Active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {role.status || 'Active'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenModal(role)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        {!role.is_system && (
                          <button
                            type="button"
                            onClick={() => handleDeleteRole(role)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Role Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl border border-gray-100 max-h-[90vh] flex flex-col overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">
                {editingRole ? `Edit Role: ${editingRole.name}` : 'Create New Role'}
              </h3>
              <button
                type="button"
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Role Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sales Manager"
                    value={formData.name}
                    onChange={handleNameChange}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Slug <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="sales-manager"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    placeholder="Brief details about the role"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              {/* Assign Permissions Checklist */}
              <div className="pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-xs font-bold text-gray-800 uppercase">
                    Assign Permissions ({formData.permissions.length} Selected)
                  </label>

                  {totalPermsCount > 0 && (
                    <button
                      type="button"
                      onClick={handleGlobalSelectAll}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      {isAllGlobalSelected ? (
                        <>
                          <CheckSquare className="w-3.5 h-3.5" /> Unselect All Permissions
                        </>
                      ) : (
                        <>
                          <Square className="w-3.5 h-3.5" /> Select All Permissions
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {Object.keys(permissionsGrouped).length === 0 ? (
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-center text-xs text-gray-500">
                      No permissions available in DB.
                    </div>
                  ) : (
                    Object.keys(permissionsGrouped).map((moduleName) => {
                      const rawModulePerms = permissionsGrouped[moduleName] || [];
                      const modulePerms = Array.isArray(rawModulePerms)
                        ? rawModulePerms
                        : Object.values(rawModulePerms);

                      const modulePermIds = modulePerms.map((p) => Number(p.id)).filter((val) => !isNaN(val));
                      const isModuleAllSelected =
                        modulePermIds.length > 0 && modulePermIds.every((id) => formData.permissions.includes(id));

                      return (
                        <div key={moduleName} className="bg-gray-50/70 border border-gray-200 rounded-lg p-3.5">
                          {/* Module Header with Toggle */}
                          <div className="flex items-center justify-between pb-2 border-b border-gray-200/80 mb-3">
                            <span className="font-bold text-gray-800 text-xs uppercase tracking-wide">
                              {moduleName}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleModuleToggle(modulePerms)}
                              className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              {isModuleAllSelected ? (
                                <>
                                  <CheckSquare className="w-3.5 h-3.5" /> Unselect All
                                </>
                              ) : (
                                <>
                                  <Square className="w-3.5 h-3.5" /> Select All
                                </>
                              )}
                            </button>
                          </div>

                          {/* Module Items List */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                            {modulePerms.map((perm, idx) => {
                              const permId = Number(perm.id);
                              const isChecked = formData.permissions.includes(permId);

                              const permDisplayLabel =
                                perm.label ||
                                perm.display_name ||
                                perm.name ||
                                perm.title ||
                                perm.permission_name ||
                                `Permission #${permId || idx}`;

                              return (
                                <label
                                  key={permId || `perm-${idx}`}
                                  className={`flex items-center gap-2 p-2 rounded border cursor-pointer transition-colors ${
                                    isChecked
                                      ? 'bg-indigo-50/60 border-indigo-200 text-indigo-900 font-medium'
                                      : 'bg-white border-gray-200 text-gray-700 hover:border-indigo-300'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => handlePermissionToggle(permId)}
                                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 cursor-pointer"
                                  />
                                  <span className="text-xs">{permDisplayLabel}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="pt-4 flex justify-end gap-3 border-t border-gray-200 sticky bottom-0 bg-white">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                >
                  {submitLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingRole ? 'Update Role' : 'Create Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}