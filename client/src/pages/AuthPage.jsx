import React from 'react';
import Login from '../components/Login';
import Register from '../components/Register';

const AuthPage = ({ setToken }) => {
  return (
    <div className="flex flex-col md:flex-row h-screen">
      <div className="w-full md:w-1/2 p-8 flex items-center justify-center bg-gray-100">
        <Register />
      </div>
      <div className="w-full md:w-1/2 p-8 flex items-center justify-center">
        <Login setToken={setToken} />
      </div>
    </div>
  );
};

export default AuthPage;