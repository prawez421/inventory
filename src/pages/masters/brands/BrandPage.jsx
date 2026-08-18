import React from 'react';
import { Routes, Route } from 'react-router-dom';

 

// Import Brand Components
import BrandList from './BrandList';
import EditBrand from './EditBrand';
import ViewBrand from './ViewBrand';



const BrandPage = () => {
  return (
    <Routes>
      {/* Default Path: /brands (Isme List + Add Modal dono shamil hain) */}
      <Route index element={<BrandList />} />
      
      {/* Path: /brands/edit/:id */}
      <Route path="edit/:id" element={<EditBrand />} />
      
      {/* Path: /brands/view/:id */}
      <Route path="view/:id" element={<ViewBrand />} />
    </Routes>
  );
};

export default BrandPage;