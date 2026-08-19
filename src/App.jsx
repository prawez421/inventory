import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import Dashboard from './pages/dashboard/Dashboard';
import Category from './pages/masters/categories/Pages';
import Products from './pages/masters/products/ProductsPage';
import Login from './pages/auth/Login';
import Units from './pages/masters/units/PageUnit';
import PageWarehouse from './pages/masters/wareHouses/PagesWarehouse';
import Suppliers from './pages/suppliers/SuppliersModule';
import PagesPurchase from './pages/purchases/PagesPurchase';
import Sale from './pages/Sales/SalePages';
import BrandPage from './pages/masters/brands/BrandPage';
import Reports from './pages/reports/ReportsPages';
import UserPages from './pages/users/UsersPages';
import Roles from './pages/users/roles/Roles';
import Profile from './pages/setting/Profile';




// Helper function to check auth status dynamically
const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  // Token empty, null, or undefined to nahi check karega
  return Boolean(token && token !== 'undefined' && token !== 'null');
};

// Protected Route: Check automatically on route change
const ProtectedRoute = ({ children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Public Route: Prevents logged-in users from seeing Login page
const PublicRoute = ({ children }) => {
  if (isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

// Main Layout Wrapper
const DashboardLayout = () => {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Navbar />
        <main>
          <Routes>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="categories" element={<Category />} />
            <Route path="products" element={<Products />} />
            <Route path="brands/*" element={<BrandPage />} />
            <Route path="units/*" element={<Units />} />
            <Route path="warehouses/*" element={<PageWarehouse />} />
            <Route path="suppliers/*" element={<Suppliers />} />
            <Route path="purchase/*" element={<PagesPurchase />} />
            <Route path="sales/*" element={<Sale />} />
            <Route path="report/*" element={<Reports />} />
            <Route path="users/*" element={<UserPages/>} />
            <Route path='/users/roles/' element={<Roles />} />
            <Route path='/settings/profile' element={<Profile />} />
           
           
            
            
          </Routes>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />

      <Routes>
        {/* Root Path Redirect */}
        <Route
          path="/"
          element={
            isAuthenticated() ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Login Page Route */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        {/* All Dashboard Protected Routes */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;