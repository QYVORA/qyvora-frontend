import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Bell,
  BookOpen,
  LayoutDashboard,
  LogOut,
  Maximize,
  Minimize,
  Settings,
  Sun,
  Moon,
  User,
} from 'lucide-react';
import { useAuth } from '@/core/contexts/AuthContext';
import { useToast } from '@/core/contexts/ToastContext';
import { useFullscreen } from '@/shared/hooks/useFullscreen';
import { LIGHT_THEME_ENABLED, useThemeContext } from '@/core/contexts/ThemeContext';
import request from '@/core/services/request';
import { cn } from '@/shared/utils/cn';
import {
  Avatar,
  Badge,
  DropdownChevron,
  Menu,
  MenuItem,
  MenuSeparator,
} from '@/shared/components/ui';
import { formatCompact } from '@/shared/utils/formatCompact';

export interface AvatarMenuStats {
  streakDays: number;
  cp: number;
  rank: string;
}

interface AvatarMenuProps {
  unread?: number;
  stats?: AvatarMenuStats;
}

/**
 * AvatarMenu — the signed-in account menu shared by public and app topbars.
 * Reads identity from `useAuth()` only; stats are passed in by the shell that
 * already fetched them. "Dashboard" appears only when off the dashboard.
 */
const AvatarMenu: React.FC<AvatarMenuProps> = ({ unread = 0, stats }) => {
  const { user, logout } = useAuth();
  const { addToast, clearToasts } = useToast();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const { theme, setMode } = useThemeContext();

  const handleThemeToggle = () => {
    const next: 'dark' | 'light' = theme === 'dark' ? 'light' : 'dark';
    setMode(next);
    // Persist the quick toggle so it survives a reload instead of being
    // overwritten by the saved preference on next boot.
    void request
      .put('/profile/preferences', { display: { theme: next } })
      .catch(() => {});
  };

  if (!user) return null;

  const userDisplayName = user.username || user.email || 'User';
  const showDashboard = !pathname.startsWith('/dashboard');

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    clearToasts();
    addToast('Signed out successfully.', 'info');
    navigate('/login');
  };

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        data-menu-trigger
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className={cn(
          'relative flex h-12 items-center gap-1.5 rounded-md border border-transparent pl-1.5 pr-2 transition-colors hover:border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          open && 'border-border text-text-primary',
        )}
      >
        <span className="relative shrink-0">
          <Avatar name={userDisplayName} size={40} />
          {unread > 0 && (
            <span
              className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-canvas bg-accent"
              aria-label={`${unread} unread notifications`}
            />
          )}
        </span>
        <DropdownChevron open={open} />
      </button>

      <Menu
        open={open}
        onClose={() => setOpen(false)}
        className="w-[280px] max-w-[calc(100vw-1rem)]"
        labelledBy="avatar-menu-label"
        portal
        anchorRef={triggerRef}
        align="end"
      >
        <div id="avatar-menu-label" className="px-3 pb-3 pt-2">
          <div className="flex items-center gap-3">
            <Avatar name={userDisplayName} size={40} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium text-text-primary">{userDisplayName}</p>
              <p className="truncate text-sm text-text-muted">{user.email}</p>
            </div>
            {stats?.rank && <Badge variant="accent" pill>{stats.rank}</Badge>}
          </div>
          {stats && (
            <dl className="mt-3 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2 border-t border-border-subtle pt-3">
              <div className="text-center min-w-0">
                <dd className="truncate text-base font-medium tabular-nums text-text-primary">{stats.streakDays}</dd>
                <dt className="truncate text-xs text-text-muted">Day streak</dt>
              </div>
              <div className="text-center min-w-0">
                <dd className="truncate text-base font-medium tabular-nums text-text-primary">{formatCompact(stats.cp)}</dd>
                <dt className="truncate text-xs text-text-muted">CP</dt>
              </div>
            </dl>
          )}
        </div>
        <MenuSeparator />
        <MenuItem icon={<User />} to="/dashboard/profile" onClick={() => setOpen(false)}>
          View profile
        </MenuItem>
        {showDashboard && (
          <MenuItem icon={<LayoutDashboard />} to="/dashboard" onClick={() => setOpen(false)}>
            Dashboard
          </MenuItem>
        )}
        <MenuItem
          icon={<Bell />}
          to="/dashboard/notifications"
          onClick={() => setOpen(false)}
          trailing={unread > 0 ? unread : undefined}
        >
          Notifications
        </MenuItem>
        <MenuItem icon={<Settings />} to="/dashboard/settings" onClick={() => setOpen(false)}>
          Settings
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={<BadgeCheck />} to="/dashboard/certificates" onClick={() => setOpen(false)}>
          Certificates
        </MenuItem>
        <MenuItem icon={<BookOpen />} to="/dashboard/marketplace" onClick={() => setOpen(false)}>
          Marketplace
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={isFullscreen ? <Minimize /> : <Maximize />} onClick={toggleFullscreen}>
          {isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        </MenuItem>
        {LIGHT_THEME_ENABLED && (
          <MenuItem icon={theme === 'dark' ? <Sun /> : <Moon />} onClick={handleThemeToggle}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </MenuItem>
        )}
        <MenuSeparator />
        <MenuItem icon={<LogOut />} danger onClick={handleLogout}>
          Log out
        </MenuItem>
      </Menu>
    </div>
  );
};

export default AvatarMenu;
