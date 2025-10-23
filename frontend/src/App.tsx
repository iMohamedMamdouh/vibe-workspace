import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Sessions from './pages/Sessions';
import CoffeeCorner from './pages/CoffeeCorner';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminRoute><Dashboard /></AdminRoute>} />
              <Route path="students" element={<Students />} />
              <Route path="sessions" element={<Sessions />} />
              <Route path="coffee-corner" element={<CoffeeCorner />} />
              <Route path="expenses" element={<AdminRoute><Expenses /></AdminRoute>} />
              <Route path="reports" element={<AdminRoute><Reports /></AdminRoute>} />
              <Route path="settings" element={<AdminRoute><Settings /></AdminRoute>} />
            </Route>
            <Route path="*" element={<Navigate to="/students" replace />} />
          </Routes>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#fefdfb',
                color: '#8B5E3C',
                border: '1px solid #D2B48C',
                borderRadius: '12px',
              },
              success: {
                iconTheme: {
                  primary: '#4CAF50',
                  secondary: '#fefdfb',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fefdfb',
                },
              },
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
