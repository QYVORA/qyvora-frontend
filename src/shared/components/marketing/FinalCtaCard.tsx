import React from 'react';
import Button from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';

interface FinalCtaCardProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  primaryLabel: React.ReactNode;
  /** Live internal route, http(s) URL, mailto, or tel destination. */
  primaryHref?: string;
  onPrimaryClick?: () => void;
  primaryIcon?: React.ReactNode;
  primaryTrailingIcon?: React.ReactNode;
  secondaryLabel?: React.ReactNode;
  secondaryHref?: string;
  secondaryIcon?: React.ReactNode;
  secondaryTrailingIcon?: React.ReactNode;
}

type Destination = { to: string } | { href: string; external?: boolean };

const destinationFor = (target: string): Destination | null => {
  const value = target.trim();
  if (!value || value === '#' || /^javascript:/i.test(value)) return null;
  if (value.startsWith('/')) return { to: value };
  if (/^https?:\/\//i.test(value)) return { href: value, external: true };
  if (/^(mailto:|tel:)/i.test(value)) return { href: value };
  return null;
};

/**
 * Single final action for public pages. Always one Card, one primary Button,
 * no media, and no width wrapper.
 */
export const FinalCtaCard: React.FC<FinalCtaCardProps> = ({
  title,
  description,
  primaryLabel,
  primaryHref,
  onPrimaryClick,
  primaryIcon,
  primaryTrailingIcon,
  secondaryLabel,
  secondaryHref,
  secondaryIcon,
  secondaryTrailingIcon,
}) => {
  const primary = onPrimaryClick
    ? { onClick: onPrimaryClick }
    : destinationFor(primaryHref ?? '');
  const secondary =
    secondaryLabel && secondaryHref ? destinationFor(secondaryHref) : null;

  if (!primary) return null;

  return (
    <Card className="w-full rounded-2xl p-[var(--app-card-pad)]">
      <div className="flex flex-col gap-3">
        <h2 className="type-h2 text-text-primary">{title}</h2>
        {description && <p className="type-body text-text-secondary">{description}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            {...primary}
            variant="primary"
            icon={primaryIcon}
            trailingIcon={primaryTrailingIcon}
          >
            {primaryLabel}
          </Button>
          {secondary && secondaryLabel && (
            <Button
              {...secondary}
              variant="secondary"
              icon={secondaryIcon}
              trailingIcon={secondaryTrailingIcon}
            >
              {secondaryLabel}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};

export default FinalCtaCard;
