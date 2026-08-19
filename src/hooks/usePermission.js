import { useMemo } from 'react';

export const usePermission = () => {
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  }, []);

  const permissions = useMemo(() => {
    const raw = user?.permissions || localStorage.getItem('permissions');
    if (!raw) return [];
    try {
      return typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch {
      return [];
    }
  }, [user]);

  // Check if current user is Admin / Super Admin
  const isSuperAdmin = 
    user?.role === 'admin' || 
    user?.role === 'super-admin' || 
    user?.is_admin === 1 || 
    user?.is_admin === true;

  const hasPermission = (permissionName) => {
    // 🟢 ADMIN BYPASS: Admin ko har permission ke liye automatically true return karega
    if (isSuperAdmin) return true;
    
    if (!permissionName) return true;

    return permissions.some((p) => {
      if (typeof p === 'string') return p === permissionName;
      if (typeof p === 'object' && p?.name) return p.name === permissionName;
      return false;
    });
  };

  return { hasPermission, isSuperAdmin, permissions };
};