import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser?.role)) {
    // Redirect to their respective dashboard/landing page based on role
    if (currentUser?.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (currentUser?.role === 'store_owner') {
      return <Navigate to="/store-owner/dashboard" replace />;
    } else {
      return <Navigate to="/user/stores" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
