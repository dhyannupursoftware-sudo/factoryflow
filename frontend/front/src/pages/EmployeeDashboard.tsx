import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { Badge } from '../components/ui/Badge';
import { QRCodeSVG } from 'qrcode.react';
import {
  Briefcase,
  Clock
} from 'lucide-react';


export const EmployeeDashboard: React.FC = () => {
  const { user } = useAuth();

  // Fetch my attendance for current month
  const { data: attendanceRes, isLoading: loadingAttendance } = useQuery({
    queryKey: ['myDashboardAttendance'],
    queryFn: () => api.get('/attendance/my-attendance').then(res => res.data.data)
  });

  // Fetch my leaves history
  const { data: leavesRes, isLoading: loadingLeaves } = useQuery({
    queryKey: ['myDashboardLeaves'],
    queryFn: () => api.get('/leaves/my-leaves').then(res => res.data.data)
  });

  // Fetch my payroll slips
  const { data: payrollRes, isLoading: loadingPayroll } = useQuery({
    queryKey: ['myDashboardPayroll'],
    queryFn: () => api.get('/payrolls/my-payroll').then(res => res.data.data)
  });

  if (loadingAttendance || loadingLeaves || loadingPayroll) {
    return <Skeleton count={4} className="h-28" />;
  }

  // Today's Checkin record calculation
  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = attendanceRes?.find((r: any) => r.date === todayStr);

  // Stats Counters
  const presentDays = attendanceRes?.filter((r: any) => r.status === 'Present' || r.status === 'Late').length || 0;
  const lateDays = attendanceRes?.filter((r: any) => r.status === 'Late').length || 0;
  const pendingLeaves = leavesRes?.filter((r: any) => r.status === 'Pending').length || 0;
  const lastSalary = payrollRes?.[0]?.final_salary || 0;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h2 className="text-2xl font-bold font-display text-white">Hello, {user?.name}!</h2>
        <p className="text-slate-400 text-xs mt-1">Here is your operational status dashboard for this month</p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Summary metrics & Current check-in status */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Today's terminal log card */}
          <Card className="border-l-4 border-l-blue-500 bg-slate-900/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-xl pointer-events-none rounded-full" />
            
            <h3 className="text-sm font-bold font-display text-white mb-4 flex items-center gap-2">
              <Clock className="w-4.5 h-4.5 text-blue-400" />
              Check-In status today
            </h3>

            {todayRecord ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Checked In:</span>
                    <span className="text-sm font-bold font-mono text-white">{todayRecord.check_in?.substring(0, 5) || '--:--'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Checked Out:</span>
                    <span className="text-sm font-bold font-mono text-white">{todayRecord.check_out?.substring(0, 5) || '--:--'}</span>
                  </div>
                </div>
                <div>
                  <Badge color={todayRecord.status === 'Present' ? 'green' : todayRecord.status === 'Late' ? 'yellow' : 'purple'}>
                    Logged Status: {todayRecord.status}
                  </Badge>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-sm text-slate-350 leading-relaxed mb-4">
                  You have not registered a check-in scanner pass yet today.
                </p>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
                  Pending Check-In scan
                </div>
              </div>
            )}
          </Card>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Card hoverEffect className="p-4.5 text-left bg-slate-900/20">
              <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Worked days</span>
              <span className="text-2xl font-bold text-white block mt-1">{presentDays} days</span>
              {lateDays > 0 && (
                <span className="text-[10px] text-amber-450 block mt-1.5">Includes {lateDays} late entries</span>
              )}
            </Card>

            <Card hoverEffect className="p-4.5 text-left bg-slate-900/20">
              <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Pending leaves</span>
              <span className="text-2xl font-bold text-white block mt-1">{pendingLeaves} requests</span>
            </Card>

            <Card hoverEffect className="p-4.5 text-left bg-slate-900/20">
              <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Last Paycheck</span>
              <span className="text-2xl font-bold text-blue-400 block mt-1">${lastSalary.toLocaleString()}</span>
            </Card>
          </div>

          {/* Operational Details */}
          <Card>
            <h3 className="text-sm font-bold font-display text-white mb-4 flex items-center gap-2">
              <Briefcase className="w-4.5 h-4.5 text-cyan-400" />
              Contract profile details
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="block text-slate-500">Employee Code</span>
                <span className="block font-bold text-white font-mono mt-0.5">{user?.employee?.employee_code}</span>
              </div>
              <div>
                <span className="block text-slate-500">Assigned Department</span>
                <span className="block font-semibold text-slate-200 mt-0.5">{user?.employee?.department}</span>
              </div>
              <div>
                <span className="block text-slate-500">Designation Role</span>
                <span className="block font-semibold text-slate-200 mt-0.5">{user?.employee?.designation}</span>
              </div>
              <div>
                <span className="block text-slate-500">Basic Monthly Wage</span>
                <span className="block font-semibold text-slate-200 mt-0.5">${user?.employee?.salary?.toLocaleString()}</span>
              </div>
            </div>
          </Card>

        </div>

        {/* Right Side: Big Simulated QR Card for scanners */}
        <Card className="flex flex-col items-center justify-center text-center p-6 bg-slate-900/40 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 bg-cyan-500/5 blur-2xl pointer-events-none rounded-full" />
          
          <h3 className="text-sm font-bold font-display text-white mb-6 flex items-center gap-2">
            My Digital Gate Badge
          </h3>

          <div className="p-5 bg-white rounded-2xl shadow-2xl flex items-center justify-center border border-white">
            {user?.employee?.employee_code ? (
              <QRCodeSVG
                value={user.employee.employee_code}
                size={160}
                level="H"
                includeMargin
              />
            ) : (
              <div className="h-40 w-40 flex items-center justify-center text-slate-400">Loading code...</div>
            )}
          </div>

          <span className="block text-slate-400 text-xs mt-6">Scan code at the terminal scanner to verify gate attendance passes.</span>
          
          <div className="mt-4.5 py-1 px-4 bg-slate-950 border border-white/5 text-cyan-400 font-mono rounded-lg text-sm font-semibold select-all shadow-inner">
            {user?.employee?.employee_code || 'N/A'}
          </div>
        </Card>

      </div>
    </div>
  );
};
