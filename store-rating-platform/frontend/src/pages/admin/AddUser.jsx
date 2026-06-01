import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export const AddUser = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'user',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (!formData.name) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 1) {
      newErrors.name = 'Name cannot be empty';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Name cannot exceed 100 characters';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.address) {
      newErrors.address = 'Address is required';
    } else if (formData.address.length > 400) {
      newErrors.address = 'Address cannot exceed 400 characters';
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])/;
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8 || formData.password.length > 16) {
      newErrors.password = 'Password must be between 8 and 16 characters';
    } else if (!passwordRegex.test(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter and one special character (!@#$%^&*)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess(false);

    if (!validate()) return;

    setLoading(true);
    try {
      await api.post('/users', formData);
      setSuccess(true);
      setFormData({
        name: '',
        email: '',
        password: '',
        address: '',
        role: 'user',
      });
    } catch (err) {
      setServerError(
        err.response?.data?.message || 
        'Failed to create user. Ensure email is unique.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Link to="/admin/users" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">
          &larr; Back to Users List
        </Link>
      </div>

      <div className="p-8 rounded-2xl glass-card shadow-xl">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white">Create New User</h2>
          <p className="text-slate-400 text-sm mt-1">Register an admin, normal user, or store owner</p>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-emerald-950/40 border border-emerald-900/50 rounded-xl text-sm text-emerald-400 flex items-start space-x-2">
            <svg className="w-5 h-5 flex-shrink-0 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>User successfully created!</span>
          </div>
        )}

        {serverError && (
          <div className="mb-6 p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-sm text-red-400 flex items-start space-x-2">
            <svg className="w-5 h-5 flex-shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="user-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Full Name</label>
            <input
              id="user-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter user's full name"
              className={`w-full px-4 py-3 bg-slate-900/60 border ${
                errors.name ? 'border-red-500 focus:ring-red-500' : 'border-slate-800 focus:border-indigo-500'
              } rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition duration-200`}
            />
            {errors.name && <p className="text-red-400 text-xs mt-1.5">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="user-email" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email Address</label>
            <input
              id="user-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. user@platform.com"
              className={`w-full px-4 py-3 bg-slate-900/60 border ${
                errors.email ? 'border-red-500 focus:ring-red-500' : 'border-slate-800 focus:border-indigo-500'
              } rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition duration-200`}
            />
            {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="user-password" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Temporary Password</label>
            <input
              id="user-password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="8-16 chars, 1 uppercase, 1 special char"
              className={`w-full px-4 py-3 bg-slate-900/60 border ${
                errors.password ? 'border-red-500 focus:ring-red-500' : 'border-slate-800 focus:border-indigo-500'
              } rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition duration-200`}
            />
            {errors.password && <p className="text-red-400 text-xs mt-1.5">{errors.password}</p>}
          </div>

          <div>
            <label htmlFor="user-address" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Physical Address</label>
            <textarea
              id="user-address"
              name="address"
              rows={2}
              value={formData.address}
              onChange={handleChange}
              placeholder="Max 400 characters"
              className={`w-full px-4 py-3 bg-slate-900/60 border ${
                errors.address ? 'border-red-500 focus:ring-red-500' : 'border-slate-800 focus:border-indigo-500'
              } rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition duration-200 resize-none`}
            />
            {errors.address && <p className="text-red-400 text-xs mt-1.5">{errors.address}</p>}
          </div>

          <div>
            <label htmlFor="user-role" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">User Role</label>
            <select
              id="user-role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
            >
              <option value="user">Normal User (user)</option>
              <option value="store_owner">Store Owner (store_owner)</option>
              <option value="admin">Administrator (admin)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-lg hover:shadow-indigo-500/10 transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              'Create Account'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddUser;
