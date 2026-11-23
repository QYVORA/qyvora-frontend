import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Bell,
  BookOpen,
  ChevronDown,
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
import { Avatar, Badge, Menu, MenuItem, MenuSeparator } from '@/shared/components/ui';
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

const MENU_GAP_PX = 8;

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
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number } | null>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const { mode, toggleTheme } = useThemeContext();

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    if (!trigger || !menu) return;
    const triggerRect = trigger.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const topbar = trigger.closest('header');
    const topbarBottom = topbar?.getBoundingClientRect().bottom ?? triggerRect.bottom;
    const gutter = 8;
    const width = menuRect.width || 280;
    const height = menuRect.height || 320;
    const maxRight = Math.max(gutter, window.innerWidth - width - gutter);
    const desiredRight = window.innerWidth - triggerRect.right;
    const right = Math.min(Math.max(gutter, desiredRight), maxRight);
    const below = topbarBottom + MENU_GAP_PX;
    const above = triggerRect.top - height - MENU_GAP_PX;
    const top = below + height > window.innerHeight - gutter && above >= gutter
      ? above
      : Math.max(gutter, Math.min(below, window.innerHeight - height - gutter));
    setMenuPosition({ top, right });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setMenuPosition(null);
      return undefined;
    }
    updatePosition();
    const frame = requestAnimationFrame(updatePosition);
    const menu = menuRef.current;
    const observer = menu && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updatePosition) : null;
    if (menu && observer) observer.observe(menu);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('fullscreenchange', updatePosition);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('fullscreenchange', updatePosition);
    };
  }, [open, isFullscreen, updatePosition]);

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
        className="relative flex h-14 items-center gap-2 rounded-md pl-1.5 pr-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Avatar name={userDisplayName} size={40} />
        <ChevronDown
          className={`h-[18px] w-[18px] text-text-muted transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
        {unread > 0 && (
          <span
            className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-canvas bg-accent"
            aria-label={`${unread} unread notifications`}
          />
        )}
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-menu max-w-[calc(100vw-1rem)]"
            style={menuPosition ?? { top: -9999, right: -9999, visibility: 'hidden' }}
          >
            <Menu
              open={open}
              onClose={() => setOpen(false)}
              className="w-[280px] max-w-[calc(100vw-1rem)]"
              labelledBy="avatar-menu-label"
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
                <MenuItem icon={mode === 'dark' ? <Sun /> : <Moon />} onClick={toggleTheme}>
                  {mode === 'dark' ? 'Light mode' : 'Dark mode'}
                </MenuItem>
              )}
              <MenuSeparator />
              <MenuItem icon={<LogOut />} danger onClick={handleLogout}>
                Log out
              </MenuItem>
            </Menu>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default AvatarMenu;
