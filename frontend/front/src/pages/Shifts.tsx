import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Clock, Plus, Edit2, Trash2 } from 'lucide-react';

const shiftSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, 'Format must be HH:MM'),
  end_time: z.string().regex(/^\d{2}:\d{2}$/, 'Format must be HH:MM'),
  late_after: z.string().regex(/^\d{2}:\d{2}$/, 'Format must be HH:MM'),
  overtime_after: z.string().regex(/^\d{2}:\d{2}$/, 'Format must be HH:MM'),
});

type ShiftSchemaType = z.infer<typeof shiftSchema>;

export const Shifts: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState<any>(null);

  // Fetch shifts list
  const { data: shifts, isLoading } = useQuery({
    queryKey: ['shifts'],
    queryFn: () => api.get('/shifts').then(res => res.data.data)
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ShiftSchemaType>({
    resolver: zodResolver(shiftSchema)
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: ShiftSchemaType) => api.post('/shifts', data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      setIsAddOpen(false);
      reset();
      toast.success(res.data.message || 'Shift created successfully.');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to create shift.';
      toast.error(msg);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ShiftSchemaType }) => api.put(`/shifts/${id}`, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      setIsEditOpen(false);
      reset();
      toast.success(res.data.message || 'Shift updated successfully.');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to update shift.';
      toast.error(msg);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/shifts/${id}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      setIsDeleteOpen(false);
      toast.success(res.data.message || 'Shift deleted successfully.');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to delete shift.';
      toast.error(msg);
    }
  });

  const onAddSubmit = (data: ShiftSchemaType) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data: ShiftSchemaType) => {
    if (selectedShift) {
      updateMutation.mutate({ id: selectedShift.id, data });
    }
  };

  const triggerEdit = (shift: any) => {
    setSelectedShift(shift);
    reset({
      name: shift.name,
      start_time: shift.start_time.substring(0, 5),
      end_time: shift.end_time.substring(0, 5),
      late_after: shift.late_after.substring(0, 5),
      overtime_after: shift.overtime_after.substring(0, 5),
    });
    setIsEditOpen(true);
  };

  const triggerDelete = (shift: any) => {
    setSelectedShift(shift);
    setIsDeleteOpen(true);
  };

  const columns = [
    {
      header: 'Shift name',
      accessor: (s: any) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Clock className="w-5 h-5" />
          </div>
          <span className="font-bold text-white">{s.name}</span>
        </div>
      )
    },
    {
      header: 'Start time',
      accessor: (s: any) => <span className="font-semibold font-mono text-slate-200">{s.start_time.substring(0, 5)}</span>
    },
    {
      header: 'End time',
      accessor: (s: any) => <span className="font-semibold font-mono text-slate-200">{s.end_time.substring(0, 5)}</span>
    },
    {
      header: 'Late boundary',
      accessor: (s: any) => (
        <span className="text-amber-400 font-semibold font-mono">
          After {s.late_after.substring(0, 5)}
        </span>
      )
    },
    {
      header: 'Overtime boundary',
      accessor: (s: any) => (
        <span className="text-emerald-400 font-semibold font-mono">
          After {s.overtime_after.substring(0, 5)}
        </span>
      )
    },
    {
      header: 'Actions',
      className: 'text-right',
      accessor: (s: any) => (
        <div className="flex items-center justify-end gap-2.5">
          <button
            onClick={() => triggerEdit(s)}
            className="p-2 bg-slate-900 border border-slate-800 text-blue-400 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => triggerDelete(s)}
            className="p-2 bg-slate-900 border border-slate-800 text-rose-450 hover:bg-rose-950/20 rounded-lg cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Shifts Schedule</h2>
          <p className="text-slate-400 text-xs mt-1">Configure automated late and overtime rules</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            reset({
              name: '',
              start_time: '08:00',
              end_time: '16:00',
              late_after: '08:15',
              overtime_after: '16:30'
            });
            setIsAddOpen(true);
          }}
          glow
          className="flex items-center gap-2"
        >
          <Plus className="w-4.5 h-4.5" />
          Create Shift
        </Button>
      </div>

      {/* Table list */}
      <Table
        columns={columns}
        data={shifts || []}
        loading={isLoading}
        emptyMessage="No factory shifts configured yet."
      />

      {/* ADD MODAL */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create New Work Shift">
        <form onSubmit={handleSubmit(onAddSubmit)} className="space-y-4 text-left">
          <Input
            label="Shift Name"
            placeholder="e.g. Morning Shift (A)"
            error={errors.name?.message}
            {...register('name')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Time (HH:MM)"
              type="text"
              placeholder="08:00"
              helperText="24-hour format"
              error={errors.start_time?.message}
              {...register('start_time')}
            />
            <Input
              label="End Time (HH:MM)"
              type="text"
              placeholder="16:00"
              helperText="24-hour format"
              error={errors.end_time?.message}
              {...register('end_time')}
            />
            <Input
              label="Late Arrival Boundary (HH:MM)"
              type="text"
              placeholder="08:15"
              helperText="Check-ins after this time are marked Late"
              error={errors.late_after?.message}
              {...register('late_after')}
            />
            <Input
              label="Overtime Boundary (HH:MM)"
              type="text"
              placeholder="16:30"
              helperText="Check-outs after this time count as Overtime"
              error={errors.overtime_after?.message}
              {...register('overtime_after')}
            />
          </div>
          <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-white/5">
            <Button variant="ghost" type="button" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={createMutation.isPending} glow>
              Save Shift
            </Button>
          </div>
        </form>
      </Modal>

      {/* EDIT MODAL */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Modify Shift Configuration">
        <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4 text-left">
          <Input
            label="Shift Name"
            placeholder="e.g. Evening Shift (B)"
            error={errors.name?.message}
            {...register('name')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Time (HH:MM)"
              type="text"
              placeholder="16:00"
              error={errors.start_time?.message}
              {...register('start_time')}
            />
            <Input
              label="End Time (HH:MM)"
              type="text"
              placeholder="00:00"
              error={errors.end_time?.message}
              {...register('end_time')}
            />
            <Input
              label="Late Arrival Boundary (HH:MM)"
              type="text"
              placeholder="16:15"
              error={errors.late_after?.message}
              {...register('late_after')}
            />
            <Input
              label="Overtime Boundary (HH:MM)"
              type="text"
              placeholder="00:30"
              error={errors.overtime_after?.message}
              {...register('overtime_after')}
            />
          </div>
          <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-white/5">
            <Button variant="ghost" type="button" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={updateMutation.isPending} glow>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* CONFIRM DELETE MODAL */}
      <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title="Delete Work Shift">
        {selectedShift && (
          <div className="space-y-4 text-left">
            <p className="text-sm text-slate-300">
              Are you sure you want to delete <span className="font-bold text-white">{selectedShift.name}</span>?
              This will remove the shift configuration permanently.
            </p>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
              <Button variant="ghost" onClick={() => setIsDeleteOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => deleteMutation.mutate(selectedShift.id)} loading={deleteMutation.isPending}>
                Delete Shift
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
