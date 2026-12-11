import { Outlet } from 'react-router-dom';

/** Tool documentation stays inside PublicShell; this route wrapper only adds topbar clearance. */
const DocsShell: React.FC = () => (
  <div id="docs-main" className="min-h-dvh w-full bg-canvas pb-16 pt-[calc(var(--app-topbar-h,4rem)+env(safe-area-inset-top))]">
    <Outlet />
  </div>
);

export default DocsShell;
