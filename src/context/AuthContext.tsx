import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Profile, UserRole } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  isSupabaseReady: boolean;
  isPreviewSession: boolean;
  signUpWithEmail: (params: {
    email: string;
    password: string;
    fullName: string;
    username: string;
    role: 'user' | 'developer' | 'company';
    companyName?: string;
  }) => Promise<{ error: string | null; needsEmailVerification?: boolean }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signInPreviewDemo: (role?: UserRole) => void;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  updateProfile: (updates: Partial<Pick<Profile, 'full_name' | 'username' | 'bio' | 'company_name' | 'website'>>) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const PREVIEW_USER_STORAGE_KEY = 'improvex2_preview_profile';

const DEFAULT_PREVIEW_PROFILES: Record<UserRole, Profile> = {
  user: {
    id: 'user-aria',
    username: 'ariavector',
    full_name: 'Aria Chen',
    bio: 'Staff UX Researcher & community contributor in Local Preview Mode.',
    role: 'user',
    reputation_points: 2840,
    created_at: '2025-11-12T08:00:00Z',
  },
  developer: {
    id: 'user-dev-studio',
    username: 'novalabs_eng',
    full_name: 'NovaLabs Product Team',
    bio: 'Independent software team reviewing requirements and offering demo credits.',
    role: 'developer',
    reputation_points: 3120,
    company_name: 'NovaLabs Studio',
    website: 'https://novalabs.example.com',
    created_at: '2025-10-20T14:00:00Z',
  },
  company: {
    id: 'user-dev-studio',
    username: 'novalabs_eng',
    full_name: 'NovaLabs Product Team',
    bio: 'Verified company workspace reviewing product feedback.',
    role: 'company',
    reputation_points: 3120,
    company_name: 'NovaLabs Studio',
    website: 'https://novalabs.example.com',
    created_at: '2025-10-20T14:00:00Z',
  },
  admin: {
    id: 'user-admin-demo',
    username: 'improvex_mod',
    full_name: 'Moderation Lead (Preview)',
    bio: 'Local preview moderator account for testing admin workflows.',
    role: 'admin',
    reputation_points: 5000,
    created_at: '2025-09-01T00:00:00Z',
  },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPreviewSession, setIsPreviewSession] = useState(false);

  const fetchSupabaseProfile = useCallback(async (authUser: User) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (!error && data) {
      setProfile(data as Profile);
      return;
    }

    // Fallback constructed from user metadata while trigger finishes
    const meta = authUser.user_metadata || {};
    setProfile({
      id: authUser.id,
      username: meta.username || authUser.email?.split('@')[0] || 'contributor',
      full_name: meta.full_name || meta.name || authUser.email?.split('@')[0] || 'Contributor',
      avatar_url: meta.avatar_url || null,
      role: (meta.role as UserRole) || 'user',
      reputation_points: 0,
      company_name: meta.company_name || null,
      created_at: authUser.created_at,
    });
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const saved = localStorage.getItem(PREVIEW_USER_STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as Profile;
          setProfile(parsed);
          setIsPreviewSession(true);
        } catch {
          localStorage.removeItem(PREVIEW_USER_STORAGE_KEY);
        }
      }
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        fetchSupabaseProfile(data.session.user).finally(() => {
          if (mounted) setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        fetchSupabaseProfile(nextSession.user);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [fetchSupabaseProfile]);

  const signUpWithEmail: AuthContextValue['signUpWithEmail'] = async ({
    email,
    password,
    fullName,
    username,
    role,
    companyName,
  }) => {
    if (!supabase) {
      return {
        error:
          'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env, or use Preview Mode.',
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: fullName,
          username,
          role,
          company_name: companyName || null,
        },
      },
    });

    if (error) {
      return { error: error.message };
    }

    return {
      error: null,
      needsEmailVerification: Boolean(data.user && !data.session),
    };
  };

  const signInWithEmail: AuthContextValue['signInWithEmail'] = async (email, password) => {
    if (!supabase) {
      return {
        error:
          'Supabase is not configured yet. Configure .env or click "Continue in Local Preview" below.',
      };
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  };

  const signInWithGoogle: AuthContextValue['signInWithGoogle'] = async () => {
    if (!supabase) {
      return {
        error:
          'Supabase is not configured yet. Configure .env and Google Cloud OAuth credentials first.',
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    return { error: error ? error.message : null };
  };

  const signInPreviewDemo = (role: UserRole = 'user') => {
    const demoProfile = DEFAULT_PREVIEW_PROFILES[role];
    localStorage.setItem(PREVIEW_USER_STORAGE_KEY, JSON.stringify(demoProfile));
    setProfile(demoProfile);
    setIsPreviewSession(true);
  };

  const sendPasswordReset: AuthContextValue['sendPasswordReset'] = async (email) => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet. Password reset requires a live Supabase project.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error ? error.message : null };
  };

  const updatePassword: AuthContextValue['updatePassword'] = async (newPassword) => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error ? error.message : null };
  };

  const updateProfile: AuthContextValue['updateProfile'] = async (updates) => {
    if (!profile) return { error: 'Not signed in.' };

    if (!supabase || isPreviewSession) {
      const updated = { ...profile, ...updates, updated_at: new Date().toISOString() };
      setProfile(updated);
      localStorage.setItem(PREVIEW_USER_STORAGE_KEY, JSON.stringify(updated));
      return { error: null };
    }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', profile.id);

    if (error) return { error: error.message };
    setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
    return { error: null };
  };

  const signOut = async () => {
    if (supabase && !isPreviewSession) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(PREVIEW_USER_STORAGE_KEY);
    setSession(null);
    setUser(null);
    setProfile(null);
    setIsPreviewSession(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        isSupabaseReady: isSupabaseConfigured,
        isPreviewSession,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle,
        signInPreviewDemo,
        sendPasswordReset,
        updatePassword,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
