import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Table } from '../components/ui/Table';
import { Calendar } from 'lucide-react';

export const MyAttendance: React.FC = () => {
  const [month, setMonth] = useState(new Date().toISOString().substring(0, 7)); // e.g. "2026-06"

  // Fetch my attendance
  const { data: records, isLoading } = useQuery({
    queryKey: ['myAttendance', month],
    queryFn: () =>
      api.get('/attendance/my-attendance', { params: { month } }).then((res) => res.data.data),
  });

  const columns = [
    {
      header: 'Date',
      accessor: (r: any) => <span className="font-semibold text-slate-200">{r.date}</span>,
    },
    {
      header: 'Check In',
      accessor: (r: any) => (
        <span className="font-mono text-xs font-medium text-slate-300">
          {r.check_in ? r.check_in.substring(0, 5) : '--:--'}
        </span>
      ),
    },
    {
      header: 'Check Out',
      accessor: (r: any) => (
        <span className="font-mono text-xs font-medium text-slate-300">
          {r.check_out ? r.check_out.substring(0, 5) : '--:--'}
        </span>
      ),
    },
    {
      header: 'Late Minutes',
      accessor: (r: any) => (
        <span className={r.late_minutes > 0 ? 'text-amber-400 font-semibold font-mono' : 'text-slate-500 font-mono'}>
          {r.late_minutes > 0 ? `+${r.late_minutes} min` : '-'}
        </span>
      ),
    },
    {
      header: 'Overtime Hours',
      accessor: (r: any) => (
        <span className={r.overtime_hours > 0 ? 'text-emerald-450 font-bold font-mono' : 'text-slate-500 font-mono'}>
          {r.overtime_hours > 0 ? `+${r.overtime_hours} hrs` : '-'}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: (r: any) => {
        const colors = {
          Present: 'green' as const,
          Late: 'yellow' as const,
          Absent: 'red' as const,
          Leave: 'purple' as const,
        };
        return <Badge color={colors[r.status as keyof typeof colors]}>{r.status}</Badge>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header with Date Query Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">My Attendance History</h2>
          <p className="text-slate-400 text-xs mt-1">Review check-in passes and daily shift status</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4.5 h-4.5 text-slate-400" />
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="glass-input rounded-xl text-sm py-2 px-3.5 cursor-pointer text-slate-350"
          />
        </div>
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
        <Card className="p-4 bg-slate-900/30">
          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Present count</span>
          <span className="text-lg font-bold text-white mt-1 block">
            {records?.filter((r: any) => r.status === 'Present').length || 0} days
          </span>
        </Card>
        <Card className="p-4 bg-slate-900/30">
          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Late entries</span>
          <span className="text-lg font-bold text-amber-400 mt-1 block">
            {records?.filter((r: any) => r.status === 'Late').length || 0} times
          </span>
        </Card>
        <Card className="p-4 bg-slate-900/30">
          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Absent days</span>
          <span className="text-lg font-bold text-rose-455 mt-1 block">
            {records?.filter((r: any) => r.status === 'Absent').length || 0} days
          </span>
        </Card>
        <Card className="p-4 bg-slate-900/30">
          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Total overtime</span>
          <span className="text-lg font-bold text-emerald-450 mt-1 block">
            {records?.reduce((sum: number, r: any) => sum + parseFloat(r.overtime_hours || 0), 0).toFixed(1)} hrs
          </span>
        </Card>
      </div>

      {/* Logs Table */}
      <Table
        columns={columns}
        data={records || []}
        loading={isLoading}
        emptyMessage="No attendance records found for this month."
      />
    </div>
  );
};
