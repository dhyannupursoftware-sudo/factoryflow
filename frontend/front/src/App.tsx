import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Route Guards & Layouts
import { ProtectedRoute, RoleRoute } from './routes/guards';
import { AdminLayout } from './layouts/AdminLayout';
import { EmployeeLayout } from './layouts/EmployeeLayout';

// Public Guest Page
import { Login } from './pages/Login';
import { Register } from './pages/Register';

// Admin Pages
import { Dashboard } from './pages/Dashboard';
import { Employees } from './pages/Employees';
import { Shifts } from './pages/Shifts';
import { Attendance } from './pages/Attendance';
import { Leaves } from './pages/Leaves';
import { Payrolls } from './pages/Payrolls';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

// Employee Self Panel Pages
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { MyAttendance } from './pages/MyAttendance';
import { MyLeaves } from './pages/MyLeaves';
import { MyPayroll } from './pages/MyPayroll';
import { MyProfile } from './pages/MyProfile';

// Create React Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Guest Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Routes Wrapper */}
              <Route element={<ProtectedRoute />}>
                
                {/* Admin & HR Dashboard Routes */}
                <Route element={<RoleRoute allowedRoles={['Admin', 'HR']} />}>
                  <Route element={<AdminLayout />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/employees" element={<Employees />} />
                    <Route path="/shifts" element={<Shifts />} />
                    <Route path="/attendance" element={<Attendance />} />
                    <Route path="/leaves" element={<Leaves />} />
                    <Route path="/payrolls" element={<Payrolls />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/settings" element={<Settings />} />
                  </Route>
                </Route>

                {/* Employee Self Panel Routes */}
                <Route element={<RoleRoute allowedRoles={['Employee', 'Admin', 'HR']} />}>
                  <Route element={<EmployeeLayout />}>
                    <Route path="/employee-panel" element={<EmployeeDashboard />} />
                    <Route path="/my-attendance" element={<MyAttendance />} />
                    <Route path="/my-leaves" element={<MyLeaves />} />
                    <Route path="/my-payroll" element={<MyPayroll />} />
                    <Route path="/my-profile" element={<MyProfile />} />
                  </Route>
                </Route>

              </Route>

              {/* Fallback redirect */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;

