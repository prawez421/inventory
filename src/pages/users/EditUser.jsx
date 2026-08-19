import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  User, 
  Mail, 
  Phone, 
  Shield, 
  Lock 
} from 'lucide-react';
import { getUserById, updateUser, getRoles } from '../../api/Axios'; // Path match karein

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role_id: '',
    status: 'active',
    password: '',
    password_confirmation: ''
  });

  const [rolesList, setRolesList] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  // Initial Fetch: User Details & Roles
  useEffect(() => {
    if (id) {
      fetchInitialData();
    }
  }, [id]);

  const fetchInitialData = async () => {
    setPageLoading(true);
    setErrorMessage('');
    try {
      const [userRes, rolesRes] = await Promise.all([
        getUserById(id),
        getRoles()
      ]);

      // Extract User Data
      const userData = userRes.data?.data || userRes.data?.user || userRes.data;
      if (userData) {
        setFormData({
          name: userData.name ?? '',
          email: userData.email ?? '',
          phone: userData.phone ?? '',
          role_id: userData.role_id ?? userData.role?.id ?? '',
          status: userData.status ?? 'active',
          password: '',
          password_confirmation: ''
        });
      }

      // Extract Roles Data
      const rolesData = rolesRes.data?.data || rolesRes.data?.roles || rolesRes.data;
      if (Array.isArray(rolesData)) {
        setRolesList(rolesData);
      }

    } catch (error) {
      console.error('Error loading edit page:', error);
      setErrorMessage(
        error.response?.data?.message || 'Failed to load user details. Please try again.'
      );
    } finally {
      setPageLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear field-specific validation error on change
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setErrorMessage('');
    setValidationErrors({});
    setSuccessMessage('');

    // Quick Frontend Password Mismatch Check
    if (formData.password && formData.password !== formData.password_confirmation) {
      setValidationErrors({
        password_confirmation: ['Password confirmation does not match.']
      });
      setSubmitLoading(false);
      return;
    }

    // Prepare payload (Only send password if provided)
    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      role_id: formData.role_id,
      status: formData.status,
    };

    if (formData.password.trim() !== '') {
      payload.password = formData.password;
      payload.password_confirmation = formData.password_confirmation;
    }

    try {
      const response = await updateUser(id, payload);
      
      if (response.status === 200 || response.data?.status || response.data?.success) {
        setSuccessMessage('User updated successfully!');
        setTimeout(() => {
          navigate('/users'); // Redirect back to Users List
        }, 1200);
      }
    } catch (error) {
      console.error('Update User Error:', error);
      if (error.response?.status === 422) {
        // Validation Errors from Laravel
        setValidationErrors(error.response.data.errors || {});
      } else {
        setErrorMessage(
          error.response?.data?.message || 'Failed to update user. Please try again.'
        );
      }
    } finally {
      setSubmitLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex items-center justify-center p-4">
        <div className="flex items-center gap-3 text-slate-500 font-medium">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
          <span>Loading user details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-slate-50/50 min-h-screen text-slate-800">
      
      {/* Top Header */}
      <div className="max-w-3xl mx-auto mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/users"
            className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-all text-slate-600"
            title="Back to Users"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit User</h1>
            <p className="text-xs text-slate-500 mt-0.5">Update account information and access permissions.</p>
          </div>
        </div>
      </div>

      {/* Main Form Container */}
      <div className="max-w-3xl mx-auto bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden p-6 md:p-8">

        {/* Global Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-700 text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Basic Info */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Personal Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <div className="relative">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                    className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border ${
                      validationErrors.name ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                    } rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all`}
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
                {validationErrors.name && (
                  <p className="text-xs text-red-500 mt-1">{validationErrors.name[0]}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="john@example.com"
                    className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border ${
                      validationErrors.email ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                    } rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all`}
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
                {validationErrors.email && (
                  <p className="text-xs text-red-500 mt-1">{validationErrors.email[0]}</p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <div className="relative">
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 234 567 890"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
                {validationErrors.phone && (
                  <p className="text-xs text-red-500 mt-1">{validationErrors.phone[0]}</p>
                )}
              </div>

            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: Role & Status */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Role & Permissions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Role Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">System Role *</label>
                <div className="relative">
                  <select
                    name="role_id"
                    value={formData.role_id}
                    onChange={handleChange}
                    required
                    className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border ${
                      validationErrors.role_id ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                    } rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all text-slate-700`}
                  >
                    <option value="" disabled>Select a role</option>
                    {rolesList.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                  <Shield className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
                {validationErrors.role_id && (
                  <p className="text-xs text-red-500 mt-1">{validationErrors.role_id[0]}</p>
                )}
              </div>

              {/* Status Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Account Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all text-slate-700"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: Optional Password Change */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Change Password</h2>
              <span className="text-[11px] text-slate-400">(Leave blank to keep existing password)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              
              {/* New Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                <div className="relative">
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border ${
                      validationErrors.password ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                    } rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all`}
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
                {validationErrors.password && (
                  <p className="text-xs text-red-500 mt-1">{validationErrors.password[0]}</p>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
                <div className="relative">
                  <input
                    type="password"
                    name="password_confirmation"
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border ${
                      validationErrors.password_confirmation ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                    } rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all`}
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
                {validationErrors.password_confirmation && (
                  <p className="text-xs text-red-500 mt-1">{validationErrors.password_confirmation[0]}</p>
                )}
              </div>

            </div>
          </div>

          {/* Buttons Footer */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Link
              to="/users"
              className="px-5 py-2.5 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 text-sm font-semibold transition-all"
            >
              Cancel
            </Link>
            
            <button
              type="submit"
              disabled={submitLoading}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>

    </div>
  );
};

export default EditUser;