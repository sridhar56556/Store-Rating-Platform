import React, { useEffect, useState, useCallback } from 'react';
import api from '../../api/axios';
import StarRating from '../../components/StarRating';

export const UserStores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inputSearch, setInputSearch] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [editingStoreId, setEditingStoreId] = useState(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Toast helper
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const fetchStores = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const params = {
        search: search.trim(),
        sortBy,
        sortOrder,
      };
      const response = await api.get('/stores', { params });
      setStores(response.data);
    } catch (err) {
      setError('Failed to fetch stores.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [search, sortBy, sortOrder]);

  // Debounce search input by 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(inputSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputSearch]);

  // Fetch stores when search or sorting options change
  useEffect(() => {
    fetchStores();
  }, [search, sortBy, sortOrder, fetchStores]);

  const handleRatingSubmit = async (storeId) => {
    if (selectedRating === 0) return;
    setSubmitLoading(true);
    setError('');

    try {
      const response = await api.post('/ratings', { store_id: storeId, rating: selectedRating });
      const newRatingVal = response.data;
      const ratingId = newRatingVal.id || Date.now();

      // Update state directly so the card updates immediately
      setStores((prevStores) =>
        prevStores.map((store) => {
          if (store.id === storeId) {
            return {
              ...store,
              userRating: { id: ratingId, rating: selectedRating },
            };
          }
          return store;
        })
      );

      showToast('Rating submitted successfully!');
      setEditingStoreId(null);
      setSelectedRating(0);

      // Silent re-fetch to sync overall average rating and actual db records
      await fetchStores(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating.');
      showToast(err.response?.data?.message || 'Failed to submit rating.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleRatingUpdate = async (ratingId, storeId) => {
    if (selectedRating === 0) return;
    setSubmitLoading(true);
    setError('');

    try {
      await api.patch(`/ratings/${ratingId}`, { rating: selectedRating });

      // Update state directly so the card updates immediately
      setStores((prevStores) =>
        prevStores.map((store) => {
          if (store.id === storeId) {
            return {
              ...store,
              userRating: { id: ratingId, rating: selectedRating },
            };
          }
          return store;
        })
      );

      showToast('Rating updated successfully!');
      setEditingStoreId(null);
      setSelectedRating(0);

      // Silent re-fetch to sync overall average rating and actual db records
      await fetchStores(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update rating.');
      showToast(err.response?.data?.message || 'Failed to update rating.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const startEditing = (store) => {
    setEditingStoreId(store.id);
    setSelectedRating(store.userRating ? store.userRating.rating : 0);
  };

  const cancelEditing = () => {
    setEditingStoreId(null);
    setSelectedRating(0);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 relative">
      {/* Dynamic Keyframes for CSS Transitions */}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateY(-1rem);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slideIn 0.3s ease-out forwards;
        }
      `}</style>

      {/* Toast Notification Container */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border animate-slide-in ${
              toast.type === 'error'
                ? 'bg-red-950/90 border-red-500/30 text-red-200'
                : 'bg-slate-900/95 border-purple-500/30 text-white'
            }`}
          >
            {toast.type === 'error' ? (
              <span className="text-red-400">✕</span>
            ) : (
              <span className="text-emerald-400">✓</span>
            )}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 border-b border-slate-800/60 pb-6">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">
            Registered Stores
          </h1>
          <p className="text-slate-400 mt-2 text-base">
            Discover stores, view community ratings, and share your experience
          </p>
        </div>
        <div className="text-sm text-slate-400 font-medium bg-[#1a1f2e] border border-purple-500/10 px-4 py-2 rounded-xl">
          Showing <span className="text-white font-semibold">{stores.length}</span> {stores.length === 1 ? 'store' : 'stores'}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-8">
        <label htmlFor="search-stores" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          SEARCH STORES
        </label>
        <div className="relative w-full">
          <input
            id="search-stores"
            type="text"
            value={inputSearch}
            onChange={(e) => setInputSearch(e.target.value)}
            placeholder="Search stores by name or address..."
            className="w-full pl-12 pr-12 py-3.5 bg-[#1a1f2e] border border-slate-800 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition duration-200 shadow-inner"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-505">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          {inputSearch && (
            <button
              onClick={() => setInputSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition duration-150"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Sorting Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4 mb-6 bg-[#1a1f2e]/60 border border-purple-500/10 p-4 rounded-2xl">
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-550 font-semibold uppercase tracking-wider">Sort by</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-200 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition duration-200"
            >
              <option value="name">Name</option>
              <option value="rating">Rating</option>
            </select>
          </div>

          <button
            onClick={() => setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'))}
            className="flex items-center gap-2 bg-slate-900 border border-slate-800 text-slate-200 text-sm rounded-xl px-4 py-2 hover:bg-slate-850 focus:outline-none focus:border-purple-500 transition duration-200"
          >
            {sortOrder === 'ASC' ? (
              <>
                <span>Ascending</span>
                <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                </svg>
              </>
            ) : (
              <>
                <span>Descending</span>
                <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        /* Loading Skeleton State */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[#1a1f2e] border border-slate-800 rounded-2xl p-6 h-[280px] flex flex-col justify-between animate-pulse"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="h-6 bg-slate-800 rounded w-2/3"></div>
                  <div className="h-6 bg-slate-800 rounded w-16"></div>
                </div>
                <div className="space-y-3 mb-6">
                  <div className="h-4 bg-slate-800 rounded w-1/2"></div>
                  <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                </div>
              </div>
              <div className="border-t border-slate-800 pt-4 flex justify-between items-center">
                <div className="space-y-2 w-1/3">
                  <div className="h-3 bg-slate-800 rounded w-full"></div>
                  <div className="h-4 bg-slate-800 rounded w-2/3"></div>
                </div>
                <div className="h-9 bg-slate-800 rounded w-1/3"></div>
              </div>
            </div>
          ))}
        </div>
      ) : stores.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center text-center py-20 bg-[#1a1f2e] border border-purple-500/10 rounded-2xl p-8 max-w-xl mx-auto my-10 shadow-lg">
          <div className="p-4 bg-slate-900/60 rounded-full text-slate-500 mb-4 border border-slate-800">
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No stores found</h3>
          <p className="text-slate-400 text-sm mb-6 max-w-sm">
            Try searching with a different name or address
          </p>
          <button
            onClick={() => {
              setInputSearch('');
              setSearch('');
            }}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-2 px-6 rounded-xl text-sm transition-all duration-200 shadow-lg shadow-purple-500/20"
          >
            Clear Search
          </button>
        </div>
      ) : (
        /* Store Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => {
            const isEditing = editingStoreId === store.id;
            const hasRated = !!store.userRating;

            return (
              <div
                key={store.id}
                className="group relative bg-gradient-to-r from-purple-500/40 to-blue-500/40 hover:from-purple-500 hover:to-blue-500 p-[1px] rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(168,85,247,0.25)]"
              >
                {/* Inner Card Container */}
                <div className="bg-[#1a1f2e] w-full h-full rounded-[15px] p-6 flex flex-col justify-between relative overflow-hidden">
                  
                  {/* Top Right Corner Overall Rating Badge */}
                  <div className="absolute top-6 right-6 z-10">
                    {store.averageRating > 0 ? (
                      <div className="flex items-center gap-1 bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 text-sm font-bold px-2.5 py-1 rounded-lg">
                        <span>⭐</span>
                        <span>{store.averageRating}</span>
                      </div>
                    ) : (
                      <div className="bg-slate-800/50 border border-slate-700/50 text-slate-400 text-xs px-2.5 py-1 rounded-lg font-medium">
                        No ratings yet
                      </div>
                    )}
                  </div>

                  {/* Card Header and Content */}
                  <div className="pr-20 mb-6">
                    <h2
                      className="text-[18px] font-bold text-white leading-snug tracking-tight mb-2 truncate"
                      title={store.name}
                    >
                      {store.name}
                    </h2>

                    <p className="text-slate-400 text-xs flex items-center gap-1.5 mb-2">
                      <svg className="w-4 h-4 text-slate-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span className="truncate" title={store.email}>
                        {store.email}
                      </span>
                    </p>

                    <p className="text-slate-400 text-xs flex items-start gap-1.5">
                      <svg className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="line-clamp-2" title={store.address}>
                        {store.address}
                      </span>
                    </p>
                  </div>

                  {/* Card Footer Divider and Controls */}
                  <div className="border-t border-slate-800 pt-4 mt-auto">
                    {isEditing ? (
                      /* Inline Star Selector Mode */
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                            {hasRated ? 'Edit Your Rating' : 'Rate this store'}
                          </span>
                          <StarRating value={selectedRating} onChange={setSelectedRating} size="sm" />
                        </div>
                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          <button
                            onClick={() => cancelEditing()}
                            disabled={submitLoading}
                            className="px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 border border-slate-700 hover:border-slate-500 rounded-xl transition duration-150"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() =>
                              hasRated ? handleRatingUpdate(store.userRating.id, store.id) : handleRatingSubmit(store.id)
                            }
                            disabled={selectedRating === 0 || submitLoading}
                            className="px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-40 rounded-xl transition duration-150 shadow-md shadow-purple-500/10"
                          >
                            {submitLoading ? 'Saving...' : 'Confirm'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Standard Info / Rate Display */
                      <div className="flex items-center justify-between gap-2">
                        {/* Left: Star rating display */}
                        <div className="flex flex-col gap-1">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            YOUR RATING
                          </span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <svg
                                key={star}
                                className={`w-4 h-4 ${
                                  hasRated && star <= store.userRating.rating
                                    ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_0_2px_rgba(250,204,21,0.4)]'
                                    : 'text-slate-600 fill-transparent'
                                }`}
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.5}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M11.48 3.499c.195-.382.721-.382.916 0l1.82 3.69 4.07.592c.422.06.59.582.285.88l-2.946 2.871.696 4.053c.073.424-.37.747-.748.547L12 14.145l-3.64 1.914c-.378.2-.822-.123-.749-.547l.696-4.053-2.946-2.87c-.305-.297-.137-.82.285-.88l4.07-.591 1.82-3.69z"
                                />
                              </svg>
                            ))}
                          </div>
                          <span className="text-xs text-slate-400 font-medium">
                            {hasRated ? `${store.userRating.rating} out of 5` : 'Not rated yet'}
                          </span>
                        </div>

                        {/* Right: Rate / Edit button */}
                        {hasRated ? (
                          <button
                            onClick={() => startEditing(store)}
                            className="border border-purple-500 text-purple-400 hover:bg-purple-500/10 font-semibold py-2 px-4 rounded-xl text-sm transition-all duration-200"
                          >
                            Edit Rating
                          </button>
                        ) : (
                          <button
                            onClick={() => startEditing(store)}
                            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-2 px-4 rounded-xl text-sm transition-all duration-200 shadow-md shadow-purple-500/10"
                          >
                            Rate Store
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserStores;
