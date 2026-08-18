import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import CurrentStock from './StockReports';
import StockIn from './StockIn';
import SalesReports from './SalesReports';
import PurchaseReports from './PurchasesReports'
import ProfitLoss from './ProfitLoss';


const StockPages = () => {
  return (
    <div className="w-full bg-slate-50 min-h-screen text-slate-800 p-4 md:p-6 space-y-8">
      <Routes>
        {/* Default route */}
        <Route index element={<CurrentStock />} />
        
        {/* Sub-routes under parent routing */}
        <Route path="current" element={<CurrentStock />} />
        <Route path="in" element={<StockIn />} />
        <Route path="purchase" element={<PurchaseReports />} />
        <Route path='sales' element={<SalesReports />} />
        <Route path='profit' element={<ProfitLoss />} />
        
  

        {/* Fallback Catch-all Redirect */}
        <Route path="*" element={<Navigate to="current" replace />} />
      </Routes>
    </div>
  );
};

export default StockPages;