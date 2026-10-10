import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import './Profile.css';

const Profile = ({ flightLogs, setUser }) => {
  const storedUser = JSON.parse(localStorage.getItem('user'));
  const user = storedUser?.user;
  const [editPictureMode, setEditPictureMode] = useState(false);
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (user) {
      setProfilePicture(user.profilePicture || '');
    }
  }, [user]);

  const handleSaveProfilePicture = async () => {
    try {
      const response = await axios.put(`http://localhost:5000/api/users/${user._id}/profile-picture`, { profilePicture });
      const updatedUser = response.data;
      localStorage.setItem('user', JSON.stringify({ user: updatedUser }));
      setUser(updatedUser);
      setEditPictureMode(false);
    } catch (error) {
      console.error('Failed to update profile picture:', error);
    }
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const base64Image = reader.result;
      setProfilePicture(base64Image);
    };
    reader.readAsDataURL(file);
  };

  const handleSavePassword = async () => {
    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      await axios.put(`http://localhost:5000/api/users/${user._id}/password`, { password });
      alert("Password updated successfully!");
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error('Failed to update password:', error);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete your account? This action cannot be undone.");
    if (!confirmDelete) {
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/users/${user._id}`);
      alert("Account deleted successfully!");
      localStorage.removeItem('user');
      window.location.href = '/login';
    } catch (error) {
      console.error('Failed to delete account:', error);
      alert("Failed to delete account. Please try again.");
    }
  };

  const getTotalFlightHours = () => {
    return flightLogs.reduce((total, log) => {
      const departureTime = new Date(`1970-01-01T${log.departureTime}Z`);
      const arrivalTime = new Date(`1970-01-01T${log.arrivalTime}Z`);

      if (arrivalTime < departureTime) {
        arrivalTime.setHours(arrivalTime.getHours() + 24);
      }

      const duration = (arrivalTime - departureTime) / (1000 * 60 * 60);
      return total + duration;
    }, 0).toFixed(2);
  };

  const getMostVisitedDestination = () => {
    const destinationCount = flightLogs.reduce((count, log) => {
      count[log.destination] = (count[log.destination] || 0) + 1;
      return count;
    }, {});

    return Object.keys(destinationCount).reduce((a, b) => destinationCount[a] > destinationCount[b] ? a : b, '');
  };

  const getFavoriteAircraftType = () => {
    const aircraftCount = flightLogs.reduce((count, log) => {
      count[log.aircraftType] = (count[log.aircraftType] || 0) + 1;
      return count;
    }, {});

    return Object.keys(aircraftCount).reduce((a, b) => aircraftCount[a] > aircraftCount[b] ? a : b, '');
  };

  if (!user) return null;

  return (
    <div className="profile-page">
      <Sidebar />
      <div className="profile-content">
        <h2>Profile</h2>
        <div className="profile-card">
          <div className="profile-picture">
            <img src={profilePicture} alt="Profile" />
            {editPictureMode ? (
              <>
                <input type="file" onChange={handleProfilePictureChange} />
                <button onClick={handleSaveProfilePicture}>Save</button>
              </>
            ) : (
              <button onClick={() => setEditPictureMode(true)}>Change Profile Picture</button>
            )}
          </div>
          <div className="profile-info">
            <p><strong>First Name:</strong> {user.firstName}</p>
            <p><strong>Last Name:</strong> {user.lastName}</p>
            <p><strong>Email:</strong> {user.email}</p>
          </div>
        </div>
        <div className="user-statistics">
          <h3>User Statistics</h3>
          <p><strong>Total Flights:</strong> {flightLogs.length}</p>
          <p><strong>Total Flight Hours:</strong> {getTotalFlightHours()} hrs</p>
          <p><strong>Most Visited Destination:</strong> {getMostVisitedDestination()}</p>
          <p><strong>Frequently Flown Aircraft Type:</strong> {getFavoriteAircraftType()}</p>
        </div>
        <div className="account-settings">
          <h3>Change Password</h3>
          <div className="password-fields">
            <input 
              type="password" 
              placeholder="New Password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
            />
            <input 
              type="password" 
              placeholder="Confirm New Password" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
            />
          </div>
          <button onClick={handleSavePassword}>Save Password</button>
        </div>
        <div className="account-deletion">
          <h3>Delete Account</h3>
          <button onClick={handleDeleteAccount}>Delete Account</button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
