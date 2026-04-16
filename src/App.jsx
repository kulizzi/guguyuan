import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Home from './pages/Home';
import Schedule from './pages/Schedule';
import Players from './pages/Players';
import PlayerDetail from './pages/PlayerDetail';
import Register from './pages/Register';
import SignIn from './pages/SignIn';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import Rules from './pages/Rules';

function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, isAdmin } = useApp();
  
  if (!user) {
    return <Navigate to="/signin" replace />;
  }
  
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }
  
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/rules" element={<Rules />} />
      <Route path="/schedule" element={<Schedule />} />
      <Route path="/players" element={<Players />} />
      <Route path="/player/:id" element={<PlayerDetail />} />
      <Route path="/register" element={<Register />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute requireAdmin>
            <AdminDashboard />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
