import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  UserPlus, 
  Search, 
  Shield, 
  Edit3, 
  Trash2, 
  Mail, 
  Phone,
  AlertCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { getUsers, deleteUser, getRoles } from '../../api/Axios'; // Apne Axios path ke mutabiq verify karein

const UserList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  
  const [usersList, setUsersList] = useState([]);
  const [rolesList, setRolesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  // Fetch Initial Data
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      // Parallel API calls
      const [usersResponse, rolesResponse] = await Promise.allSettled([
        getUsers(),
        getRoles()
      ]);

      // Process Users Response
      if (usersResponse.status === 'fulfilled') {
        const uRes = usersResponse.value.data;
        const extractedUsers = Array.isArray(uRes) 
          ? uRes 
          : uRes?.data || uRes?.users || [];
        setUsersList(extractedUsers);
      } else {
        console.error('Users API Error:', usersResponse.reason);
        setErrorMessage('Failed to fetch users list.');
      }

      // Process Roles Response
      if (rolesResponse.status === 'fulfilled') {
        const rRes = rolesResponse.value.data;
        const extractedRoles = Array.isArray(rRes) 
          ? rRes 
          : rRes?.data || rRes?.roles || [];
        setRolesList(extractedRoles);
      } else {
        console.error('Roles API Error:', rolesResponse.reason);
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      setErrorMessage('Failed to load data. Please refresh and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Delete User Handler
  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name || 'this user'}?`)) return;

    setDeletingId(id);
    try {
      const response = await deleteUser(id);
      if (response.status === 200 || response.data?.status || response.data?.success) {
        setUsersList((prev) => prev.filter((user) => user.id !== id));
      } else {
        alert(response.data?.message || 'Failed to delete user.');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert(error.response?.data?.message || 'Failed to delete user.');
    } finally {
      setDeletingId(null);
    }
  };

  // Helper to extract role name gracefully
  const getRoleName = (user) => {
    if (user.role?.name) return user.role.name;
    if (typeof user.role === 'string') return user.role;
    
    // Fallback: match role_id in rolesList
    if (user.role_id) {
      const matched = rolesList.find((r) => String(r.id) === String(user.role_id));
      if (matched) return matched.name;
    }
    return 'No Role';
  };

  // Search & Role Filter Logic
  const filteredUsers = usersList.filter((user) => {
    const userRoleName = getRoleName(user);
    const matchesSearch = 
      (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
      (user.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.phone || '').toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesRole = 
      roleFilter === 'All' || 
      userRoleName.toLowerCase() === roleFilter.toLowerCase();
    
    return matchesSearch && matchesRole;
  });

  return (
    <div className="p-4 md:p-8 bg-slate-50/50 min-h-screen text-slate-800">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
              Users Management
            </h1>
            <span className="bg-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-full font-medium">
              {usersList.length} Total Users
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Manage system access, roles, and user permissions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchInitialData}
            disabled={loading}
            className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-50"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <Link
            to="/users/add"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            Add New User
          </Link>
        </div>
      </div>

      {/* Error Alert Bar */}
      {errorMessage && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Table Container Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        
        {/* Filters & Search Header */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Roles</option>
              {rolesList.map((role) => (
                <option key={role.id} value={role.name}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/50 border-b border-slate-100 text-[11px] uppercase font-bold text-slate-400 tracking-wider">
              <tr>
                <th className="py-3.5 px-6">User</th>
                <th className="py-3.5 px-6">Role</th>
                <th className="py-3.5 px-6">Phone</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                      <span>Loading users...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user) => {
                  const roleName = getRoleName(user);
                  const isStatusActive = (user.status || 'active').toLowerCase() === 'active';

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center text-sm border border-indigo-100 shrink-0">
                            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{user.name || 'Unnamed User'}</p>
                            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                              <Mail className="w-3 h-3" /> {user.email || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 rounded-lg text-xs font-semibold text-slate-700">
                          <Shield className="w-3 h-3 text-indigo-500" />
                          {roleName}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-xs text-slate-500">
                        {user.phone ? (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {user.phone}
                          </span>
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td className="py-3.5 px-6">
                        {isStatusActive ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/60">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link 
                            to={`/users/edit/${user.id}`}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition-all"
                            title="Edit User"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>
                          <button 
                            onClick={() => handleDeleteUser(user.id, user.name)}
                            disabled={deletingId === user.id}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-all disabled:opacity-50"
                            title="Delete User"
                          >
                            {deletingId === user.id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400">
                    <p className="text-sm">No users match your filters.</p>
                    {(searchTerm || roleFilter !== 'All') && (
                      <button
                        onClick={() => { setSearchTerm(''); setRoleFilter('All'); }}
                        className="mt-2 text-xs text-indigo-600 font-semibold hover:underline"
                      >
                        Clear Filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};

export default UserList;