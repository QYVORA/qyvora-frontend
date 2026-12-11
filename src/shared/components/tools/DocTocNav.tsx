import React, { useEffect, useState } from 'react';
import { cn } from '@/shared/utils/cn';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
export interface DocTocSectionItem {
  id: string;
  label: string;
}

interface DocTocNavProps {
  sections: DocTocSectionItem[];
}

const DocTocNav: React.FC<DocTocNavProps> = ({ sections }) => {
  const prefersReduced = useReducedMotion();
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    if (!sections.length) return;
    let raf = 0;
    const offset = 96;
    const update = () => {
      let current = sections[0].id;
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = section.id;
        }
      }
      setActiveId(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [sections]);

  const jumpTo = (id: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setActiveId(id);
    const target = document.getElementById(id);
    if (!target) return;
    window.history.replaceState(null, '', `#${id}`);
    target.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  if (!sections.length) return null;

  return (
    <nav aria-label="On this page" className="mt-8">
      <ul className="flex flex-wrap gap-2">
        {sections.map((section) => (
          <li key={section.id} className="flex">
            <a
              href={`#${section.id}`}
              onClick={jumpTo(section.id)}
              aria-current={activeId === section.id ? 'true' : undefined}
              className={cn(
                'inline-flex min-h-[48px] max-w-full items-center rounded-md border px-4 py-2 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                activeId === section.id
                  ? 'border-accent text-accent'
                  : 'border-border-subtle bg-canvas text-text-secondary hover:border-accent hover:text-text-primary',
              )}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default DocTocNav;
