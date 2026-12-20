import React from 'react';
import {
  Bell,
  Bookmark,
  Bug,
  Coins,
  LayoutDashboard,
  Lightbulb,
  MessageSquareHeart,
  Settings,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { cn } from '../utils/formatters';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { profile } = useAuth();
  const { notifications } = useData();
  const unread = profile
    ? notifications.filter((n) => n.user_id === profile.id && !n.is_read).length
    : 0;

  const links = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/bugs', label: 'My Bug Reports', icon: Bug },
    { to: '/dashboard/reviews', label: 'My Reviews', icon: MessageSquareHeart },
    { to: '/dashboard/requirements', label: 'My Requirements', icon: Lightbulb },
    { to: '/dashboard/saved', label: 'Saved Ideas', icon: Bookmark },
    { to: '/dashboard/notifications', label: 'Notifications', icon: Bell, badge: unread },
    { to: '/dashboard/rewards', label: 'Reward History', icon: Coins },
    { to: '/dashboard/settings', label: 'Profile Settings', icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="glass-panel sticky top-24 rounded-3xl p-4">
            <div className="mb-4 flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 font-display text-sm font-extrabold text-white">
                {profile?.full_name.slice(0, 2).toUpperCase() || 'IX'}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-white">
                  {profile?.full_name}
                </p>
                <p className="truncate text-xs text-slate-400">
                  @{profile?.username} • {profile?.reputation_points ?? 0} REP
                </p>
              </div>
            </div>

            <nav className="space-y-1">
              {links.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition',
                      isActive
                        ? 'bg-gradient-to-r from-violet-600/30 to-pink-600/20 text-white border border-violet-400/30'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white',
                    )
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon className="h-4 w-4 text-violet-400" />
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span className="rounded-full bg-pink-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
};
