import React, { useState, useEffect } from 'react';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [permissions, setPermissions] = useState([]);
  const [popup, setPopup] = useState({ show: false, message: '', type: 'info' });

  const [user, setUser] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    role_id: '',
    status: '',
    role: null,
    created_at: '',
  });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role_id: '',
    status: 'active',
    password: '',
    password_confirmation: '',
  });

  const API_BASE_URL = 'http://127.0.0.1:8000/api';

  // Helper to show modern popup notification
  const showNotification = (message, type = 'info') => {
    setPopup({ show: true, message, type });
    setTimeout(() => {
      setPopup({ show: false, message: '', type: 'info' });
    }, 4000);
  };

  const getAuthToken = () => {
    return (
      localStorage.getItem('token') ||
      localStorage.getItem('auth_token') ||
      localStorage.getItem('access_token')
    );
  };

  const getCurrentUserId = () => {
    const directId =
      localStorage.getItem('user_id') ||
      localStorage.getItem('userId') ||
      localStorage.getItem('id');

    if (directId) return directId;

    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        return parsed.id || null;
      } catch (e) {
        return null;
      }
    }
    return null;
  };

  const getCurrentUserEmail = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        return parsed.email || null;
      } catch (e) {
        return null;
      }
    }
    return localStorage.getItem('email');
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const populateUserData = (userData) => {
    if (!userData) return;

    const formattedUser = {
      id: userData.id || '',
      name: userData.name || userData.username || '',
      email: userData.email || '',
      phone: userData.phone || userData.mobile || '',
      role_id: userData.role_id || '',
      status: userData.status || 'active',
      role: userData.role || null,
      created_at: userData.created_at || '',
    };

    setUser(formattedUser);

    setFormData({
      name: formattedUser.name,
      email: formattedUser.email,
      phone: formattedUser.phone,
      role_id: formattedUser.role_id,
      status: formattedUser.status,
      password: '',
      password_confirmation: '',
    });

    localStorage.setItem('user', JSON.stringify(formattedUser));
  };

  const fetchUserProfile = async () => {
    setLoading(true);
    const token = getAuthToken();
    const currentId = getCurrentUserId();
    const currentEmail = getCurrentUserEmail();

    if (!token) {
      showNotification('Authentication token not found! Please log in again.', 'error');
      setLoading(false);
      return;
    }

    try {
      let response = null;
      let targetUser = null;

      if (currentId) {
        response = await fetch(`${API_BASE_URL}/users/${currentId}`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const result = await response.json();
          targetUser = result.data || result.user || result;
        }
      }

      if (!targetUser || !targetUser.id) {
        response = await fetch(`${API_BASE_URL}/users`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const result = await response.json();
          const rawData = result.data || result.user || result;

          if (Array.isArray(rawData)) {
            if (currentId) {
              targetUser = rawData.find((u) => String(u.id) === String(currentId));
            }
            if (!targetUser && currentEmail) {
              targetUser = rawData.find(
                (u) => u.email && u.email.toLowerCase() === currentEmail.toLowerCase()
              );
            }
          } else if (typeof rawData === 'object') {
            targetUser = rawData;
          }
        }
      }

      if (targetUser && (targetUser.id || targetUser.email)) {
        populateUserData(targetUser);
        if (targetUser.id) {
          fetchUserPermissions(targetUser.id);
        }
      } else {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          populateUserData(JSON.parse(storedUser));
          showNotification('Showing cached user data.', 'warning');
        } else {
          showNotification('Unable to find matching user profile data.', 'error');
        }
      }
    } catch (error) {
      console.error('Fetch Profile Error:', error);
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        populateUserData(JSON.parse(storedUser));
        showNotification('Failed to fetch live profile. Showing cached data.', 'warning');
      } else {
        showNotification('An error occurred while loading profile data.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPermissions = async (userId) => {
    const token = getAuthToken();
    if (!token || !userId) return;

    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}/permissions`, {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        const permData = result.data || result.permissions || result;
        if (Array.isArray(permData)) {
          setPermissions(permData);
        }
      }
    } catch (error) {
      console.error('Permissions Fetch Error:', error);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const token = getAuthToken();
    const updateUserId = user.id || getCurrentUserId();

    if (!updateUserId) {
      showNotification('User ID not found. Unable to update profile.', 'error');
      return;
    }

    if (formData.password && formData.password !== formData.password_confirmation) {
      showNotification('Passwords do not match!', 'error');
      return;
    }

    setUpdating(true);

    const payload = {
      name: formData.name,
      phone: formData.phone,
      role_id: formData.role_id,
      status: formData.status,
    };

    if (formData.password) {
      payload.password = formData.password;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/users/${updateUserId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok || result.status) {
        const updatedData = result.data || result.user || result;
        populateUserData(updatedData);
        showNotification(result.message || 'Profile updated successfully!', 'success');
        setActiveTab('overview');
      } else {
        showNotification(result.message || 'Failed to update profile.', 'error');
      }
    } catch (error) {
      showNotification('Server update request failed. Please try again.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 relative">
      
      {/* Toast Popup Notification Banner */}
      {popup.show && (
        <div className="fixed top-5 right-5 z-50 max-w-sm animate-bounce">
          <div className={`flex items-center p-4 rounded-xl shadow-lg border text-sm font-medium ${
            popup.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
            popup.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
            popup.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' :
            'bg-blue-50 border-blue-200 text-blue-800'
          }`}>
            <span>{popup.message}</span>
            <button 
              onClick={() => setPopup({ ...popup, show: false })}
              className="ml-auto pl-3 font-bold text-gray-500 hover:text-gray-800"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-blue-600 flex items-center justify-center text-white text-3xl font-bold uppercase shadow-md">
            {user.name ? user.name.charAt(0) : 'U'}
          </div>
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-2xl font-bold text-gray-900 capitalize">{user.name || 'User Name Unavailable'}</h1>
            <p className="text-sm text-gray-500">{user.email || 'Email Unavailable'}</p>
            <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-2">
              <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-200">
                Role: {user.role?.name || (user.role_id ? `Role ID #${user.role_id}` : 'N/A')}
              </span>
              <span className={`px-3 py-1 text-xs font-semibold rounded-full border capitalize ${
                user.status?.toLowerCase() === 'active'
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}>
                Status: {user.status || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 bg-white px-4 rounded-xl shadow-sm">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-4 px-6 font-medium text-sm border-b-2 transition-all ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('edit')}
            className={`py-4 px-6 font-medium text-sm border-b-2 transition-all ${
              activeTab === 'edit'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Edit Profile
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
            <h2 className="text-lg font-bold text-gray-800 border-b pb-3">User Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <span className="text-xs text-gray-400 font-semibold uppercase block">Full Name</span>
                <p className="text-gray-800 font-medium text-base mt-1 capitalize">{user.name || 'N/A'}</p>
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold uppercase block">Email Address</span>
                <p className="text-gray-800 font-medium text-base mt-1">{user.email || 'N/A'}</p>
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold uppercase block">Phone</span>
                <p className="text-gray-800 font-medium text-base mt-1">{user.phone || 'N/A'}</p>
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold uppercase block">Role Name</span>
                <p className="text-gray-800 font-medium text-base mt-1">
                  {user.role?.name || 'N/A'}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h3 className="text-md font-bold text-gray-800 mb-3">Assigned Permissions</h3>
              {permissions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {permissions.map((perm, idx) => (
                    <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-lg border">
                      {typeof perm === 'object' ? perm.name : perm}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No permissions assigned.</p>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Edit Profile */}
        {activeTab === 'edit' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <h2 className="text-lg font-bold text-gray-800 border-b pb-3">Update Account Information</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Email (Non-editable)</label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    readOnly
                    className="w-full px-4 py-2.5 border rounded-xl bg-gray-100 text-gray-500 cursor-not-allowed outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                  <select
                    value={formData.status ? formData.status.toLowerCase() : 'active'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-md font-bold text-gray-800 mb-4">Change Password (Optional)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">New Password</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      value={formData.password_confirmation}
                      onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                      placeholder="Re-enter password"
                      className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="px-5 py-2.5 border rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:bg-blue-300 transition"
                >
                  {updating ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};

export default ProfilePage;