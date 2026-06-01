import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/admin');
        setStats(response.data);
      } catch (err) {
        setError('Failed to fetch administrator statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 to-slate-350 bg-clip-text text-transparent">
          System Overview
        </h1>
        <p className="text-slate-400 mt-1.5 text-sm">Monitor activity, users, stores, and submitted ratings</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="p-6 rounded-2xl glass-card glass-card-hover transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Total Users</span>
            <div className="p-2.5 bg-indigo-950/50 rounded-xl border border-indigo-550/30 text-indigo-400">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
          <span className="text-4xl font-extrabold text-white">{stats.totalUsers}</span>
        </div>

        <div className="p-6 rounded-2xl glass-card glass-card-hover transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Total Stores</span>
            <div className="p-2.5 bg-purple-950/50 rounded-xl border border-purple-550/30 text-purple-400">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
          <span className="text-4xl font-extrabold text-white">{stats.totalStores}</span>
        </div>

        <div className="p-6 rounded-2xl glass-card glass-card-hover transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Total Ratings</span>
            <div className="p-2.5 bg-amber-950/50 rounded-xl border border-amber-550/30 text-amber-400">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.907c.961 0 1.371 1.24.588 1.81l-3.97 2.88a1 1 0 00-.364 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.971-2.88a1 1 0 00-1.175 0l-3.97 2.88c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.364-1.118l-3.97-2.88c-.783-.57-.372-1.81.588-1.81h4.908a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
          </div>
          <span className="text-4xl font-extrabold text-white">{stats.totalRatings}</span>
        </div>
      </div>

      <h2 className="text-xl font-bold mb-6 text-slate-350">Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        <button
          onClick={() => navigate('/admin/users')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900/60 text-left transition duration-200"
        >
          <span className="text-sm font-semibold text-white block mb-1">View Users</span>
          <span className="text-xs text-slate-400">Search, filter, and view user details</span>
        </button>

        <button
          onClick={() => navigate('/admin/users/add')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900/60 text-left transition duration-200"
        >
          <span className="text-sm font-semibold text-white block mb-1">Add New User</span>
          <span className="text-xs text-slate-400">Create administrator, normal user, or store owner</span>
        </button>

        <button
          onClick={() => navigate('/admin/stores')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/50 hover:bg-slate-900/60 text-left transition duration-200"
        >
          <span className="text-sm font-semibold text-white block mb-1">View Stores</span>
          <span className="text-xs text-slate-400">Track stores, locations, and overall star scores</span>
        </button>

        <button
          onClick={() => navigate('/admin/stores/add')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/50 hover:bg-slate-900/60 text-left transition duration-200"
        >
          <span className="text-sm font-semibold text-white block mb-1">Add New Store</span>
          <span className="text-xs text-slate-400">Register new business outlets and assign owners</span>
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;
