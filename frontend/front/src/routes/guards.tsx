import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

export const ProtectedRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="relative">
          <div className="h-16 w-16 rounded-full border-t-2 border-b-2 border-blue-500 animate-spin"></div>
          <div className="absolute top-0 left-0 h-16 w-16 rounded-full border-l-2 border-r-2 border-cyan-400 animate-ping opacity-25"></div>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

interface RoleRouteProps {
  allowedRoles: Array<'Admin' | 'HR' | 'Employee'>;
}

export const RoleRoute: React.FC<RoleRouteProps> = ({ allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const hasRole = allowedRoles.includes(user.role);

  if (!hasRole) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="glass-panel max-w-md w-full p-8 rounded-2xl text-center border border-red-500/20">
          <div className="mx-auto w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center justify-center mb-6">
            <ShieldAlert className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold font-display text-white mb-2">Access Denied</h1>
          <p className="text-slate-400 text-sm mb-6">
            Your account role (<span className="text-red-400 font-semibold">{user.role}</span>) does not have sufficient permissions to view this dashboard page.
          </p>
          <button
            onClick={() => window.history.back()}
            className="w-full py-2.5 px-4 bg-slate-900 border border-slate-800 hover:bg-slate-800 transition rounded-xl text-white text-sm font-medium cursor-pointer"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
