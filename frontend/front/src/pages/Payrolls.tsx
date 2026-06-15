import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Search,
  Plus,
  Printer,
  ChevronRight,
  Building2
} from 'lucide-react';

const payrollGenerateSchema = z.object({
  employee_id: z.string().min(1, 'Please select an employee'),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Format must be YYYY-MM'),
  bonus: z.string().transform((val) => parseFloat(val) || 0).refine((val) => val >= 0, 'Bonus must be positive'),
});

type PayrollGenerateSchemaType = z.output<typeof payrollGenerateSchema>;

export const Payrolls: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [month, setMonth] = useState(new Date().toISOString().substring(0, 7)); // e.g. "2026-06"
  const [department, setDepartment] = useState('');

  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [isSlipOpen, setIsSlipOpen] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState<any>(null);

  // Fetch payroll records
  const { data: payrollsData, isLoading } = useQuery({
    queryKey: ['payrolls', page, search, month, department],
    queryFn: () =>
      api
        .get('/payrolls', {
          params: { page, search, month, department }
        })
        .then(res => res.data)
  });

  // Fetch active employees for manual dropdown select
  const { data: activeEmployees } = useQuery({
    queryKey: ['activeEmployeesForPayroll'],
    queryFn: () => api.get('/employees?status=Active').then(res => res.data.data),
    enabled: isGenerateOpen
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<any>({
    resolver: zodResolver(payrollGenerateSchema),
    defaultValues: {
      month: new Date().toISOString().substring(0, 7),
      bonus: '0'
    }
  });

  // Generate mutation
  const generateMutation = useMutation({
    mutationFn: (data: PayrollGenerateSchemaType) => api.post('/payrolls/generate', data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['payrolls'] });
      setIsGenerateOpen(false);
      reset();
      toast.success(res.data.message || 'Payroll generated successfully.');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to generate payroll.';
      toast.error(msg);
    }
  });

  const onGenerateSubmit = (data: any) => {
    generateMutation.mutate(data);
  };

  const triggerSlip = (record: any) => {
    setSelectedPayroll(record);
    setIsSlipOpen(true);
  };

  const printSlip = () => {
    const printContent = document.getElementById('salary-slip-printable');
    if (!printContent) return;
    
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload(); // reload to rebind react listeners
  };

  const columns = [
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
      header: 'Month',
      accessor: (r: any) => (
        <span className="font-semibold text-slate-200 text-xs">
          {r.month}
        </span>
      )
    },
    {
      header: 'Basic Salary',
      accessor: (r: any) => <span className="font-semibold text-slate-300 font-mono">${r.basic_salary.toLocaleString()}</span>
    },
    {
      header: 'Earnings (OT/Bonus)',
      accessor: (r: any) => (
        <div className="text-xs font-semibold font-mono space-y-0.5">
          <span className="block text-emerald-400">OT: +${r.overtime_amount.toLocaleString()}</span>
          {r.bonus > 0 && <span className="block text-teal-400">Bonus: +${r.bonus.toLocaleString()}</span>}
        </div>
      )
    },
    {
      header: 'Deductions',
      accessor: (r: any) => (
        <span className="font-semibold text-rose-450 font-mono">
          -${r.deductions.toLocaleString()}
        </span>
      )
    },
    {
      header: 'Net Pay',
      accessor: (r: any) => (
        <span className="font-bold text-blue-400 font-mono text-sm">
          ${r.final_salary.toLocaleString()}
        </span>
      )
    },
    {
      header: 'Actions',
      className: 'text-right',
      accessor: (r: any) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => triggerSlip(r)}
          className="flex items-center gap-1.5 cursor-pointer"
        >
          Payslip
          <ChevronRight className="w-3.5 h-3.5" />
        </Button>
      )
    }
  ];

  const departments = ['Assembly Line', 'Packaging', 'Quality Assurance', 'Maintenance', 'Warehouse', 'HR', 'Admin'];

  return (
    <div className="space-y-6">
      {/* Title & Generate action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Payroll ledger</h2>
          <p className="text-slate-400 text-xs mt-1">Review ledger transactions and generate pay slips</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            reset({
              employee_id: '',
              month: new Date().toISOString().substring(0, 7),
              bonus: '0'
            });
            setIsGenerateOpen(true);
          }}
          glow
          className="flex items-center gap-2"
        >
          <Plus className="w-4.5 h-4.5" />
          Generate Payroll
        </Button>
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
        <div className="flex items-center gap-3">
          <input
            type="month"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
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
        </div>
      </Card>

      {/* List Table */}
      <Table
        columns={columns}
        data={payrollsData?.data || []}
        loading={isLoading}
        emptyMessage="No payroll entries recorded for this query."
        pagination={
          payrollsData?.meta
            ? {
                currentPage: payrollsData.meta.current_page,
                lastPage: payrollsData.meta.last_page,
                total: payrollsData.meta.total,
                onPageChange: (newPage) => setPage(newPage),
              }
            : undefined
        }
      />

      {/* GENERATE PAYROLL MODAL */}
      <Modal isOpen={isGenerateOpen} onClose={() => setIsGenerateOpen(false)} title="Calculate & Generate Payroll">
        <form onSubmit={handleSubmit(onGenerateSubmit)} className="space-y-4 text-left">
          <div>
            <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
              Choose Employee
            </label>
            <select
              className="w-full glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
              {...register('employee_id')}
            >
              <option value="">-- Click to choose --</option>
              {activeEmployees?.map((emp: any) => (
                <option key={emp.id} value={String(emp.id)}>
                  {emp.name} ({emp.employee_code}) - Base Salary: ${emp.salary.toLocaleString()}
                </option>
              ))}
            </select>
            {errors.employee_id && (
              <span className="block text-xs text-red-400 mt-1">{errors.employee_id.message?.toString()}</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Payroll Month"
              type="month"
              error={errors.month?.message?.toString()}
              {...register('month')}
            />
            <Input
              label="Additional Bonus ($)"
              type="number"
              step="0.01"
              placeholder="0.00"
              error={errors.bonus?.message?.toString()}
              {...register('bonus')}
            />
          </div>

          <div className="p-3.5 rounded-xl border border-white/5 bg-slate-900/30 text-xs text-slate-400 leading-relaxed">
            <span className="font-bold text-white block mb-1">Notice:</span>
            Generating payroll runs calculations against the selected month's attendance logs. Unpaid leaves or late minutes are auto-deducted, and overtime hours are credited as 1.5x basic hourly wages.
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
            <Button variant="ghost" type="button" onClick={() => setIsGenerateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={generateMutation.isPending} glow>
              Calculate Net Pay
            </Button>
          </div>
        </form>
      </Modal>

      {/* PRINTABLE PAYSLIP MODAL */}
      <Modal isOpen={isSlipOpen} onClose={() => setIsSlipOpen(false)} title="Salary Payment Slip" size="lg">
        {selectedPayroll && (
          <div className="space-y-6">
            {/* Printable Frame */}
            <div id="salary-slip-printable" className="p-8 bg-slate-950 rounded-2xl border border-white/10 text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-2xl pointer-events-none rounded-full" />
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold font-display text-white tracking-wide">
                    Factory<span className="text-blue-400">Flow</span>
                  </h3>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">SaaS Pay Record</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-slate-300 font-mono">{selectedPayroll.month}</span>
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Statement Month</span>
                </div>
              </div>

              {/* Employee & Company Info Grid */}
              <div className="grid grid-cols-2 gap-4 text-xs mb-8">
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Company Details</span>
                  <span className="block font-semibold text-slate-200">FactoryFlow Systems Inc.</span>
                  <span className="block text-slate-400">Industrial Block 12, Tech Park</span>
                  <span className="block text-slate-450">support@factoryflow.com</span>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Employee Profile</span>
                  <span className="block font-bold text-white">{selectedPayroll.employee?.name}</span>
                  <span className="block font-mono text-slate-400">{selectedPayroll.employee?.employee_code}</span>
                  <span className="block text-slate-450">{selectedPayroll.employee?.designation} ({selectedPayroll.employee?.department})</span>
                </div>
              </div>

              {/* Itemized Breakdown Table */}
              <div className="space-y-3">
                <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider border-b border-white/5 pb-1">Earnings & Deductions</span>
                
                <div className="space-y-2 text-xs">
                  {/* Basic Salary */}
                  <div className="flex justify-between py-1">
                    <span className="text-slate-350">Basic Monthly Wage</span>
                    <span className="font-mono text-slate-200 font-semibold">${selectedPayroll.basic_salary.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  {/* Overtime */}
                  <div className="flex justify-between py-1">
                    <span className="text-slate-350">Overtime Credits</span>
                    <span className="font-mono text-emerald-450 font-semibold">+${selectedPayroll.overtime_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  {/* Bonus */}
                  <div className="flex justify-between py-1 border-b border-white/5 pb-2">
                    <span className="text-slate-350">Additional Bonus Incentives</span>
                    <span className="font-mono text-teal-400 font-semibold">+${selectedPayroll.bonus.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  {/* Deductions */}
                  <div className="flex justify-between py-1 border-b border-white/5 pb-2.5">
                    <span className="text-slate-350 text-rose-350">Attendance Penalties / Unpaid Leaves</span>
                    <span className="font-mono text-rose-450 font-semibold">-${selectedPayroll.deductions.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                {/* Final Net Paid Row */}
                <div className="flex items-center justify-between p-3.5 bg-slate-900 border border-white/5 rounded-xl mt-4">
                  <div>
                    <span className="block text-xs font-bold text-white uppercase tracking-wider">Net Salary Disbursed</span>
                    <span className="block text-[9px] text-slate-450 mt-0.5">Approved by: {selectedPayroll.generator?.name || 'System Admin'}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold font-mono text-blue-400">
                      ${selectedPayroll.final_salary.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Actions footer */}
            <div className="flex items-center justify-end gap-3.5 border-t border-white/5 pt-4">
              <Button variant="ghost" type="button" onClick={() => setIsSlipOpen(false)}>
                Close
              </Button>
              <Button variant="primary" type="button" onClick={printSlip} className="flex items-center gap-2" glow>
                <Printer className="w-4.5 h-4.5" />
                Print Pay Slip
              </Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};
