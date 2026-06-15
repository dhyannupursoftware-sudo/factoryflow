import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  CalendarCheck,
  UserCheck,
  AlertTriangle,
  DollarSign,
  QrCode,
  UserPlus,
  TrendingUp,
  History
} from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Title
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title);

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  // Fetch summary statistics
  const { data: statsRes, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: () => api.get('/reports/dashboard-stats').then(res => res.data.data),
    refetchInterval: 30000 // Refetch every 30 seconds for live updates
  });

  // Fetch charts data
  const { data: chartsRes, isLoading: chartsLoading } = useQuery({
    queryKey: ['dashboardCharts'],
    queryFn: () => api.get('/reports/charts').then(res => res.data.data)
  });

  // Fetch recent activity audit logs
  const { data: logsRes, isLoading: logsLoading } = useQuery({
    queryKey: ['recentLogs'],
    queryFn: () => api.get('/settings/logs?limit=5').then(res => res.data.data)
  });

  if (statsLoading || chartsLoading || logsLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Skeleton count={1} className="h-28" />
          <Skeleton count={1} className="h-28" />
          <Skeleton count={1} className="h-28" />
          <Skeleton count={1} className="h-28" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton count={1} className="h-80 lg:col-span-2" />
          <Skeleton count={1} className="h-80" />
        </div>
      </div>
    );
  }

  // Attendance doughnut chart data
  const present = statsRes?.today_present || 0;
  const absent = statsRes?.today_absent || 0;
  const leave = statsRes?.today_leave || 0;
  
  const attendanceChartData = {
    labels: ['Present & Late', 'Absent', 'On Approved Leave'],
    datasets: [
      {
        data: [present, absent, leave],
        backgroundColor: [
          'rgba(59, 130, 246, 0.65)',  // blue
          'rgba(244, 63, 94, 0.65)',   // rose/red
          'rgba(168, 85, 247, 0.65)',  // purple
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(244, 63, 94, 1)',
          'rgba(168, 85, 247, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const attendanceChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: { color: '#9ca3af', font: { family: 'Inter', size: 11 } }
      }
    }
  };

  // Payroll Cost Trend Bar Chart Data
  const trendMonths = chartsRes?.payroll_trend?.map((t: any) => t.month) || [];
  const trendCost = chartsRes?.payroll_trend?.map((t: any) => parseFloat(t.cost)) || [];
  const trendOT = chartsRes?.payroll_trend?.map((t: any) => parseFloat(t.overtime)) || [];

  const payrollChartData = {
    labels: trendMonths,
    datasets: [
      {
        label: 'Basic Salary Cost ($)',
        data: trendCost.map((cost: number, i: number) => cost - (trendOT[i] || 0)),
        backgroundColor: 'rgba(59, 130, 246, 0.55)', // Brand Blue
        borderColor: '#3b82f6',
        borderWidth: 1,
      },
      {
        label: 'Overtime Cost ($)',
        data: trendOT,
        backgroundColor: 'rgba(6, 182, 212, 0.55)', // Brand Cyan
        borderColor: '#06b6d4',
        borderWidth: 1,
      }
    ],
  };

  const payrollChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: { color: '#9ca3af', font: { family: 'Inter', size: 11 } }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#9ca3af' }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#9ca3af' },
        stacked: true
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header with Quick Action Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-display">SaaS Operation Control</h2>
          <p className="text-slate-400 text-xs mt-1">Real-time attendance logs & automated payroll summaries</p>
        </div>
        <div className="flex items-center gap-3.5">
          <Button
            variant="outline"
            onClick={() => navigate('/attendance')}
            className="flex items-center gap-2"
          >
            <QrCode className="w-4.5 h-4.5" />
            Launch Scanner
          </Button>
          <Button
            variant="primary"
            onClick={() => navigate('/employees')}
            glow
            className="flex items-center gap-2"
          >
            <UserPlus className="w-4.5 h-4.5" />
            Add Employee
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card hoverEffect className="flex items-center gap-4.5 border-l-4 border-l-blue-500">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Active Force</p>
            <h3 className="text-2xl font-bold font-display text-white mt-1">
              {statsRes?.total_employees}
            </h3>
          </div>
        </Card>

        <Card hoverEffect className="flex items-center gap-4.5 border-l-4 border-l-emerald-500">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Present Today</p>
            <h3 className="text-2xl font-bold font-display text-white mt-1">
              {statsRes?.today_present}
            </h3>
          </div>
        </Card>

        <Card hoverEffect className="flex items-center gap-4.5 border-l-4 border-l-rose-500">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Absent Today</p>
            <h3 className="text-2xl font-bold font-display text-white mt-1">
              {statsRes?.today_absent}
            </h3>
          </div>
        </Card>

        <Card hoverEffect className="flex items-center gap-4.5 border-l-4 border-l-indigo-500">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Payroll Expense</p>
            <h3 className="text-2xl font-bold font-display text-white mt-1">
              ${statsRes?.payroll_expense?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
        </Card>
      </div>

      {/* Analytics Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payroll Trend bar chart */}
        <Card className="lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
            <div>
              <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-400" />
                Payroll Costs trend
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">Basic wages stacked with overtime bonuses</p>
            </div>
            <Badge color="blue">Last 6 Months</Badge>
          </div>
          <div className="h-72 w-full relative">
            {trendMonths.length > 0 ? (
              <Bar data={payrollChartData} options={payrollChartOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No payroll trend data logged yet.
              </div>
            )}
          </div>
        </Card>

        {/* Daily Attendance Rate doughnut */}
        <Card className="flex flex-col">
          <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
            <div>
              <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-emerald-400" />
                Attendance Status
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">Real-time stats based on shift logs</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-emerald-400 font-display">{statsRes?.attendance_rate}%</span>
              <span className="block text-[9px] uppercase font-bold text-slate-500">Avg Rate</span>
            </div>
          </div>
          <div className="h-56 w-full relative mb-4">
            {present + absent + leave > 0 ? (
              <Doughnut data={attendanceChartData} options={attendanceChartOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No attendance logs found for today.
              </div>
            )}
          </div>
          <div className="text-center text-[10px] text-slate-500 font-semibold border-t border-white/5 pt-3.5">
            Active force capacity: <span className="text-white">{statsRes?.total_employees} employees</span>
          </div>
        </Card>
      </div>

      {/* Security Audit Activity Logs */}
      <Card>
        <div className="flex items-center justify-between mb-5 border-b border-white/5 pb-3">
          <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            Recent Operations Log
          </h3>
          <Link to="/settings" className="text-xs text-blue-400 hover:text-blue-300 font-semibold transition">
            View All Logs
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="text-slate-400 font-semibold uppercase tracking-wider border-b border-white/5 pb-2">
                <th className="py-2.5 px-4">Operator</th>
                <th className="py-2.5 px-4">Action Event</th>
                <th className="py-2.5 px-4">IP Address</th>
                <th className="py-2.5 px-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300 font-medium">
              {logsRes?.length > 0 ? (
                logsRes.slice(0, 5).map((log: any) => (
                  <tr key={log.id} className="hover:bg-white/[0.01]">
                    <td className="py-3 px-4 font-semibold text-white">
                      {log.user?.name || 'System / Guest'}
                    </td>
                    <td className="py-3 px-4 text-slate-300">{log.action}</td>
                    <td className="py-3 px-4 font-mono text-slate-400">{log.ip_address}</td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-slate-500">
                    No activity logs recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
