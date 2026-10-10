import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './components/Dashboard';
import LogFlight from './pages/LogFlight';
import Profile from './pages/Profile';
import PrivateRoute from './components/PrivateRoute';
import Footer from './components/Footer';

const App = () => {
  const [flightLogs, setFlightLogs] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) {
      setUser(storedUser.user);
    }
  }, []);

  useEffect(() => {
    if (user) {
      const fetchFlightLogs = async () => {
        try {
          const response = await axios.get(`http://localhost:5000/api/flights/${user._id}`);
          setFlightLogs(response.data);
        } catch (error) {
          console.error('Failed to fetch flight logs:', error);
        }
      };

      fetchFlightLogs();
    }
  }, [user]);

  return (
    <Router>
      <div className="app-container">
        <div className="content-wrap">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard flightLogs={flightLogs} setFlightLogs={setFlightLogs} />
                </PrivateRoute>
              }
            />
            <Route
              path="/log-flight/:id?"
              element={
                <PrivateRoute>
                  <LogFlight flightLogs={flightLogs} setFlightLogs={setFlightLogs} />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile flightLogs={flightLogs} setUser={setUser} />
                </PrivateRoute>
              }
            />
          </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
