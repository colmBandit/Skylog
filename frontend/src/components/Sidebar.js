import React from 'react';
import { FaHome, FaBook, FaUser, FaSignOutAlt } from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>SkyLog</h2>
      </div>
      <ul className="sidebar-menu">
        <li>
          <a href="/dashboard">
            <FaHome className="sidebar-icon" /> Dashboard
          </a>
        </li>
        <li>
          <a href="/log-flight">
            <FaBook className="sidebar-icon" /> Log Flight
          </a>
        </li>
        <li>
          <a href="/profile">
            <FaUser className="sidebar-icon" /> Profile
          </a>
        </li>
        <li>
          <a href="/" className="logout-button" onClick={() => localStorage.removeItem('user')}>
            <FaSignOutAlt className="sidebar-icon" /> Logout
          </a>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
