import React from 'react';
import { Skeleton } from './Skeleton';

interface Column<T> {
  header: string;
  accessor: (item: T) => React.ReactNode;
  className?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  pagination?: {
    currentPage: number;
    lastPage: number;
    total: number;
    onPageChange: (page: number) => void;
  };
}

export function Table<T>({
  columns,
  data,
  loading = false,
  emptyMessage = 'No records found.',
  pagination,
}: TableProps<T>) {
  return (
    <div className="w-full overflow-hidden glass-panel rounded-2xl border border-white/5 shadow-2xl">
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/40 border-b border-white/5 text-slate-400 text-xs font-semibold uppercase tracking-wider font-display">
              {columns.map((col, idx) => (
                <th key={idx} className={`py-4 px-6 ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-slate-350 text-sm">
            {loading ? (
              // Loading State Skeletons
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-900/10 transition duration-150">
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className="py-4 px-6">
                      <Skeleton variant="text" className="h-4 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              // Empty State
              <tr>
                <td colSpan={columns.length} className="text-center py-12 px-6 text-slate-500 font-medium">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              // Data Rows
              data.map((item, rIdx) => (
                <tr key={rIdx} className="hover:bg-white/[0.02] transition duration-150 border-b border-white/5 last:border-0">
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className={`py-4.5 px-6 font-medium text-slate-200 ${col.className || ''}`}>
                      {col.accessor(item)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {!loading && pagination && pagination.lastPage > 1 && (
        <div className="flex items-center justify-between py-4 px-6 border-t border-white/5 bg-slate-900/20 text-xs text-slate-400">
          <div>
            Showing <span className="font-semibold text-white">{(pagination.currentPage - 1) * 15 + 1}</span> to{' '}
            <span className="font-semibold text-white">
              {Math.min(pagination.currentPage * 15, pagination.total)}
            </span>{' '}
            of <span className="font-semibold text-white">{pagination.total}</span> entries
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="py-1.5 px-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium cursor-pointer"
            >
              Previous
            </button>
            <span className="py-1.5 px-3 bg-slate-850 rounded-lg text-white border border-white/5 font-semibold">
              Page {pagination.currentPage} of {pagination.lastPage}
            </span>
            <button
              onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.lastPage}
              className="py-1.5 px-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
