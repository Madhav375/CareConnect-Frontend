import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import DoctorDetail from './pages/DoctorDetail';
import Doctors from './pages/Doctors';
import Home from './pages/Home';
import { Login, Register } from './pages/Auth';
import './styles.css';

function DoctorBrowseGuard({ children }) {
  const { user } = useAuth();

  return user && user.role !== 'patient' ? (
    <Navigate to="/dashboard" replace />
  ) : (
    children
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/doctors"
              element={
                <DoctorBrowseGuard>
                  <Doctors />
                </DoctorBrowseGuard>
              }
            />
            <Route
              path="/doctors/:id"
              element={
                <DoctorBrowseGuard>
                  <DoctorDetail />
                </DoctorBrowseGuard>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Home />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
