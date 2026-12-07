import React from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/shared/components/ui/Card';

export interface FaqAccordionLink {
  label: string;
  to: string;
}

export interface FaqAccordionItem {
  id?: string;
  question: string;
  answer: string;
  links?: FaqAccordionLink[];
}

interface FaqAccordionProps {
  items: FaqAccordionItem[];
  defaultOpenFirst?: boolean;
  className?: string;
}

/**
 * Shared FAQ accordion built on Card + native <details>.
 * Used by both FaqPage and BootcampPageTemplate.
 */
const FaqAccordion: React.FC<FaqAccordionProps> = ({
  items,
  defaultOpenFirst = false,
  className,
}) => (
  <Card className={`divide-y divide-border-subtle overflow-hidden p-0 ${className ?? ''}`.trim()}>
    {items.map((item, index) => (
      <details
        key={item.id ?? item.question}
        className="group"
        open={defaultOpenFirst && index === 0 ? true : undefined}
      >
        <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-text-primary transition-colors marker:content-none hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:px-6">
          <span>{item.question}</span>
          <ChevronDown
            className="h-4 w-4 shrink-0 text-accent transition-transform duration-[var(--dur-base)] group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="px-5 pb-5 md:px-6">
          <p className="type-body-sm max-w-3xl text-text-secondary">{item.answer}</p>
          {item.links && item.links.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {item.links.map((link) => (
                <Link
                  key={`${link.to}-${link.label}`}
                  to={link.to}
                  className="text-sm font-bold text-accent transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {link.label} →
                </Link>
              ))}
            </div>
          )}
        </div>
      </details>
    ))}
  </Card>
);

export default FaqAccordion;
