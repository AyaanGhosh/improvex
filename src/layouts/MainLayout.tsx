import React from 'react';
import { Database, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { isSupabaseReady, isPreviewSession } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      {(!isSupabaseReady || isPreviewSession) && (
        <div className="border-b border-cyan-500/20 bg-gradient-to-r from-violet-950/80 via-[#0d102b] to-fuchsia-950/80 px-4 py-2 text-center text-xs text-slate-200">
          <span className="inline-flex flex-wrap items-center justify-center gap-2">
            <Database className="h-3.5 w-3.5 text-cyan-400" />
            {!isSupabaseReady ? (
              <>
                <span>
                  <strong>Supabase not configured yet:</strong> Running in Local Preview Mode (changes saved in browser storage only).
                </span>
                <Link
                  to="/setup"
                  className="inline-flex items-center gap-1 font-semibold text-cyan-300 underline decoration-cyan-400/50 underline-offset-2 hover:text-white"
                >
                  View Configuration Checklist <ExternalLink className="h-3 w-3" />
                </Link>
              </>
            ) : (
              <span>
                <strong>Local Preview Session active:</strong> Sign out to authenticate with your live Supabase project.
              </span>
            )}
          </span>
        </div>
      )}
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};
