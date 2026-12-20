import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const AuthCallbackPage: React.FC = () => {
  const { profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      navigate(profile ? '/dashboard' : '/login', { replace: true });
    }
  }, [loading, profile, navigate]);

  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4 px-4">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
      <p className="text-sm text-slate-300">Completing authentication callback...</p>
    </div>
  );
};
