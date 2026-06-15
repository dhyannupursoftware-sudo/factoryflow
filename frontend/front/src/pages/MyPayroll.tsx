import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Button } from '../components/ui/Button';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Printer, ChevronRight } from 'lucide-react';

export const MyPayroll: React.FC = () => {
  const [isSlipOpen, setIsSlipOpen] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState<any>(null);

  // Fetch my payroll records
  const { data: records, isLoading } = useQuery({
    queryKey: ['myPayroll'],
    queryFn: () => api.get('/payrolls/my-payroll').then((res) => res.data.data),
  });

  const triggerSlip = (record: any) => {
    setSelectedPayroll(record);
    setIsSlipOpen(true);
  };

  const printSlip = () => {
    const printContent = document.getElementById('my-salary-slip-printable');
    if (!printContent) return;
    
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  const columns = [
    {
      header: 'Month',
      accessor: (r: any) => <span className="font-semibold text-white">{r.month}</span>,
    },
    {
      header: 'Basic Salary',
      accessor: (r: any) => <span className="font-mono text-slate-300 font-semibold">${r.basic_salary.toLocaleString()}</span>,
    },
    {
      header: 'Overtime Credits',
      accessor: (r: any) => (
        <span className="font-mono text-emerald-450 font-semibold">
          {r.overtime_amount > 0 ? `+$${r.overtime_amount.toLocaleString()}` : '$0.00'}
        </span>
      ),
    },
    {
      header: 'Bonuses',
      accessor: (r: any) => (
        <span className="font-mono text-teal-400 font-semibold">
          {r.bonus > 0 ? `+$${r.bonus.toLocaleString()}` : '$0.00'}
        </span>
      ),
    },
    {
      header: 'Deductions',
      accessor: (r: any) => (
        <span className="font-mono text-rose-455 font-semibold">
          {r.deductions > 0 ? `-$${r.deductions.toLocaleString()}` : '$0.00'}
        </span>
      ),
    },
    {
      header: 'Net Take-Home',
      accessor: (r: any) => (
        <span className="font-bold text-blue-400 font-mono text-sm">
          ${r.final_salary.toLocaleString()}
        </span>
      ),
    },
    {
      header: 'Statement Slip',
      className: 'text-right',
      accessor: (r: any) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => triggerSlip(r)}
          className="flex items-center gap-1.5 cursor-pointer"
        >
          View slip
          <ChevronRight className="w-3.5 h-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold font-display text-white">My Salary Statements</h2>
        <p className="text-slate-400 text-xs mt-1">Access monthly pay stub calculations and print statements</p>
      </div>

      {/* List Table */}
      <Table
        columns={columns}
        data={records || []}
        loading={isLoading}
        emptyMessage="No payroll statements generated yet."
      />

      {/* PRINTABLE SLIP MODAL */}
      <Modal isOpen={isSlipOpen} onClose={() => setIsSlipOpen(false)} title="Salary Statement Paystub" size="lg">
        {selectedPayroll && (
          <div className="space-y-6">
            {/* Slip Paper Frame */}
            <div id="my-salary-slip-printable" className="p-8 bg-slate-950 rounded-2xl border border-white/10 text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-2xl pointer-events-none rounded-full" />

              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold font-display text-white tracking-wide">
                    Factory<span className="text-cyan-400">Flow</span>
                  </h3>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Employee Pay Slip</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-slate-300 font-mono">{selectedPayroll.month}</span>
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Statement Month</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs mb-8">
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Company Details</span>
                  <span className="block font-semibold text-slate-200">FactoryFlow Systems Inc.</span>
                  <span className="block text-slate-450">Industrial Block 12, Tech Park</span>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Employee Details</span>
                  <span className="block font-bold text-white">{selectedPayroll.employee?.name}</span>
                  <span className="block font-mono text-slate-400">{selectedPayroll.employee?.employee_code}</span>
                  <span className="block text-slate-455">{selectedPayroll.employee?.designation} ({selectedPayroll.employee?.department})</span>
                </div>
              </div>

              <div className="space-y-3">
                <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider border-b border-white/5 pb-1">Earnings & Deductions Summary</span>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-350">Basic Monthly Salary</span>
                    <span className="font-mono text-slate-200 font-semibold">${selectedPayroll.basic_salary.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-350">Overtime Credits</span>
                    <span className="font-mono text-emerald-450 font-semibold">+${selectedPayroll.overtime_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5 pb-2">
                    <span className="text-slate-350">Bonuses / Incentives</span>
                    <span className="font-mono text-teal-400 font-semibold">+${selectedPayroll.bonus.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5 pb-2.5">
                    <span className="text-slate-350 text-rose-350">Absence Penalties & Late Deductions</span>
                    <span className="font-mono text-rose-455 font-semibold">-${selectedPayroll.deductions.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-900 border border-white/5 rounded-xl mt-4">
                  <div>
                    <span className="block text-xs font-bold text-white uppercase tracking-wider">Net Amount Deposited</span>
                    <span className="block text-[9px] text-slate-450 mt-0.5">Direct Deposit Bank Transfer</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold font-mono text-blue-400">
                      ${selectedPayroll.final_salary.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
              <Button variant="ghost" type="button" onClick={() => setIsSlipOpen(false)}>
                Close
              </Button>
              <Button variant="primary" type="button" onClick={printSlip} className="flex items-center gap-2" glow>
                <Printer className="w-4.5 h-4.5" />
                Print Statement
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
