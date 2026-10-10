import { useEffect, useState } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';
import api from './api/client';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import LogFlight from './pages/LogFlight';
import Profile from './pages/Profile';
import Currency from './pages/Currency';
import Analytics from './pages/Analytics';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import PrivateRoute from './components/PrivateRoute';
import AppLayout from './components/AppLayout';

const App = () => {
  const { user } = useAuth();
  const [flightLogs, setFlightLogs] = useState([]);

  useEffect(() => {
    if (!user) {
      setFlightLogs([]);
      return;
    }
    api
      .get('/flights')
      .then((res) => setFlightLogs(res.data))
      .catch((error) => console.error('Failed to fetch flight logs:', error));
  }, [user]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      <Route
        element={
          <PrivateRoute>
            <AppLayout />
          </PrivateRoute>
        }
      >
        <Route
          path="/dashboard"
          element={<Dashboard flightLogs={flightLogs} setFlightLogs={setFlightLogs} />}
        />
        <Route
          path="/log-flight/:id?"
          element={<LogFlight flightLogs={flightLogs} setFlightLogs={setFlightLogs} />}
        />
        <Route path="/analytics" element={<Analytics flightLogs={flightLogs} />} />
        <Route path="/currency" element={<Currency flightLogs={flightLogs} />} />
        <Route path="/profile" element={<Profile flightLogs={flightLogs} />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
