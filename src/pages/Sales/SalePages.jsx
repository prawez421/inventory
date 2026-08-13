import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import SaleAdd from './SaleAdd';
import SaleList from './SaleList';
import SaleView from './SaleView';
import SalePrint from './SalePrint';
import SaleEdit from './SaleEdit'; // <--- Import SaleEdit Component

const SalePages = () => {
  return (
    <Routes>
      <Route index element={<Navigate to="list" replace />} />
      <Route path="new" element={<SaleAdd />} />
      <Route path="list" element={<SaleList />} />
      <Route path="edit/:id" element={<SaleEdit />} /> {/* <--- Route for Edit */}
      <Route path="invoice/:id" element={<SaleView />} />
      <Route path="print/:id" element={<SalePrint />} />
    </Routes>
  );
};

export default SalePages;