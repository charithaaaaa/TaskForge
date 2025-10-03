import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import BoardPage from './pages/BoardPage';
import PublicBoardPage from './pages/PublicBoardPage';
import ProfilePage from './pages/ProfilePage';
import axios from 'axios';

function App() {
  const [token, setToken] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
  }, []);

  const handleLogin = (receivedToken) => {
    localStorage.setItem('token', receivedToken);
    setToken(receivedToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${receivedToken}`;
    navigate('/dashboard');
  };
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    delete axios.defaults.headers.common['Authorization'];
    navigate('/');
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-bold text-center text-indigo-600 my-6">
        TaskForge
      </h1>
      <Routes>
        <Route path="/" element={<AuthPage setToken={handleLogin} />} />
        <Route path="/dashboard" element={<DashboardPage token={token} handleLogout={handleLogout} />} />
        <Route path="/board/:boardId" element={<BoardPage token={token} />} />
        <Route path="/public/board/:boardId" element={<PublicBoardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </div>
  );
}

export default App;