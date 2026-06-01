import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';

export const UserDetail = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get(`/users/${id}`);
        setUser(response.data);
      } catch (err) {
        setError('Failed to fetch user details.');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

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

  if (error || !user) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-sm text-red-400">
          {error || 'User not found.'}
        </div>
        <Link to="/admin/users" className="mt-4 inline-block text-sm text-indigo-400 hover:underline">
          &larr; Back to Users List
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Link to="/admin/users" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">
          &larr; Back to Users List
        </Link>
        <span className={`px-2.5 py-0.5 rounded text-xs font-semibold uppercase ${
          user.role === 'admin' 
            ? 'bg-purple-950/40 text-purple-400 border border-purple-900/30' 
            : user.role === 'store_owner'
            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30'
            : 'bg-indigo-950/40 text-indigo-400 border border-indigo-900/30'
        }`}>
          {user.role?.replace('_', ' ')}
        </span>
      </div>

      <div className="p-8 rounded-2xl glass-card shadow-xl mb-6">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-indigo-950/60 border border-indigo-900/40 flex items-center justify-center text-2xl font-bold text-indigo-400">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{user.name}</h2>
            <p className="text-sm text-slate-400">{user.email}</p>
          </div>
        </div>

        <div className="border-t border-slate-800/60 pt-6 space-y-4">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Physical Address</span>
            <span className="text-sm text-slate-300">{user.address}</span>
          </div>

          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Account Created At</span>
            <span className="text-sm text-slate-300">{new Date(user.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
          </div>
        </div>
      </div>

      {user.role === 'store_owner' && (
        <div className="p-8 rounded-2xl glass-card shadow-xl">
          <h3 className="text-lg font-bold text-white mb-4">Assigned Store Information</h3>
          {user.store ? (
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="block text-sm font-semibold text-slate-200">{user.store.name}</span>
                  <span className="text-xs text-slate-400">{user.store.address}</span>
                </div>
                <div className="text-right">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Average Rating</span>
                  <div className="flex items-center space-x-1.5 mt-0.5 justify-end">
                    <span className="text-lg font-extrabold text-amber-400">⭐ {user.store.averageRating || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">No store has been assigned to this owner yet.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default UserDetail;
