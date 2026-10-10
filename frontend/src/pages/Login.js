import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaGoogle, FaMicrosoft, FaFacebook } from 'react-icons/fa';
import authService from '../services/authService';
import './Login.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const userData = await authService.login(username, password);
      localStorage.setItem('user', JSON.stringify(userData));
      navigate('/dashboard');
    } catch (error) {
      setError(error.response?.data?.message || 'Login failed. Please check your credentials and try again.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2 className="login-logo"><img src='/favicon.png' alt='SkyLog' /></h2>
        <h3 className="login-title">Sign In to Your Account</h3>
        <form onSubmit={handleLogin} className="login-form">
          {error && (
            <div className="error-message">
              <i className="fas fa-exclamation-circle error-icon"></i>
              {error}
            </div>
          )}
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="login-input"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
            required
          />
          <div className="forgot-password">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>
          <button type="submit" className="login-button">Sign In</button>
        </form>
        
        <div className="alternative-login">
          <p>Or continue with</p>
          <div className="social-icons">
            <button className="social-button"><FaGoogle /></button>
            <button className="social-button"><FaMicrosoft /></button>
            <button className="social-button"><FaFacebook /></button>
          </div>
        </div>

        <div className="register-link">
          <p>Don’t have an account? <Link to="/register">Register for free</Link></p>
        </div>
        <div className="back-home">
          <Link to="/">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
