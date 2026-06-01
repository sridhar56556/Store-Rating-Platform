import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import SortableTable from '../../components/SortableTable';
import StarRating from '../../components/StarRating';

export const StoreOwnerDashboard = () => {
  const [data, setData] = useState({ storeName: '', averageRating: 0, ratersList: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/dashboard/store-owner');
        setData(response.data);
      } catch (err) {
        setError('Failed to fetch store dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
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

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-sm text-red-400">
          {error}
        </div>
      </div>
    );
  }

  if (!data.storeName) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="p-8 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800">
          <span className="text-5xl">🏪</span>
          <h2 className="text-2xl font-bold text-white mt-4">No Store Assigned</h2>
          <p className="text-slate-400 mt-2 text-sm max-w-md mx-auto">
            You do not currently have a store assigned to your account. Please contact a system administrator to link your business profile.
          </p>
        </div>
      </div>
    );
  }

  const columns = [
    { header: 'Rater Name', accessor: 'userName', sortable: true },
    { header: 'Rater Email', accessor: 'userEmail', sortable: true },
    {
      header: 'Rating Value',
      accessor: 'rating',
      sortable: true,
      cell: (row) => (
        <span className="flex items-center">
          <StarRating value={row.rating} readonly={true} size="sm" />
          <span className="text-xs text-slate-400 font-bold ml-1.5 bg-slate-950/50 border border-slate-800/80 px-2 py-0.5 rounded">
            {row.rating}
          </span>
        </span>
      ),
    },
    {
      header: 'Submitted Date',
      accessor: 'created_at',
      sortable: true,
      cell: (row) => (
        <span className="text-slate-400 text-xs">
          {new Date(row.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
        </span>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 to-slate-350 bg-clip-text text-transparent">
            {data.storeName}
          </h1>
          <p className="text-slate-400 mt-1.5 text-sm">Store Manager Performance Dashboard</p>
        </div>

        <div className="flex items-center space-x-4 bg-slate-900/40 backdrop-blur-md px-6 py-4 rounded-2xl border border-slate-800 shadow-xl">
          <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Average Rating</span>
          <div className="flex items-center space-x-2">
            <span className="text-3xl font-black text-amber-400">{data.averageRating > 0 ? data.averageRating : 'N/A'}</span>
            <div className="flex flex-col">
              <StarRating value={Math.round(data.averageRating)} readonly={true} size="sm" />
              <span className="text-[10px] text-slate-500 mt-0.5">{data.ratersList.length} reviews submitted</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-300">Customer Ratings</h2>
        <SortableTable
          columns={columns}
          data={data.ratersList}
          remote={false}
          defaultSortBy="userName"
          defaultSortOrder="ASC"
        />
      </div>
    </div>
  );
};

export default StoreOwnerDashboard;
