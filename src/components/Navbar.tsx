import React, { useState } from 'react';
import {
  Bell,
  ChevronDown,
  Code2,
  Coins,
  Compass,
  Flame,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldAlert,
  User,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { cn } from '../utils/formatters';

export const Navbar: React.FC = () => {
  const { profile, signOut, isPreviewSession } = useAuth();
  const { notifications } = useData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = profile
    ? notifications.filter((n) => n.user_id === profile.id && !n.is_read).length
    : 0;

  const navLinks = [
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/requirements?sort=trending', label: 'Trending', icon: Flame },
    { to: '/developer', label: 'Developers', icon: Code2 },
    { to: '/rewards', label: 'Rewards', icon: Coins },
    { to: '/about', label: 'About', icon: Info },
  ];

  const handleSignOut = async () => {
    await signOut();
    setMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050511]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap">
          <img
            src="/assets/logo.svg"
            alt="ImproveX 2.0"
            className="h-9 w-9 rounded-xl transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              Improve<span className="text-fuchsia-400">X</span>{' '}
              <span className="rounded-md bg-violet-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                2.0
              </span>
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white',
                )
              }
            >
              <item.icon className="h-4 w-4 text-violet-400" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Auth / User Controls */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {profile ? (
            <>
              <Link
                to="/dashboard/notifications"
                className="relative rounded-xl border border-white/10 bg-white/[0.03] p-2 text-slate-300 transition hover:border-violet-500/40 hover:text-white"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm font-medium text-white transition hover:border-violet-400/50"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-pink-600 text-xs font-bold">
                    {profile.full_name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="max-w-[120px] truncate">{profile.full_name}</span>
                  {isPreviewSession && (
                    <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] text-cyan-300">
                      Preview
                    </span>
                  )}
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="glass-panel absolute right-0 mt-2 w-60 rounded-2xl p-2 shadow-2xl"
                  >
                    <div className="border-b border-white/10 px-3 py-2">
                      <p className="truncate text-sm font-semibold text-white">
                        {profile.full_name}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        @{profile.username} • {profile.role}
                      </p>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <Link
                        to="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
                      >
                        <LayoutDashboard className="h-4 w-4 text-violet-400" />
                        User Dashboard
                      </Link>
                      {(profile.role === 'developer' ||
                        profile.role === 'company' ||
                        profile.role === 'admin') && (
                        <Link
                          to="/developer"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
                        >
                          <Code2 className="h-4 w-4 text-cyan-400" />
                          Developer Console
                        </Link>
                      )}
                      {profile.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
                        >
                          <ShieldAlert className="h-4 w-4 text-amber-400" />
                          Moderation Admin
                        </Link>
                      )}
                      <Link
                        to="/dashboard/settings"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
                      >
                        <User className="h-4 w-4 text-pink-400" />
                        Profile Settings
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-rose-300 hover:bg-rose-500/10"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/5 hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="whitespace-nowrap rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:brightness-110"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-xl border border-white/10 p-2 text-slate-200 lg:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#070817] px-4 py-4 lg:hidden">
          <div className="space-y-1">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                <item.icon className="h-4 w-4 text-violet-400" />
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 border-t border-white/10 pt-4">
            {profile ? (
              <div className="space-y-2">
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl bg-white/5 px-3 py-2.5 text-sm font-semibold text-white"
                >
                  Dashboard ({profile.full_name})
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full rounded-xl border border-rose-500/30 px-3 py-2 text-sm text-rose-300"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-white/15 px-3 py-2.5 text-center text-sm font-medium text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 px-3 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
