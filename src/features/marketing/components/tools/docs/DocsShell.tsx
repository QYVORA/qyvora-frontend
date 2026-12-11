import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import DocsMobileNav from '@/features/marketing/components/tools/docs/DocsMobileNav';
import DocsSidebar from '@/features/marketing/components/tools/docs/DocsSidebar';

const STORAGE_KEY = 'qyvora:docs-rail-collapsed';

const readCollapsed = (): boolean => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

/**
 * DocsShell — the shell for tool documentation routes.
 *
 * Tool-doc navigation is specialized to the documentation collection, while
 * the parent PublicShell provides the site-wide topbar, footer, and global
 * overlays. The desktop rail and mobile menu are feature-owned and share the
 * same tool registry and visual tokens as the rest of the public site.
 */
const DocsShell: React.FC = () => {
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const toggleCollapsed = () =>
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? '1' : '');
      } catch {
        // Storage unavailable (private mode) — state stays in memory.
      }
      return next;
    });

  return (
    <div className="min-h-dvh w-full bg-canvas">
      <DocsSidebar collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
      <DocsMobileNav />

      <div
        id="docs-main"
        className={[
          'w-full pb-16 pt-[calc(var(--app-topbar-h,4rem)+env(safe-area-inset-top))]',
          'transition-[padding-left] duration-[var(--dur-base)] ease-[var(--ease-smooth)]',
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-[264px]',
        ].join(' ')}
      >
        <Outlet />
      </div>
    </div>
  );
};

export default DocsShell;
