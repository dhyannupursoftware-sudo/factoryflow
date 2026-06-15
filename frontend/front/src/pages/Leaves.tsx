import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import {
  Check,
  X,
  Search,
  AlertCircle,
  UserCheck
} from 'lucide-react';

export const Leaves: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selectedLeave, setSelectedLeave] = useState<any>(null);
  
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);

  // Fetch leaves list
  const { data: leavesData, isLoading } = useQuery({
    queryKey: ['adminLeaves', page, search, status],
    queryFn: () =>
      api
        .get('/leaves', {
          params: { page, search, status }
        })
        .then(res => res.data)
  });

  // Approve/reject mutation
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'Approved' | 'Rejected' }) =>
      api.put(`/leaves/${id}`, { status }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['adminLeaves'] });
      setIsApproveOpen(false);
      setIsRejectOpen(false);
      toast.success(res.data.message || `Leave application ${res.data.data.status} successfully.`);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to update leave request status.';
      toast.error(msg);
    }
  });

  const triggerApprove = (leave: any) => {
    setSelectedLeave(leave);
    setIsApproveOpen(true);
  };

  const triggerReject = (leave: any) => {
    setSelectedLeave(leave);
    setIsRejectOpen(true);
  };

  const getLeaveDaysCount = (from: string, to: string) => {
    const fDate = new Date(from);
    const tDate = new Date(to);
    const diffTime = Math.abs(tDate.getTime() - fDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const columns = [
    {
      header: 'Employee',
      accessor: (l: any) => (
        <div className="flex items-center gap-3">
          {l.employee?.photo ? (
            <img src={l.employee.photo} alt={l.employee.name} className="w-10 h-10 rounded-xl object-cover border border-white/5" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-slate-350">
              {l.employee?.name.charAt(0)}
            </div>
          )}
          <div>
            <span className="block font-bold text-white leading-tight">{l.employee?.name}</span>
            <span className="block text-slate-400 font-mono text-[10px] mt-0.5">{l.employee?.employee_code}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Leave Type',
      accessor: (l: any) => (
        <span className="font-semibold text-slate-205 text-xs">
          {l.leave_type} Leave
        </span>
      )
    },
    {
      header: 'Duration',
      accessor: (l: any) => {
        const days = getLeaveDaysCount(l.from_date, l.to_date);
        return (
          <div>
            <span className="block text-slate-200 text-xs font-semibold">
              {l.from_date} to {l.to_date}
            </span>
            <span className="block text-slate-400 text-[10px] mt-0.5 font-bold">
              ({days} {days === 1 ? 'day' : 'days'})
            </span>
          </div>
        );
      }
    },
    {
      header: 'Reason',
      accessor: (l: any) => (
        <span className="text-slate-400 text-xs line-clamp-1 max-w-xs" title={l.reason}>
          {l.reason}
        </span>
      )
    },
    {
      header: 'Status',
      accessor: (l: any) => {
        const colors = {
          Pending: 'blue' as const,
          Approved: 'green' as const,
          Rejected: 'red' as const
        };
        return <Badge color={colors[l.status as keyof typeof colors]}>{l.status}</Badge>;
      }
    },
    {
      header: 'Actions',
      className: 'text-right',
      accessor: (l: any) => (
        <div className="flex items-center justify-end gap-2.5">
          {l.status === 'Pending' ? (
            <>
              <button
                onClick={() => triggerApprove(l)}
                title="Approve Leave"
                className="p-1.5 bg-slate-900 border border-slate-800 text-emerald-450 hover:bg-emerald-950/20 rounded-lg transition cursor-pointer"
              >
                <Check className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={() => triggerReject(l)}
                title="Reject Leave"
                className="p-1.5 bg-slate-900 border border-slate-800 text-rose-450 hover:bg-rose-950/20 rounded-lg transition cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </>
          ) : (
            <span className="text-slate-500 text-xs font-medium pr-2">Processed</span>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold font-display text-white">Leaves Management</h2>
        <p className="text-slate-400 text-xs mt-1">Review employee leave applications and balances</p>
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
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </Card>

      {/* Table list */}
      <Table
        columns={columns}
        data={leavesData?.data || []}
        loading={isLoading}
        emptyMessage="No leave applications match the filters."
        pagination={
          leavesData?.meta
            ? {
                currentPage: leavesData.meta.current_page,
                lastPage: leavesData.meta.last_page,
                total: leavesData.meta.total,
                onPageChange: (newPage) => setPage(newPage),
              }
            : undefined
        }
      />

      {/* APPROVE CONFIRM MODAL */}
      <Modal isOpen={isApproveOpen} onClose={() => setIsApproveOpen(false)} title="Approve Leave Application">
        {selectedLeave && (
          <div className="space-y-4 text-left">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-900/40 border border-emerald-500/10">
              <UserCheck className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-white">Confirm Leave Approval</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Approving this request for <span className="font-semibold text-white">{selectedLeave.employee?.name}</span> will mark their attendance status as <span className="text-emerald-400 font-semibold">Leave</span> for all working dates between <span className="font-semibold text-white">{selectedLeave.from_date}</span> and <span className="font-semibold text-white">{selectedLeave.to_date}</span>.
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-400 space-y-1.5 p-1">
              <div>Type: <span className="text-white font-medium">{selectedLeave.leave_type} Leave</span></div>
              <div>Duration: <span className="text-white font-medium">{selectedLeave.from_date} to {selectedLeave.to_date}</span></div>
              <div className="line-clamp-3">Reason: <span className="text-slate-305 italic">"{selectedLeave.reason}"</span></div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
              <Button variant="ghost" onClick={() => setIsApproveOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => statusMutation.mutate({ id: selectedLeave.id, status: 'Approved' })}
                loading={statusMutation.isPending}
                glow
              >
                Approve Request
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* REJECT CONFIRM MODAL */}
      <Modal isOpen={isRejectOpen} onClose={() => setIsRejectOpen(false)} title="Reject Leave Application">
        {selectedLeave && (
          <div className="space-y-4 text-left">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-900/40 border border-rose-500/10">
              <AlertCircle className="w-5 h-5 text-rose-400 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-white">Confirm Leave Rejection</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Rejecting this request will mark it as <span className="text-rose-400 font-semibold">Rejected</span>. The employee will be notified in their Self Panel.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
              <Button variant="ghost" onClick={() => setIsRejectOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => statusMutation.mutate({ id: selectedLeave.id, status: 'Rejected' })}
                loading={statusMutation.isPending}
              >
                Reject Request
              </Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};
