import React from 'react';
import { Routes, Route } from 'react-router-dom';
import UserList from './UsersList';
import NewUsers from './NewUsers';
import EditUser from './EditUser';
 // Updated: Roles component import kiya gaya hai

const UserPages = () => {
  return (
    <Routes>
      <Route path="/" element={<UserList />} />
      <Route path="/list" element={<UserList />} />
      <Route path="/add" element={<NewUsers />} />
      <Route path="/edit/:id" element={<EditUser />} />
      
      
    </Routes>
  );
};

export default UserPages;