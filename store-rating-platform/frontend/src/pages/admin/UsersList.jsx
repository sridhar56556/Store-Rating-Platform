import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import SortableTable from '../../components/SortableTable';

export const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: '',
  });
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        sortBy,
        sortOrder,
        ...(filters.name && { name: filters.name }),
        ...(filters.email && { email: filters.email }),
        ...(filters.address && { address: filters.address }),
        ...(filters.role && { role: filters.role }),
      };

      const response = await api.get('/users', { params });
      setUsers(response.data);
    } catch (err) {
      setError('Failed to load users list.');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 400);

    return () => clearTimeout(timer);
  }, [filters, sortBy, sortOrder, fetchUsers]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSortChange = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const columns = [
    { header: 'Name', accessor: 'name', sortable: true },
    { header: 'Email', accessor: 'email', sortable: true },
    { header: 'Address', accessor: 'address', sortable: true },
    {
      header: 'Role',
      accessor: 'role',
      sortable: true,
      cell: (row) => (
        <span className={`px-2.5 py-0.5 rounded text-xs font-semibold uppercase ${
          row.role === 'admin' 
            ? 'bg-purple-950/40 text-purple-400 border border-purple-900/30' 
            : 'bg-indigo-950/40 text-indigo-400 border border-indigo-900/30'
        }`}>
          {row.role}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: 'actions',
      sortable: false,
      cell: (row) => (
        <Link
          to={`/admin/users/${row.id}`}
          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-950/40 border border-indigo-900/30 px-3 py-1.5 rounded-lg"
        >
          View Details
        </Link>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 to-slate-350 bg-clip-text text-transparent">
            User Accounts
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Manage administrators and normal users</p>
        </div>
        <Link
          to="/admin/users/add"
          className="px-4 py-2.5 font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg hover:shadow-indigo-500/10 transform hover:-translate-y-0.5 transition-all duration-200"
        >
          + Add User
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-5 rounded-2xl border border-slate-800 bg-slate-900/20">
        <div>
          <label htmlFor="filter-name" className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Filter by Name</label>
          <input
            id="filter-name"
            type="text"
            name="name"
            value={filters.name}
            onChange={handleFilterChange}
            placeholder="Search name..."
            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition duration-200"
          />
        </div>

        <div>
          <label htmlFor="filter-email" className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Filter by Email</label>
          <input
            id="filter-email"
            type="text"
            name="email"
            value={filters.email}
            onChange={handleFilterChange}
            placeholder="Search email..."
            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition duration-200"
          />
        </div>

        <div>
          <label htmlFor="filter-address" className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Filter by Address</label>
          <input
            id="filter-address"
            type="text"
            name="address"
            value={filters.address}
            onChange={handleFilterChange}
            placeholder="Search address..."
            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition duration-200"
          />
        </div>

        <div>
          <label htmlFor="filter-role" className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Filter by Role</label>
          <select
            id="filter-role"
            name="role"
            value={filters.role}
            onChange={handleFilterChange}
            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition duration-200"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
        </div>
      </div>

      {loading && users.length === 0 ? (
        <div className="py-20 flex justify-center">
          <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      ) : (
        <SortableTable
          columns={columns}
          data={users}
          remote={true}
          onSortChange={handleSortChange}
          defaultSortBy={sortBy}
          defaultSortOrder={sortOrder}
        />
      )}
    </div>
  );
};

export default UsersList;
