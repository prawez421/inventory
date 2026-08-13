import React from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { ShoppingBag, ClipboardList, RotateCcw, FileText } from 'lucide-react';

// Import sub-components
import NewPurchase from './NewPurchase';
import PurchaseList from './PurchaseList';
import PurchaseReturn from './PurchaseReturn';
import PurchaseInvoice from './PurchaseInvoice';
import PurchaseEdit from './PurchaseEdit';

const PagesPurchase = () => {
  const location = useLocation();

  // Navigation Items with Lucide Icons
  const navItems = [
    { label: "New Purchase", path: "/purchase/new", icon: <ShoppingBag className="w-4 h-4" /> },
    { label: "Purchase List", path: "/purchase/list", icon: <ClipboardList className="w-4 h-4" /> },
    { label: "Purchase Return", path: "/purchase/return", icon: <RotateCcw className="w-4 h-4" /> },
    { label: "Purchase Invoice", path: "/purchase/list", icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation Bar / Tabs */}
      <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between h-auto sm:h-16 py-3 sm:py-0 gap-3">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-slate-800">Purchases Management</span>
            </div>
            
            <nav className="flex flex-wrap justify-center space-x-1">
              {navItems.map((item) => {
                // Check active status
                const isActive = 
                  location.pathname === item.path ||
                  (item.label === "Purchase Invoice" && location.pathname.startsWith('/purchase/invoice'));
                
                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition-all ${
                      isActive
                        ? 'bg-blue-50 text-blue-600 border border-blue-200'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="py-4">
        <Routes>
          {/* Default Route Redirect to Purchase List */}
          <Route path="/" element={<Navigate to="/purchase/list" replace />} />
          
          {/* Main Module Routes */}
          <Route path="/new" element={<NewPurchase />} />
          <Route path="/list" element={<PurchaseList />} />
          <Route path="/edit/:id" element={<PurchaseEdit />} />
          <Route path="/return" element={<PurchaseReturn />} />
          
          {/* Direct invoice access without ID redirects to list */}
          <Route path="/invoice" element={<Navigate to="/purchase/list" replace />} />
          <Route path="/invoice/:id" element={<PurchaseInvoice />} />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/purchase/list" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default PagesPurchase;