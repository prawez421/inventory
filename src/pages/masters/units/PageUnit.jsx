import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import ListUnit from './ListUnit';
import EditUnit from './EditUnit';
import ViewUnit from './ViewUnit';

const UnitPage = () => {
  return (
    <Routes>
      <Route index element={<ListUnit />} />
      <Route path="edit/:id" element={<EditUnit />} />
      <Route path="view/:id" element={<ViewUnit />} />
      <Route path="*" element={<Navigate to="" replace />} />
    </Routes>
  );
};

export default UnitPage;