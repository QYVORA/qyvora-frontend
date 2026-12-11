import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BookOpen, Library, Menu } from 'lucide-react';
import { getToolByPath, TOOLS, TOOL_DOMAIN_LABELS, TOOL_DOMAIN_ORDER } from '@/features/marketing/data/tools/registry';
import { getToolDoc } from '@/features/marketing/data/tools';
import Button from '@/shared/components/ui/Button';
import MobileMenu from '@/shared/components/layout/MobileMenu';
import type { NavItem } from '@/shared/components/layout/SiteTopbar';
import { PUBLIC_ROUTES } from '@/shared/config/routes';

/** In-content tool navigation for mobile; the global public topbar remains shared. */
const DocsMobileNav: React.FC = () => {
  const location = useLocation();
  const activeTool = getToolByPath(location.pathname);
  const activeDoc = activeTool ? getToolDoc(activeTool.slug) : undefined;
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems: NavItem[] = [{
    key: 'docs-home',
    label: 'Documentation home',
    to: PUBLIC_ROUTES.docs,
    icon: BookOpen,
  }, ...TOOL_DOMAIN_ORDER.map((domain) => ({
    key: domain,
    label: TOOL_DOMAIN_LABELS[domain],
    icon: Library,
    children: TOOLS.filter((tool) => tool.domain === domain).map((tool) => ({
      label: tool.displayName,
      to: tool.path,
      icon: BookOpen,
      ...(tool.slug === activeTool?.slug && activeDoc?.sections.length
        ? {
            children: activeDoc.sections.map((section) => ({
              label: section.title,
              to: `${tool.path}#${section.id}`,
              icon: BookOpen,
            })),
          }
        : {}),
    })),
  })).filter((item) => item.children.length > 0)];

  const isDomainActive = (item: NavItem, pathname: string) =>
    TOOLS.some((tool) => tool.domain === item.key && tool.path === pathname);

  return (
    <div className="px-[var(--app-gutter,12px)] py-3 lg:hidden">
      <Button
        variant="secondary"
        icon={<Menu className="h-4 w-4" aria-hidden="true" />}
        onClick={() => setMenuOpen(true)}
        aria-expanded={menuOpen}
        aria-label="Browse documentation"
      >
        {activeTool ? `Browse docs · ${activeTool.displayName}` : 'Browse tool documentation'}
      </Button>
      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        items={menuItems}
        title="Documentation"
        variant="fullscreen"
        activeMatcher={isDomainActive}
      />
    </div>
  );
};

export default DocsMobileNav;
