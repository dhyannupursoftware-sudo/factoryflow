import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Logo from '../components/ui/Logo';
import {
  LayoutDashboard,
  CalendarDays,
  CircleDollarSign,
  LogOut,
  Menu,
  X,
  User,
  ChevronDown,
  ShieldCheck
} from 'lucide-react';

export const EmployeeLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const menuItems = [
    { name: 'Self Panel', path: '/employee-panel', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'My Attendance', path: '/my-attendance', icon: <CalendarDays className="w-5 h-5" /> },
    { name: 'My Leaves', path: '/my-leaves', icon: <CalendarDays className="w-5 h-5" /> },
    { name: 'My Payroll', path: '/my-payroll', icon: <CircleDollarSign className="w-5 h-5" /> },
    { name: 'My Profile', path: '/my-profile', icon: <User className="w-5 h-5" /> },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully.');
      navigate('/login');
    } catch (err) {
      toast.error('Logout failed.');
    }
  };

  const getPageTitle = () => {
    const activeItem = menuItems.find(item => item.path === location.pathname);
    return activeItem ? activeItem.name : 'Employee Dashboard';
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-white/5 bg-slate-900/50 backdrop-blur-xl shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-white/5">
          <Link to="/employee-panel" className="flex items-center gap-2.5">
            <Logo size={28} />
            <span className="font-display font-bold text-lg text-white tracking-wide">
              Factory<span className="text-cyan-400">Flow</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition duration-200 ${
                  isActive
                    ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/15'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5 bg-slate-950/40">
          <div className="flex items-center gap-3 px-2 py-1">
            {user?.employee?.photo ? (
              <img
                src={user.employee.photo}
                alt={user.name}
                className="w-10 h-10 rounded-xl object-cover border border-white/10"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center font-semibold text-white">
                {user?.name.charAt(0)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.employee?.employee_code || user?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Sidebar - Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative flex flex-col w-64 bg-slate-900 border-r border-white/5 p-4 animate-fade-in-right">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
              <Link to="/employee-panel" className="flex items-center gap-2">
                <span className="font-display font-bold text-lg text-white">
                  Factory<span className="text-cyan-400">Flow</span>
                </span>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1.5">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition ${
                      isActive ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 flex items-center justify-between px-6 border-b border-white/5 bg-slate-900/20 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold font-display text-white hidden md:block">
              {getPageTitle()}
            </h1>
          </div>

          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/5 bg-slate-900/35 hover:bg-slate-900/65 transition cursor-pointer"
            >
              {user?.employee?.photo ? (
                <img
                  src={user.employee.photo}
                  alt={user.name}
                  className="w-6 h-6 rounded-lg object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-lg bg-cyan-600/20 flex items-center justify-center font-bold text-cyan-400 text-xs">
                  {user?.name.charAt(0)}
                </div>
              )}
              <span className="text-sm font-medium text-slate-200 hidden sm:block">{user?.name}</span>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                <div className="absolute right-0 mt-2.5 w-56 rounded-2xl border border-white/5 bg-slate-900 p-2 shadow-2xl z-50">
                  <div className="px-3.5 py-2.5 border-b border-white/5 mb-1.5">
                    <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                    <p className="text-xs text-slate-400 truncate">{user?.employee?.employee_code || user?.email}</p>
                    <div className="flex items-center gap-1.5 mt-2 text-[10px] uppercase font-bold tracking-wider text-cyan-400">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Employee Portal
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-rose-400 hover:bg-rose-500/10 rounded-xl text-sm font-medium transition text-left cursor-pointer"
                  >
                    <LogOut className="w-4.5 h-4.5" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
