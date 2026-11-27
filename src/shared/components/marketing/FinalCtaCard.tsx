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
  /** Optional shared mapped scene. Keep the default media-less card for references. */
  background?: string;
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
 * Single final action for public pages. Always one Card and one primary Button.
 * A shared mapped scene is optional; the default card stays media-less.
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
  background,
}) => {
  const primary = onPrimaryClick
    ? { onClick: onPrimaryClick }
    : destinationFor(primaryHref ?? '');
  const secondary =
    secondaryLabel && secondaryHref ? destinationFor(secondaryHref) : null;

  if (!primary) return null;

  const card = (
    <Card className="relative w-full overflow-hidden rounded-2xl p-[var(--app-card-pad)]">
      {background && (
        <img
          src={background}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
        />
      )}
      <div className="relative flex flex-col gap-3">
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

  return background ? (
    <div data-theme-persist="dark" className="w-full">
      {card}
    </div>
  ) : card;
};

export default FinalCtaCard;
