import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import UsersList from './pages/admin/UsersList';
import AddUser from './pages/admin/AddUser';
import UserDetail from './pages/admin/UserDetail';
import StoresList from './pages/admin/StoresList';
import AddStore from './pages/admin/AddStore';
import UserStores from './pages/user/UserStores';
import UserChangePassword from './pages/user/ChangePassword';
import StoreOwnerDashboard from './pages/storeowner/StoreOwnerDashboard';
import StoreOwnerChangePassword from './pages/storeowner/ChangePassword';

const RootRedirect = () => {
  const { currentUser, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser?.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  } else if (currentUser?.role === 'store_owner') {
    return <Navigate to="/store-owner/dashboard" replace />;
  } else {
    return <Navigate to="/user/stores" replace />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-950 text-slate-105 flex flex-col">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <UsersList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users/add"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AddUser />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <UserDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/stores"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <StoresList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/stores/add"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AddStore />
                  </ProtectedRoute>
                }
              />

              {/* Normal User Protected Routes */}
              <Route
                path="/user/stores"
                element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <UserStores />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/user/change-password"
                element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <UserChangePassword />
                  </ProtectedRoute>
                }
              />

              {/* Store Owner Protected Routes */}
              <Route
                path="/store-owner/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['store_owner']}>
                    <StoreOwnerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/store-owner/change-password"
                element={
                  <ProtectedRoute allowedRoles={['store_owner']}>
                    <StoreOwnerChangePassword />
                  </ProtectedRoute>
                }
              />

              {/* Fallback Redirection */}
              <Route path="/" element={<RootRedirect />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
