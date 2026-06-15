import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Html5QrcodeScanner } from 'html5-qrcode';
import {
  Search,
  Scan,
  Building2,
  Clock,
  Camera,
  Play
} from 'lucide-react';


export const Attendance: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');

  // Scanner modal
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [scanTab, setScanTab] = useState<'camera' | 'simulation'>('simulation');
  const [simulationCode, setSimulationCode] = useState('');

  // Fetch todays stats
  const { data: stats } = useQuery({
    queryKey: ['attendanceStats'],
    queryFn: () => api.get('/attendance/today-stats').then(res => res.data.data),
    refetchInterval: 10000 // refresh every 10 seconds for real-time dashboard updates
  });

  // Fetch attendance list with pagination & filters
  const { data: logsData, isLoading } = useQuery({
    queryKey: ['attendanceLogs', page, search, date, department, status],
    queryFn: () =>
      api
        .get('/attendance', {
          params: { page, search, date, department, status }
        })
        .then(res => res.data)
  });

  // Fetch active employees list for simulation selection
  const { data: activeEmployees } = useQuery({
    queryKey: ['activeEmployeesList'],
    queryFn: () => api.get('/employees?status=Active').then(res => res.data.data),
    enabled: isScanOpen && scanTab === 'simulation'
  });

  // Scan mutation
  const scanMutation = useMutation({
    mutationFn: (code: string) => api.post('/attendance/scan', { employee_code: code }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['attendanceLogs'] });
      queryClient.invalidateQueries({ queryKey: ['attendanceStats'] });
      toast.success(res.data.message || 'Attendance registered successfully.');
      setSimulationCode('');
      
      // Flash a brief success effect
      const aud = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-84.wav');
      aud.play().catch(() => {}); // ignore audio blocking
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Check-in/out registration failed.';
      toast.error(msg);
    }
  });

  // Setup HTML5 QR scanner on mount in camera tab
  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;

    if (isScanOpen && scanTab === 'camera') {
      // Small timeout to allow target container div to render first
      const timeoutId = setTimeout(() => {
        scanner = new Html5QrcodeScanner(
          'qr-reader-container',
          { fps: 10, qrbox: { width: 200, height: 200 } },
          /* verbose= */ false
        );

        scanner.render(
          (decodedText) => {
            // Success callback
            scanMutation.mutate(decodedText);
            // Vibrate screen if mobile
            if (navigator.vibrate) navigator.vibrate(100);
          },
          () => {
            // Quiet fail (errors are printed frequently while camera searches)
          }
        );
      }, 300);

      return () => {
        clearTimeout(timeoutId);
        if (scanner) {
          scanner.clear().catch(e => console.error('Error clearing scanner', e));
        }
      };
    }
  }, [isScanOpen, scanTab]);

  const handleSimulatedScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simulationCode) {
      toast.error('Please select or enter an employee code.');
      return;
    }
    scanMutation.mutate(simulationCode);
  };

  const tableColumns = [
    {
      header: 'Employee',
      accessor: (r: any) => (
        <div className="flex items-center gap-3">
          {r.employee?.photo ? (
            <img src={r.employee.photo} alt={r.employee.name} className="w-10 h-10 rounded-xl object-cover border border-white/5" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-slate-350">
              {r.employee?.name.charAt(0)}
            </div>
          )}
          <div>
            <span className="block font-bold text-white leading-tight">{r.employee?.name}</span>
            <span className="block text-slate-400 font-mono text-[10px] mt-0.5">{r.employee?.employee_code}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Department',
      accessor: (r: any) => (
        <span className="flex items-center gap-1.5 text-slate-350 text-xs font-semibold">
          <Building2 className="w-3.5 h-3.5 text-slate-500" />
          {r.employee?.department}
        </span>
      )
    },
    {
      header: 'Check In',
      accessor: (r: any) => (
        <span className="font-mono text-slate-200 font-semibold flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          {r.check_in ? r.check_in.substring(0, 5) : '--:--'}
        </span>
      )
    },
    {
      header: 'Check Out',
      accessor: (r: any) => (
        <span className="font-mono text-slate-200 font-semibold flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          {r.check_out ? r.check_out.substring(0, 5) : '--:--'}
        </span>
      )
    },
    {
      header: 'Late / Overtime',
      accessor: (r: any) => (
        <div className="text-xs space-y-0.5">
          {r.late_minutes > 0 ? (
            <span className="block text-amber-400 font-semibold font-mono">
              +{r.late_minutes} min Late
            </span>
          ) : (
            <span className="block text-slate-500 font-mono">- On Time</span>
          )}
          {r.overtime_hours > 0 ? (
            <span className="block text-emerald-400 font-semibold font-mono">
              +{r.overtime_hours} hrs OT
            </span>
          ) : null}
        </div>
      )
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
      }
    }
  ];

  const departments = ['Assembly Line', 'Packaging', 'Quality Assurance', 'Maintenance', 'Warehouse', 'HR', 'Admin'];

  return (
    <div className="space-y-6">
      {/* Title & Scan Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Daily Attendance</h2>
          <p className="text-slate-400 text-xs mt-1">Real-time terminal tracking & automatic check-ins</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setScanTab('simulation');
            setIsScanOpen(true);
          }}
          glow
          className="flex items-center gap-2"
        >
          <Scan className="w-4.5 h-4.5" />
          Scan QR Badge
        </Button>
      </div>

      {/* Today's live count bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card hoverEffect className="p-4 bg-slate-900/40">
          <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Today Present</span>
          <span className="text-xl font-bold text-white block mt-1">{stats?.present || 0}</span>
        </Card>
        <Card hoverEffect className="p-4 bg-slate-900/40">
          <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Late Arrivals</span>
          <span className="text-xl font-bold text-amber-400 block mt-1">{stats?.late || 0}</span>
        </Card>
        <Card hoverEffect className="p-4 bg-slate-900/40">
          <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Absent Count</span>
          <span className="text-xl font-bold text-rose-400 block mt-1">{stats?.absent || 0}</span>
        </Card>
        <Card hoverEffect className="p-4 bg-slate-900/40">
          <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">On Leave</span>
          <span className="text-xl font-bold text-purple-400 block mt-1">{stats?.leave || 0}</span>
        </Card>
      </div>

      {/* Filter panel */}
      <Card className="p-4 flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 w-5 h-5 top-2.5" />
          <input
            type="text"
            placeholder="Search employee name or code..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full glass-input rounded-xl text-sm py-2.5 pl-11 pr-4"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPage(1);
            }}
            className="glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer text-slate-350"
          />
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
            <option value="Leave">Leave</option>
          </select>
        </div>
      </Card>

      {/* Table list */}
      <Table
        columns={tableColumns}
        data={logsData?.data || []}
        loading={isLoading}
        emptyMessage="No attendance records logged for this filter query."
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

      {/* SCAN MODAL */}
      <Modal isOpen={isScanOpen} onClose={() => setIsScanOpen(false)} title="Factory Check-In Terminal" size="md">
        <div className="space-y-5">
          {/* Tab selector */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5">
            <button
              onClick={() => setScanTab('simulation')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition duration-150 cursor-pointer ${
                scanTab === 'simulation' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              Simulate Badge Scan
            </button>
            <button
              onClick={() => setScanTab('camera')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition duration-150 cursor-pointer ${
                scanTab === 'camera' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              Webcam QR Camera
            </button>
          </div>

          {/* Camera Scan Tab */}
          {scanTab === 'camera' && (
            <div className="flex flex-col items-center justify-center p-4">
              <div className="w-full max-w-sm rounded-xl overflow-hidden border border-white/10 shadow-2xl relative bg-black">
                <div id="qr-reader-container" className="w-full" />
                <div className="absolute top-3 left-3 bg-slate-900/80 px-2.5 py-1 rounded-md text-[10px] uppercase font-bold text-cyan-400 flex items-center gap-1.5 border border-white/5">
                  <Camera className="w-3 h-3 text-cyan-400 animate-pulse" />
                  Live Video Input
                </div>
              </div>
              <p className="text-slate-400 text-xs text-center mt-4 max-w-xs leading-normal">
                Present the employee QR pass to your camera/webcam to automatically trigger check-in or check-out.
              </p>
            </div>
          )}

          {/* Simulation Dropdown Tab */}
          {scanTab === 'simulation' && (
            <form onSubmit={handleSimulatedScanSubmit} className="space-y-4 py-4 text-left">
              <div>
                <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
                  Select Active Employee to Scan
                </label>
                <select
                  value={simulationCode}
                  onChange={(e) => setSimulationCode(e.target.value)}
                  className="w-full glass-input rounded-xl text-sm py-3 px-4 cursor-pointer"
                >
                  <option value="">-- Click to choose employee --</option>
                  {activeEmployees?.map((emp: any) => (
                    <option key={emp.id} value={emp.employee_code}>
                      {emp.name} ({emp.employee_code}) - {emp.department}
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-center text-slate-500 py-2 text-xs">or enter code manually:</div>

              <Input
                placeholder="e.g. EMP-001"
                value={simulationCode}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSimulationCode(e.target.value.toUpperCase())}
              />

              <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-white/5">
                <Button variant="ghost" type="button" onClick={() => setIsScanOpen(false)}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  loading={scanMutation.isPending}
                  className="flex items-center gap-2"
                  glow
                >
                  <Play className="w-4 h-4 fill-current" />
                  Simulate Scan Pass
                </Button>
              </div>
            </form>
          )}

          {/* Scan result indicator inside Modal */}
          {scanMutation.isPending && (
            <div className="py-2 flex items-center justify-center gap-2.5 text-xs text-slate-400 font-semibold animate-pulse">
              <div className="w-3.5 h-3.5 border-t-2 border-r-2 border-blue-500 rounded-full animate-spin" />
              Registering scanner payload...
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
