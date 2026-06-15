import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';
import { Search, Monitor } from 'lucide-react';

export const Settings: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  // Fetch security activity logs
  const { data: logsData, isLoading } = useQuery({
    queryKey: ['settingsLogs', page, search],
    queryFn: () =>
      api
        .get('/settings/logs', {
          params: { page, search }
        })
        .then(res => res.data)
  });

  const columns = [
    {
      header: 'Operator',
      accessor: (log: any) => (
        <div>
          <span className="block font-bold text-white leading-tight">
            {log.user?.name || 'System Auto'}
          </span>
          <span className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mt-0.5">
            {log.user?.role || 'Guest'}
          </span>
        </div>
      )
    },
    {
      header: 'Action / Audit Event',
      accessor: (log: any) => <span className="text-slate-250 font-medium text-xs">{log.action}</span>
    },
    {
      header: 'IP Address',
      accessor: (log: any) => <span className="font-mono text-xs text-slate-400 font-semibold">{log.ip_address || '127.0.0.1'}</span>
    },
    {
      header: 'Device User-Agent',
      accessor: (log: any) => (
        <span className="text-slate-450 text-xs truncate max-w-xs flex items-center gap-1.5" title={log.device}>
          <Monitor className="w-3.5 h-3.5 text-slate-655 shrink-0" />
          {log.device ? log.device.split(') ')[0].substring(0, 45) + '...' : 'System'}
        </span>
      )
    },
    {
      header: 'Timestamp',
      accessor: (log: any) => <span className="text-slate-400 text-xs">{new Date(log.created_at).toLocaleString()}</span>
    }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold font-display text-white">Security Audit logs</h2>
        <p className="text-slate-400 text-xs mt-1">Review operational log sessions and account activity</p>
      </div>

      {/* Filter panel */}
      <Card className="p-4 flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 w-5 h-5 top-2.5" />
          <input
            type="text"
            placeholder="Search action event, username or role..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full glass-input rounded-xl text-sm py-2.5 pl-11 pr-4"
          />
        </div>
      </Card>

      {/* Table log list */}
      <Table
        columns={columns}
        data={logsData?.data || []}
        loading={isLoading}
        emptyMessage="No operations logs recorded."
        pagination={
          logsData?.meta
            ? {
                currentPage: logsData.meta.current_page,
                lastPage: logsData.meta.last_page,
                total: logsData.meta.total,
                onPageChange: (newPage) => setPage(newPage),
              }
            : undefined
        }
      />
    </div>
  );
};
