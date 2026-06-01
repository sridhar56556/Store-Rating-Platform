import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import SortableTable from '../../components/SortableTable';

export const StoresList = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        sortBy,
        sortOrder,
        ...(search && { search }),
      };
      const response = await api.get('/stores', { params });
      setStores(response.data);
    } catch (err) {
      setError('Failed to load stores list.');
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, sortOrder]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStores();
    }, 400);
    return () => clearTimeout(timer);
  }, [search, sortBy, sortOrder, fetchStores]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleSortChange = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const columns = [
    { header: 'Store Name', accessor: 'name', sortable: true },
    { header: 'Email Address', accessor: 'email', sortable: true },
    { header: 'Location / Address', accessor: 'address', sortable: true },
    {
      header: 'Owner',
      accessor: 'owner.name',
      sortable: false,
      cell: (row) => row.owner ? (
        <span className="text-slate-350 font-medium">{row.owner.name}</span>
      ) : (
        <span className="text-slate-550 italic">No Owner Assigned</span>
      ),
    },
    {
      header: 'Overall Rating',
      accessor: 'rating',
      sortable: true,
      cell: (row) => (
        <span className="text-amber-400 font-bold flex items-center space-x-1">
          <span>⭐</span>
          <span>{row.averageRating > 0 ? row.averageRating : 'Unrated'}</span>
        </span>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 to-slate-350 bg-clip-text text-transparent">
            Store Directory
          </h1>
          <p className="text-slate-400 mt-1 text-sm">View and manage registered business locations</p>
        </div>
        <Link
          to="/admin/stores/add"
          className="px-4 py-2.5 font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg hover:shadow-indigo-500/10 transform hover:-translate-y-0.5 transition-all duration-200"
        >
          + Add Store
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="mb-6 max-w-md">
        <label htmlFor="search-stores" className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Search Stores</label>
        <div className="relative">
          <input
            id="search-stores"
            type="text"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by store name or address..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900/40 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition duration-200"
          />
          <div className="absolute left-3.5 top-3 text-slate-500">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {loading && stores.length === 0 ? (
        <div className="py-20 flex justify-center">
          <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      ) : (
        <SortableTable
          columns={columns}
          data={stores}
          remote={true}
          onSortChange={handleSortChange}
          defaultSortBy={sortBy}
          defaultSortOrder={sortOrder}
        />
      )}
    </div>
  );
};

export default StoresList;
