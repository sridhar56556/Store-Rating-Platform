import React, { useState, useMemo } from 'react';

export const SortableTable = ({ columns, data = [], onSortChange, defaultSortBy = '', defaultSortOrder = 'DESC', remote = false }) => {
  const [localSortBy, setLocalSortBy] = useState(defaultSortBy);
  const [localSortOrder, setLocalSortOrder] = useState(defaultSortOrder);

  const handleHeaderClick = (column) => {
    if (!column.sortable) return;

    let newOrder = 'ASC';
    if (localSortBy === column.accessor) {
      newOrder = localSortOrder === 'ASC' ? 'DESC' : 'ASC';
    }

    setLocalSortBy(column.accessor);
    setLocalSortOrder(newOrder);

    if (remote && onSortChange) {
      onSortChange(column.accessor, newOrder);
    }
  };

  const sortedData = useMemo(() => {
    if (remote) return data;
    if (!localSortBy) return data;

    const sorted = [...data];
    sorted.sort((a, b) => {
      let valA = a[localSortBy];
      let valB = b[localSortBy];

      // Handle nested property accessors like "user.name"
      if (localSortBy.includes('.')) {
        const parts = localSortBy.split('.');
        valA = parts.reduce((acc, part) => acc?.[part], a);
        valB = parts.reduce((acc, part) => acc?.[part], b);
      }

      if (valA === undefined || valA === null) valA = '';
      if (valB === undefined || valB === null) valB = '';

      if (typeof valA === 'string') {
        return localSortOrder === 'ASC'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      } else {
        return localSortOrder === 'ASC'
          ? valA - valB
          : valB - valA;
      }
    });

    return sorted;
  }, [data, localSortBy, localSortOrder, remote]);

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-800 bg-slate-900/60">
            {columns.map((col) => (
              <th
                key={col.accessor}
                onClick={() => handleHeaderClick(col)}
                className={`px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400 select-none ${
                  col.sortable ? 'cursor-pointer hover:text-indigo-400 transition-colors' : ''
                }`}
              >
                <div className="flex items-center space-x-1.5">
                  <span>{col.header}</span>
                  {col.sortable && localSortBy === col.accessor && (
                    <span>
                      {localSortOrder === 'ASC' ? (
                        <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                        </svg>
                      ) : (
                        <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      )}
                    </span>
                  )}
                  {col.sortable && localSortBy !== col.accessor && (
                    <span className="opacity-0 hover:opacity-100 transition-opacity">
                      <svg className="w-3.5 h-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 13l-7 7-7-7m14-6l-7-7-7 7" />
                      </svg>
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {sortedData.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-10 text-center text-sm text-slate-500">
                No data available
              </td>
            </tr>
          ) : (
            sortedData.map((row, rowIndex) => (
              <tr key={row.id || rowIndex} className="hover:bg-slate-800/30 transition-colors duration-150">
                {columns.map((col) => (
                  <td key={col.accessor} className="px-6 py-4.5 text-sm text-slate-350">
                    {col.cell ? col.cell(row) : (
                      col.accessor.includes('.') ? (
                        col.accessor.split('.').reduce((acc, part) => acc?.[part], row)
                      ) : (
                        row[col.accessor]
                      )
                    )}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SortableTable;
