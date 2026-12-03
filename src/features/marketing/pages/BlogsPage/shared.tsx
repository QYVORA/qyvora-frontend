import React from 'react';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import { Terminal } from '@/shared/components/blog/Terminal';
import { Card } from '@/shared/components/ui/Card';

export const Section = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-20 md:mb-28 last:mb-0">
    {children}
  </div>
);

export { Heading, SubHeading } from '@/shared/components/courses/markdown/typography';

export const Body = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm md:text-base text-text-secondary font-mono leading-[2] md:leading-[2.2] mb-6 md:mb-8 last:mb-0">
    {children}
  </p>
);

export const Highlight = ({ children }: { children: React.ReactNode }) => (
  <span className="text-accent font-bold">{children}</span>
);

export const TerminalBlock = ({ code, title = 'terminal' }: { code: string; title?: string }) => (
  <Terminal code={code} title={title} />
);

export const PhaseCard = ({ icon: Icon, name, desc }: { icon: React.ElementType; name: string; desc: string }) => (
  <Card className="flex items-start gap-4 p-5 md:p-6 hover:border-accent/50">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-bg-elevated">
      <Icon size={20} className="text-accent" />
    </div>
    <div className="min-w-0">
      <div className="mb-1 text-sm font-bold uppercase tracking-wider text-text-primary">{name}</div>
      <div className="break-words text-xs font-mono leading-relaxed text-text-secondary">{desc}</div>
    </div>
  </Card>
);

export const FeatureCard = ({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) => (
  <Card className="p-6 md:p-7">
    <div className="flex items-start gap-4">
      <Icon size={24} className="mt-1 shrink-0 text-accent" />
      <div className="min-w-0">
        <h3 className="mb-2 break-words text-base md:text-lg font-bold uppercase tracking-wider text-text-primary md:mb-3">{title}</h3>
        <p className="text-xs md:text-sm font-mono text-text-secondary leading-[2] md:leading-[2.2]">
          {desc}
        </p>
      </div>
    </div>
  </Card>
);

export const BulletList = ({ items }: { items: { icon: React.ReactNode; text: React.ReactNode }[] }) => (
  <ul className="space-y-4 md:space-y-5 my-8 md:my-10 text-sm md:text-base font-mono text-text-secondary leading-[2] md:leading-[2.2]">
    {(items).map((item, i) => (
      <li key={i} className="flex items-start gap-3 md:gap-4">
        <span className="mt-0.5 shrink-0">{item.icon}</span>
        <span className="min-w-0">{item.text}</span>
      </li>
    ))}
  </ul>
);

export const CTA = ({ title, desc, href, label }: { title: string; desc: string; href: string; label: string }) => (
  <FinalCtaCard title={title} description={desc} primaryLabel={label} primaryHref={href} />
);

export const Divider = () => (
  <div className="w-full my-16 md:my-24" aria-hidden="true" />
);

export const InlineDiagram = ({ children }: { children: React.ReactNode }) => (
  <Card className="relative my-10 overflow-hidden p-4 sm:p-6 md:my-12 md:p-8 lg:p-10">
    <div className="relative flex w-full items-center justify-center">
      {children}
    </div>
  </Card>
);
