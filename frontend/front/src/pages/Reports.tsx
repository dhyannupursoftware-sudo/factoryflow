import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Table } from '../components/ui/Table';
import { useToast } from '../context/ToastContext';
import {
  Download,
  Printer
} from 'lucide-react';

export const Reports: React.FC = () => {
  const { toast } = useToast();
  const [reportType, setReportType] = useState<'attendance' | 'payroll'>('attendance');
  const [month, setMonth] = useState(new Date().toISOString().substring(0, 7)); // e.g. "2026-06"

  // Fetch Report Data
  const { data: reportData, isLoading } = useQuery({
    queryKey: ['reports', reportType, month],
    queryFn: () => {
      const endpoint = reportType === 'attendance' ? '/reports/attendance' : '/reports/payroll';
      return api.get(endpoint, { params: { month } }).then((res) => res.data.data);
    },
  });

  // Client-side CSV Exporter
  const exportToCSV = () => {
    if (!reportData || reportData.length === 0) {
      toast.error('No data available to export.');
      return;
    }

    let csvContent = 'data:text/csv;charset=utf-8,';
    
    if (reportType === 'attendance') {
      csvContent += 'Employee Code,Name,Department,Present Days,Late Days,Absent Days,Leave Days,Total Late Min,Total OT Hours\n';
      reportData.forEach((row: any) => {
        csvContent += `"${row.employee_code}","${row.name}","${row.department}",${row.present},${row.late},${row.absent},${row.leave},${row.total_late_minutes},${row.total_ot_hours}\n`;
      });
    } else {
      csvContent += 'Employee Code,Name,Department,Month,Basic Salary ($),Overtime Credits ($),Bonus ($),Deductions ($),Net Pay ($)\n';
      reportData.forEach((row: any) => {
        csvContent += `"${row.employee_code}","${row.name}","${row.department}","${row.month}",${row.basic_salary},${row.overtime_amount},${row.bonus},${row.deductions},${row.final_salary}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FF_Report_${reportType}_${month}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('CSV Report downloaded successfully.');
  };

  const printReport = () => {
    window.print();
  };

  const attendanceColumns = [
    {
      header: 'Code',
      accessor: (r: any) => <span className="font-mono text-xs font-semibold text-slate-350">{r.employee_code}</span>,
    },
    {
      header: 'Employee Name',
      accessor: (r: any) => <span className="font-bold text-white">{r.name}</span>,
    },
    {
      header: 'Department',
      accessor: (r: any) => <span className="text-slate-300">{r.department}</span>,
    },
    {
      header: 'Present',
      accessor: (r: any) => <Badge color="green">{r.present} days</Badge>,
    },
    {
      header: 'Late',
      accessor: (r: any) => (
        <span className={r.late > 0 ? 'text-amber-400 font-semibold' : 'text-slate-500'}>
          {r.late} {r.late === 1 ? 'day' : 'days'} ({r.total_late_minutes} min)
        </span>
      ),
    },
    {
      header: 'Absent',
      accessor: (r: any) => (
        <span className={r.absent > 0 ? 'text-rose-400 font-semibold' : 'text-slate-500'}>
          {r.absent} {r.absent === 1 ? 'day' : 'days'}
        </span>
      ),
    },
    {
      header: 'On Leave',
      accessor: (r: any) => (
        <span className={r.leave > 0 ? 'text-purple-400 font-semibold' : 'text-slate-500'}>
          {r.leave} {r.leave === 1 ? 'day' : 'days'}
        </span>
      ),
    },
    {
      header: 'Overtime Hours',
      accessor: (r: any) => (
        <span className="font-mono text-emerald-400 font-bold">
          {r.total_ot_hours > 0 ? `+${r.total_ot_hours} hrs` : '--'}
        </span>
      ),
    },
  ];

  const payrollColumns = [
    {
      header: 'Code',
      accessor: (r: any) => <span className="font-mono text-xs font-semibold text-slate-350">{r.employee_code}</span>,
    },
    {
      header: 'Employee Name',
      accessor: (r: any) => <span className="font-bold text-white">{r.name}</span>,
    },
    {
      header: 'Department',
      accessor: (r: any) => <span className="text-slate-300">{r.department}</span>,
    },
    {
      header: 'Basic Salary',
      accessor: (r: any) => <span className="font-mono text-slate-200 font-semibold">${r.basic_salary.toLocaleString()}</span>,
    },
    {
      header: 'Overtime Credits',
      accessor: (r: any) => (
        <span className="font-mono text-emerald-400 font-semibold">
          {r.overtime_amount > 0 ? `+$${r.overtime_amount.toLocaleString()}` : '--'}
        </span>
      ),
    },
    {
      header: 'Bonus Credit',
      accessor: (r: any) => (
        <span className="font-mono text-teal-400 font-semibold">
          {r.bonus > 0 ? `+$${r.bonus.toLocaleString()}` : '--'}
        </span>
      ),
    },
    {
      header: 'Deductions',
      accessor: (r: any) => (
        <span className={r.deductions > 0 ? 'font-mono text-rose-400 font-semibold' : 'text-slate-500'}>
          {r.deductions > 0 ? `-$${r.deductions.toLocaleString()}` : '--'}
        </span>
      ),
    },
    {
      header: 'Net Distributed',
      accessor: (r: any) => (
        <span className="font-bold text-blue-400 font-mono text-sm">
          ${r.final_salary.toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header with Export Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Reports & Exports</h2>
          <p className="text-slate-400 text-xs mt-1">Generate and export operations ledgers</p>
        </div>
        <div className="flex items-center gap-3.5">
          <Button
            variant="outline"
            onClick={printReport}
            className="flex items-center gap-2"
          >
            <Printer className="w-4.5 h-4.5" />
            Print Ledger
          </Button>
          <Button
            variant="primary"
            onClick={exportToCSV}
            glow
            className="flex items-center gap-2"
          >
            <Download className="w-4.5 h-4.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Control filters - hides in print */}
      <Card className="p-4 flex flex-col md:flex-row md:items-center gap-4 print:hidden">
        <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5 w-full md:max-w-md">
          <button
            onClick={() => setReportType('attendance')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition duration-150 cursor-pointer ${
              reportType === 'attendance' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
          >
            Attendance Audit Ledger
          </button>
          <button
            onClick={() => setReportType('payroll')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition duration-150 cursor-pointer ${
              reportType === 'payroll' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
          >
            Payroll Statement Ledger
          </button>
        </div>

        <div className="relative">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer text-slate-350"
          />
        </div>
      </Card>

      {/* Report Title for Printing */}
      <div className="hidden print:block text-left mb-6 pb-4 border-b border-slate-700">
        <h1 className="text-2xl font-bold text-white">FactoryFlow Statement</h1>
        <p className="text-sm text-slate-450 mt-1 uppercase tracking-wider font-semibold">
          Report: {reportType === 'attendance' ? 'Attendance Audit' : 'Payroll Statement'} — Month: {month}
        </p>
      </div>

      {/* Report Data Table */}
      <Table
        columns={reportType === 'attendance' ? attendanceColumns : payrollColumns}
        data={reportData || []}
        loading={isLoading}
        emptyMessage="No ledger data found for the selected parameters."
      />
    </div>
  );
};
