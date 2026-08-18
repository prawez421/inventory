import React, { useState, useEffect } from 'react';
import { Shield, Plus, Edit2, Trash2, Users, Lock, AlertCircle, Loader2 } from 'lucide-react';
import RoleModal from './RoleModal';

const API_BASE_URL = 'http://localhost:8000/api';

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [permissionsGrouped, setPermissionsGrouped] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);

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
      } else {
        setError(rolesData.message || 'Roles fetch failed.');
      }

      if (permData.status) {
        // Robust Extraction: Covers all standard backend response formats
        const extractedPermissions =
          permData.data?.permissions ||
          permData.permissions ||
          permData.data ||
          {};

        setPermissionsGrouped(extractedPermissions);
      }
    } catch (err) {
      setError('Failed to load roles and permissions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (role = null) => {
    setEditingRole(role);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRole(null);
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
          Authorization: token ? `Bearer ${token}` : ''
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

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="mt-2 text-sm text-gray-500">Loading Roles & Permissions...</p>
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
            Roles & Permissions
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage system roles, user assignments, and access control policies.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Create New Role
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((role) => (
          <div
            key={role.id}
            className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    role.is_system ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {role.is_system ? 'System Role' : 'Custom Role'}
                </span>

                <div className="flex items-center space-x-1">
                  <button
                    type="button"
                    onClick={() => handleOpenModal(role)}
                    className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-md hover:bg-gray-100 transition-colors"
                    title="Edit Role"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {!role.is_system && (
                    <button
                      type="button"
                      onClick={() => handleDeleteRole(role)}
                      className="p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-gray-100 transition-colors"
                      title="Delete Role"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <h2 className="text-lg font-bold text-gray-900 mt-3">{role.name}</h2>
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                {role.description || 'No description provided.'}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-gray-400" />
                <span>{role.users_count ?? 0} Users</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-gray-400" />
                <span>{role.permissions_count ?? role.permissions?.length ?? 0} Permissions</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Role Create/Edit Modal */}
      <RoleModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        editingRole={editingRole}
        permissionsGrouped={permissionsGrouped}
        apiBaseUrl={API_BASE_URL}
        onSuccess={fetchInitialData}
      />
    </div>
  );
}