import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!profile) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <h2 className="font-display text-2xl font-bold text-white">Restricted Workspace</h2>
          <p className="mt-3 text-sm text-slate-300">
            This area requires a{' '}
            <span className="font-semibold text-cyan-300">{allowedRoles.join(' / ')}</span> account.
            Your current role is <span className="font-semibold text-fuchsia-300">{profile.role}</span>.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
