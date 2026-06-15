import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { QRCodeSVG } from 'qrcode.react';
import {
  Search,
  UserPlus,
  QrCode,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Download,
  Mail,
  Phone,
  Building2
} from 'lucide-react';

// Zod Validation Schema
const employeeSchema = z.object({
  employee_code: z.string().min(3, 'Code must be at least 3 characters'),
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  phone: z.string().optional().or(z.literal('')),
  department: z.string().min(1, 'Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  joining_date: z.string().min(1, 'Joining Date is required'),
  salary: z.string().transform((val) => parseFloat(val) || 0).refine((val) => val >= 0, 'Salary must be positive'),
  shift_id: z.string().optional().or(z.literal('')),
  status: z.enum(['Active', 'Inactive']).default('Active'),
  
  // Login Provisioning
  create_user_account: z.boolean().default(false),
  password: z.string().optional(),
  role: z.enum(['Admin', 'HR', 'Employee']).default('Employee'),
}).refine((data) => {
  if (data.create_user_account) {
    return data.password && data.password.length >= 6;
  }
  return true;
}, {
  message: 'Password must be at least 6 characters if creating an account',
  path: ['password'],
});

type EmployeeSchemaType = z.output<typeof employeeSchema>;

export const Employees: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');

  // Modals management
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isQRConfirmOpen, setIsQRConfirmOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);

  // Fetch employees
  const { data: employeesData, isLoading: loadingEmployees } = useQuery({
    queryKey: ['employees', page, search, department, status],
    queryFn: () =>
      api
        .get('/employees', {
          params: { page, search, department, status },
        })
        .then((res) => res.data),
  });

  // Fetch shifts for selection
  const { data: shifts } = useQuery({
    queryKey: ['shiftsSelect'],
    queryFn: () => api.get('/shifts').then((res) => res.data.data),
  });

  // React Hook Form
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      status: 'Active',
      create_user_account: false,
      role: 'Employee'
    }
  });

  const createUserAccountWatch = watch('create_user_account');

  // Handle image crop/upload (simulate via base64 loading)
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2000000) {
        toast.error('File too large. Maximum size is 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoBase64(reader.result as string);
        setValue('photo', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: EmployeeSchemaType) => api.post('/employees', data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setIsAddOpen(false);
      reset();
      setPhotoBase64(null);
      toast.success(res.data.message || 'Employee created successfully.');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to create employee.';
      toast.error(msg);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: EmployeeSchemaType }) =>
      api.put(`/employees/${id}`, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setIsEditOpen(false);
      reset();
      setPhotoBase64(null);
      toast.success(res.data.message || 'Employee updated successfully.');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to update employee.';
      toast.error(msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/employees/${id}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setIsDeleteOpen(false);
      toast.success(res.data.message || 'Employee deleted successfully.');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to delete employee.';
      toast.error(msg);
    },
  });

  const onAddSubmit = (data: any) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data: any) => {
    if (selectedEmployee) {
      updateMutation.mutate({ id: selectedEmployee.id, data });
    }
  };

  const triggerEdit = (employee: any) => {
    setSelectedEmployee(employee);
    setPhotoBase64(employee.photo || null);
    reset({
      employee_code: employee.employee_code,
      name: employee.name,
      email: employee.email,
      phone: employee.phone || '',
      department: employee.department,
      designation: employee.designation,
      joining_date: employee.joining_date,
      salary: String(employee.salary),
      shift_id: employee.shift_id ? String(employee.shift_id) : '',
      status: employee.status,
      create_user_account: false, // Don't provision user again on update
    });
    setIsEditOpen(true);
  };

  const triggerDelete = (employee: any) => {
    setSelectedEmployee(employee);
    setIsDeleteOpen(true);
  };

  const triggerQR = (employee: any) => {
    setSelectedEmployee(employee);
    setIsQRConfirmOpen(true);
  };

  const downloadQR = () => {
    const svgElement = document.getElementById('qr-svg');
    if (!svgElement) return;
    
    const svgString = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = 300;
      canvas.height = 300;
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 300, 300);
        ctx.drawImage(img, 0, 0);
        
        const a = document.createElement('a');
        a.download = `QR_${selectedEmployee.employee_code}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
      }
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgString);
  };

  // Departments List
  const departments = ['Assembly Line', 'Packaging', 'Quality Assurance', 'Maintenance', 'Warehouse', 'HR', 'Admin'];

  // Table Columns
  const tableColumns = [
    {
      header: 'Employee',
      accessor: (emp: any) => (
        <div className="flex items-center gap-3">
          {emp.photo ? (
            <img src={emp.photo} alt={emp.name} className="w-10 h-10 rounded-xl object-cover border border-white/5" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-slate-350">
              {emp.name.charAt(0)}
            </div>
          )}
          <div>
            <span className="block font-bold text-white leading-tight">{emp.name}</span>
            <span className="block text-slate-400 text-xs mt-0.5">{emp.designation}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Department',
      accessor: (emp: any) => (
        <span className="flex items-center gap-1.5 text-slate-300">
          <Building2 className="w-4 h-4 text-slate-500" />
          {emp.department}
        </span>
      ),
    },
    {
      header: 'Details',
      accessor: (emp: any) => (
        <div className="text-xs space-y-0.5 text-slate-400">
          <div className="flex items-center gap-1">
            <Mail className="w-3.5 h-3.5" />
            {emp.email}
          </div>
          <div className="flex items-center gap-1">
            <Phone className="w-3.5 h-3.5" />
            {emp.phone || 'N/A'}
          </div>
        </div>
      ),
    },
    {
      header: 'Shift & Salary',
      accessor: (emp: any) => (
        <div>
          <span className="block text-slate-200 text-xs font-semibold">
            {emp.shift?.name || 'No Shift'}
          </span>
          <span className="block text-blue-400 text-xs font-bold mt-0.5">
            ${emp.salary?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (emp: any) => (
        <Badge color={emp.status === 'Active' ? 'green' : 'red'}>
          {emp.status}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      accessor: (emp: any) => (
        <div className="flex items-center justify-end gap-2.5">
          <button
            onClick={() => triggerQR(emp)}
            title="View QR Code"
            className="p-2 bg-slate-900 border border-slate-800 text-cyan-400 hover:bg-slate-800/80 rounded-lg transition cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
          </button>
          <button
            onClick={() => triggerEdit(emp)}
            title="Edit Details"
            className="p-2 bg-slate-900 border border-slate-800 text-blue-400 hover:bg-slate-800/80 rounded-lg transition cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => triggerDelete(emp)}
            title="Delete Employee"
            className="p-2 bg-slate-900 border border-slate-800 text-rose-400 hover:bg-rose-950/20 rounded-lg transition cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Title & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Employee Force</h2>
          <p className="text-slate-400 text-xs mt-1">Configure profile files and security logins</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            reset({
              status: 'Active',
              create_user_account: false,
              role: 'Employee'
            });
            setPhotoBase64(null);
            setIsAddOpen(true);
          }}
          glow
          className="flex items-center gap-2"
        >
          <UserPlus className="w-4.5 h-4.5" />
          Add Employee
        </Button>
      </div>

      {/* Filter panel */}
      <Card className="p-4 flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 w-5 h-5 top-2.5" />
          <input
            type="text"
            placeholder="Search by name, email, or code..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full glass-input rounded-xl text-sm py-2.5 pl-11 pr-4"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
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
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </Card>

      {/* List Table */}
      <Table
        columns={tableColumns}
        data={employeesData?.data || []}
        loading={loadingEmployees}
        emptyMessage="No employees found matching filter criteria."
        pagination={
          employeesData?.meta
            ? {
                currentPage: employeesData.meta.current_page,
                lastPage: employeesData.meta.last_page,
                total: employeesData.meta.total,
                onPageChange: (newPage) => setPage(newPage),
              }
            : undefined
        }
      />

      {/* ADD EMPLOYEE MODAL */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create New Employee Profile" size="lg">
        <form onSubmit={handleSubmit(onAddSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Employee Name"
              placeholder="e.g. John Doe"
              error={errors.name?.message?.toString()}
              {...register('name')}
            />
            <Input
              label="Unique Employee Code"
              placeholder="e.g. EMP-005"
              error={errors.employee_code?.message?.toString()}
              {...register('employee_code')}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="name@company.com"
              error={errors.email?.message?.toString()}
              {...register('email')}
            />
            <Input
              label="Phone Number"
              placeholder="555-0100"
              error={errors.phone?.message?.toString()}
              {...register('phone')}
            />
            <div>
              <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
                Department
              </label>
              <select
                className="w-full glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
                {...register('department')}
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              {errors.department && (
                <span className="block text-xs text-red-400 mt-1">{errors.department.message?.toString()}</span>
              )}
            </div>
            <Input
              label="Designation"
              placeholder="e.g. Assembly Operator"
              error={errors.designation?.message?.toString()}
              {...register('designation')}
            />
            <Input
              label="Joining Date"
              type="date"
              error={errors.joining_date?.message?.toString()}
              {...register('joining_date')}
            />
            <Input
              label="Basic Monthly Salary ($)"
              type="number"
              step="0.01"
              placeholder="4200.00"
              error={errors.salary?.message?.toString()}
              {...register('salary')}
            />
            <div>
              <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
                Work Shift
              </label>
              <select
                className="w-full glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
                {...register('shift_id')}
              >
                <option value="">No Shift / Unassigned</option>
                {shifts?.map((s: any) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.name} ({s.start_time.substring(0, 5)} - {s.end_time.substring(0, 5)})
                  </option>
                ))}
              </select>
            </div>
            
            {/* Status Option */}
            <div>
              <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
                Status
              </label>
              <select
                className="w-full glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
                {...register('status')}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Photo upload section */}
          <div className="p-4 rounded-xl border border-white/5 bg-slate-900/30">
            <h4 className="text-sm font-semibold text-slate-200 mb-3.5 flex items-center gap-2">
              <ImageIcon className="w-4.5 h-4.5 text-blue-400" />
              Employee Photo
            </h4>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                {photoBase64 ? (
                   <img src={photoBase64} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-slate-500" />
                )}
              </div>
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                  id="add-photo-file"
                />
                <label
                  htmlFor="add-photo-file"
                  className="py-1.5 px-3.5 bg-slate-850 hover:bg-slate-800 border border-white/5 hover:border-white/10 text-xs text-slate-200 font-medium rounded-lg transition cursor-pointer"
                >
                  Upload Profile Avatar
                </label>
                <span className="block text-[10px] text-slate-500 mt-2">
                  JPG or PNG file. Maximum file size 2MB.
                </span>
              </div>
            </div>
          </div>

          {/* Login Credentials Provision Toggle */}
          <div className="p-4 rounded-xl border border-white/5 bg-slate-900/30 space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-0 w-4 h-4 cursor-pointer"
                {...register('create_user_account')}
              />
              <div>
                <span className="block text-sm font-semibold text-slate-200">Provision SaaS Login Credentials</span>
                <span className="block text-xs text-slate-400">Creates a User account linked to this email address</span>
              </div>
            </label>

            {createUserAccountWatch && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/5 animate-fade-in-up">
                <Input
                  label="Password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  error={errors.password?.message?.toString()}
                  {...register('password')}
                />
                <div>
                  <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
                    Login Access Role
                  </label>
                  <select
                    className="w-full glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
                    {...register('role')}
                  >
                    <option value="Employee">Employee (Self Panel only)</option>
                    <option value="HR">HR Manager</option>
                    <option value="Admin">System Admin</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Submit buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
            <Button variant="ghost" type="button" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={createMutation.isPending} glow>
              Save Employee Profile
            </Button>
          </div>
        </form>
      </Modal>

      {/* EDIT EMPLOYEE MODAL */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Update Employee Profile" size="lg">
        <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Employee Name"
              placeholder="e.g. John Doe"
              error={errors.name?.message?.toString()}
              {...register('name')}
            />
            <Input
              label="Unique Employee Code"
              placeholder="e.g. EMP-005"
              error={errors.employee_code?.message?.toString()}
              {...register('employee_code')}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="name@company.com"
              error={errors.email?.message?.toString()}
              {...register('email')}
            />
            <Input
              label="Phone Number"
              placeholder="555-0100"
              error={errors.phone?.message?.toString()}
              {...register('phone')}
            />
            <div>
              <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
                Department
              </label>
              <select
                className="w-full glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
                {...register('department')}
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              {errors.department && (
                <span className="block text-xs text-red-400 mt-1">{errors.department.message?.toString()}</span>
              )}
            </div>
            <Input
              label="Designation"
              placeholder="e.g. Assembly Operator"
              error={errors.designation?.message?.toString()}
              {...register('designation')}
            />
            <Input
              label="Joining Date"
              type="date"
              error={errors.joining_date?.message?.toString()}
              {...register('joining_date')}
            />
            <Input
              label="Basic Monthly Salary ($)"
              type="number"
              step="0.01"
              placeholder="4200.00"
              error={errors.salary?.message?.toString()}
              {...register('salary')}
            />
            <div>
              <label className="block text-slate-355 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
                Work Shift
              </label>
              <select
                className="w-full glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
                {...register('shift_id')}
              >
                <option value="">No Shift / Unassigned</option>
                {shifts?.map((s: any) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.name} ({s.start_time.substring(0, 5)} - {s.end_time.substring(0, 5)})
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-slate-355 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
                Status
              </label>
              <select
                className="w-full glass-input rounded-xl text-sm py-2.5 px-4 cursor-pointer"
                {...register('status')}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-white/5 bg-slate-900/30">
            <h4 className="text-sm font-semibold text-slate-200 mb-3.5 flex items-center gap-2">
              <ImageIcon className="w-4.5 h-4.5 text-blue-400" />
              Employee Photo
            </h4>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                {photoBase64 ? (
                   <img src={photoBase64} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-slate-500" />
                )}
              </div>
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                  id="edit-photo-file"
                />
                <label
                  htmlFor="edit-photo-file"
                  className="py-1.5 px-3.5 bg-slate-850 hover:bg-slate-800 border border-white/5 hover:border-white/10 text-xs text-slate-200 font-medium rounded-lg transition cursor-pointer"
                >
                  Change Profile Avatar
                </label>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
            <Button variant="ghost" type="button" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={updateMutation.isPending} glow>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* QR CODE POPUP */}
      <Modal isOpen={isQRConfirmOpen} onClose={() => setIsQRConfirmOpen(false)} title="Employee QR Pass Code">
        {selectedEmployee && (
          <div className="flex flex-col items-center justify-center text-center p-4">
            <div className="p-5 bg-white rounded-2xl shadow-2xl shadow-indigo-950/20 mb-6 flex items-center justify-center border border-white">
              <QRCodeSVG
                id="qr-svg"
                value={selectedEmployee.employee_code}
                size={200}
                level="H"
                includeMargin
              />
            </div>
            <h3 className="text-lg font-bold text-white font-display leading-tight">{selectedEmployee.name}</h3>
            <span className="text-slate-400 text-xs tracking-wider font-semibold uppercase mt-0.5">{selectedEmployee.designation}</span>
            <div className="mt-2.5 py-1 px-3 bg-slate-900 border border-slate-800 text-cyan-400 font-mono rounded-lg text-xs font-bold select-all">
              {selectedEmployee.employee_code}
            </div>

            <p className="text-slate-400 text-xs max-w-sm mt-5 leading-relaxed">
              Use this QR badge for automated check-in and check-out scanning in the system.
            </p>

            <div className="w-full flex items-center gap-3.5 mt-8 border-t border-white/5 pt-5">
              <Button variant="ghost" type="button" className="flex-1" onClick={() => setIsQRConfirmOpen(false)}>
                Close
              </Button>
              <Button variant="primary" type="button" className="flex-1 flex items-center justify-center gap-2" onClick={downloadQR} glow>
                <Download className="w-4 h-4" />
                Download PNG
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* CONFIRM DELETE MODAL */}
      <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title="Terminate Employee Profile">
        {selectedEmployee && (
          <div className="p-2 space-y-4">
            <p className="text-sm text-slate-350 leading-relaxed">
              Are you sure you want to terminate <span className="font-bold text-white">{selectedEmployee.name}</span>?
              This action is <span className="text-rose-400 font-semibold">permanent</span> and will immediately delete:
            </p>
            <ul className="text-xs text-slate-400 list-disc list-inside space-y-1 pl-1">
              <li>Their personal details and photo</li>
              <li>Their linked SaaS login credentials (if any)</li>
              <li>All historical attendance logs, leave requests, and payroll history</li>
            </ul>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-white/5">
              <Button variant="ghost" onClick={() => setIsDeleteOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => deleteMutation.mutate(selectedEmployee.id)} loading={deleteMutation.isPending}>
                Yes, Terminate Profile
              </Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};
