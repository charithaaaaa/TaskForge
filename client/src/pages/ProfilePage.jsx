import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ProfilePage = () => {
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/profile-stats');
        setProfileData(res.data);
      } catch (err) {
        console.error("Error fetching profile data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfileData();
  }, []);

  if (isLoading) {
    return <div className="p-8 text-center">Loading profile...</div>;
  }

  if (!profileData) {
    return <div className="p-8 text-center">Could not load profile data.</div>;
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <Link to="/dashboard" className="text-indigo-600 hover:underline mb-6 block">&larr; Back to Dashboard</Link>
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-3xl font-bold mb-6 border-b pb-4">My Profile</h2>
        <div className="space-y-4">
          <p className="text-lg">
            <span className="font-semibold text-gray-600">Email:</span> {profileData.email}
          </p>
          <p className="text-lg">
            <span className="font-semibold text-gray-600">Boards Created:</span> {profileData.board_count}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;