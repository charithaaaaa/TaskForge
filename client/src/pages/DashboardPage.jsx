import React from 'react';
import { Link } from 'react-router-dom';
import BoardList from '../components/BoardList';

const DashboardPage = ({ token, handleLogout }) => {
  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Dashboard</h2>
        <div className="flex items-center gap-4">
          <Link to="/profile" className="px-4 py-2 font-bold text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
            My Profile
          </Link>
          <button 
            onClick={handleLogout}
            className="px-4 py-2 font-bold text-white bg-red-600 rounded-md hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>
      <p className="mb-6">Welcome! You are logged in.</p>
      <BoardList token={token} />
    </div>
  );
};

export default DashboardPage;