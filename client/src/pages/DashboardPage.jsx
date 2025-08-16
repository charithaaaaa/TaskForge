import React from 'react';
import BoardList from '../components/BoardList';

const DashboardPage = ({ token, handleLogout }) => {
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Dashboard</h2>
        <button 
          onClick={handleLogout}
          className="px-4 py-2 font-bold text-white bg-red-600 rounded-md hover:bg-red-700"
        >
          Logout
        </button>
      </div>
      <p className="mb-6">Welcome! You are logged in.</p>
      <BoardList token={token} />
    </div>
  );
};

export default DashboardPage;