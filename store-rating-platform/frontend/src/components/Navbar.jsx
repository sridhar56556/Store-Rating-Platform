import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const { currentUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between shadow-lg">
      <div className="flex items-center space-x-3">
        <span className="text-2xl">⭐</span>
        <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          RateMyStore
        </span>
      </div>

      <div className="flex items-center space-x-6">
        {currentUser?.role === 'admin' && (
          <>
            <Link to="/admin/dashboard" className="text-slate-350 hover:text-indigo-400 transition-colors duration-200 text-sm font-medium">Dashboard</Link>
            <Link to="/admin/users" className="text-slate-350 hover:text-indigo-400 transition-colors duration-200 text-sm font-medium">Users</Link>
            <Link to="/admin/stores" className="text-slate-350 hover:text-indigo-400 transition-colors duration-200 text-sm font-medium">Stores</Link>
          </>
        )}

        {currentUser?.role === 'user' && (
          <>
            <Link to="/user/stores" className="text-slate-350 hover:text-indigo-400 transition-colors duration-200 text-sm font-medium">Browse Stores</Link>
            <Link to="/user/change-password" className="text-slate-350 hover:text-indigo-400 transition-colors duration-200 text-sm font-medium">Change Password</Link>
          </>
        )}

        {currentUser?.role === 'store_owner' && (
          <>
            <Link to="/store-owner/dashboard" className="text-slate-350 hover:text-indigo-400 transition-colors duration-200 text-sm font-medium">Store Dashboard</Link>
            <Link to="/store-owner/change-password" className="text-slate-350 hover:text-indigo-400 transition-colors duration-200 text-sm font-medium">Change Password</Link>
          </>
        )}

        <div className="flex items-center space-x-4 pl-4 border-l border-slate-800">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-semibold text-indigo-400 capitalize bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-900/30">
              {currentUser?.role?.replace('_', ' ')}
            </span>
            <span className="text-xs text-slate-400 max-w-[120px] truncate mt-0.5">{currentUser?.email}</span>
          </div>
          <button
            onClick={handleLogout}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 rounded-lg shadow-md hover:shadow-red-500/10 transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
