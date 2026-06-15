import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CalendarRange, Send } from 'lucide-react';

const leaveSchema = z.object({
  leave_type: z.enum(['Sick', 'Casual', 'Unpaid', 'Maternity', 'Paternity']),
  from_date: z.string().min(1, 'From Date is required'),
  to_date: z.string().min(1, 'To Date is required'),
  reason: z.string().min(10, 'Reason must be at least 10 characters').max(500, 'Reason cannot exceed 500 characters'),
});

type LeaveSchemaType = z.infer<typeof leaveSchema>;

export const MyLeaves: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  // Fetch my leaves history
  const { data: leaves, isLoading } = useQuery({
    queryKey: ['myLeaves'],
    queryFn: () => api.get('/leaves/my-leaves').then((res) => res.data.data),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeaveSchemaType>({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      leave_type: 'Sick'
    }
  });

  // Apply leave mutation
  const applyMutation = useMutation({
    mutationFn: (data: LeaveSchemaType) => api.post('/leaves', data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['myLeaves'] });
      reset();
      setIsSubmitOpen(false);
      toast.success(res.data.message || 'Leave application submitted successfully.');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to submit leave application.';
      toast.error(msg);
    },
  });

  const onSubmit = (data: LeaveSchemaType) => {
    applyMutation.mutate(data);
  };

  const getDays = (from: string, to: string) => {
    const f = new Date(from);
    const t = new Date(to);
    const diff = Math.abs(t.getTime() - f.getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  };

  const columns = [
    {
      header: 'Leave Type',
      accessor: (l: any) => <span className="font-semibold text-white">{l.leave_type} Leave</span>,
    },
    {
      header: 'Dates',
      accessor: (l: any) => (
        <span className="text-slate-200 text-xs">
          {l.from_date} to {l.to_date}
        </span>
      ),
    },
    {
      header: 'Duration',
      accessor: (l: any) => {
        const days = getDays(l.from_date, l.to_date);
        return <span className="font-mono text-slate-350 font-bold">{days} {days === 1 ? 'day' : 'days'}</span>;
      },
    },
    {
      header: 'Reason',
      accessor: (l: any) => <span className="text-slate-400 text-xs line-clamp-1" title={l.reason}>{l.reason}</span>,
    },
    {
      header: 'Status',
      accessor: (l: any) => {
        const colors = {
          Pending: 'blue' as const,
          Approved: 'green' as const,
          Rejected: 'red' as const,
        };
        return <Badge color={colors[l.status as keyof typeof colors]}>{l.status}</Badge>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Leaves Portal</h2>
          <p className="text-slate-400 text-xs mt-1">Submit new leave applications and track authorizations</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            reset({ leave_type: 'Sick' });
            setIsSubmitOpen(true);
          }}
          glow
          className="flex items-center gap-2"
        >
          <CalendarRange className="w-4.5 h-4.5" />
          Apply for Leave
        </Button>
      </div>

      {/* History Table */}
      <Table
        columns={columns}
        data={leaves || []}
        loading={isLoading}
        emptyMessage="You have not submitted any leave applications yet."
      />

      {/* SUBMIT LEAVE MODAL */}
      <Modal isOpen={isSubmitOpen} onClose={() => setIsSubmitOpen(false)} title="Submit Leave Request">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          <div>
            <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
              Leave Classification
            </label>
            <select
              className="w-full glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
              {...register('leave_type')}
            >
              <option value="Sick">Sick Leave</option>
              <option value="Casual">Casual Leave</option>
              <option value="Unpaid">Unpaid Leave</option>
              <option value="Maternity">Maternity Leave</option>
              <option value="Paternity">Paternity Leave</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="From Date"
              type="date"
              error={errors.from_date?.message}
              {...register('from_date')}
            />
            <Input
              label="To Date"
              type="date"
              error={errors.to_date?.message}
              {...register('to_date')}
            />
          </div>

          <div className="w-full text-left mb-2">
            <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
              Detailed Reason
            </label>
            <textarea
              placeholder="Please explain the reason for your leave request (minimum 10 characters)..."
              rows={4}
              className={`w-full glass-input rounded-xl text-sm py-2.5 px-4 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition duration-200 ${
                errors.reason ? 'border-red-500/40 focus:border-red-500' : ''
              }`}
              {...register('reason')}
            />
            {errors.reason && <span className="block text-xs text-red-400 mt-1">{errors.reason.message}</span>}
          </div>

          <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-white/5">
            <Button variant="ghost" type="button" onClick={() => setIsSubmitOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              loading={isSubmitting}
              className="flex items-center gap-2"
              glow
            >
              <Send className="w-4 h-4" />
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
