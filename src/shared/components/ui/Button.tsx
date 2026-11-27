import React from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'danger-solid' | 'danger-outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  /** Icon rendered after the label (e.g. arrow-forward). */
  trailingIcon?: React.ReactNode;
  /** Shows a spinner and disables the button while true. */
  loading?: boolean;
  /** Renders the button as a router <Link>. */
  to?: string;
  /** Renders the button as an anchor. */
  href?: string;
  /** Anchor download filename. */
  download?: string;
  /** Open href in a new tab. */
  external?: boolean;
  /** Accessible label for icon-only usage */
  ariaLabel?: string;
  /** Allow long labels to wrap instead of truncating on one line. */
  wrap?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-on-accent font-bold border border-transparent hover:brightness-110',
  secondary:
    'bg-bg-elevated text-accent font-bold border border-border hover:bg-bg-card',
  danger:
    'bg-danger/10 text-danger font-bold border border-danger/40 hover:bg-danger/20',
  'danger-outline':
    'bg-transparent text-danger font-bold border border-danger/50 hover:bg-danger/10',
  'danger-solid':
    'bg-danger text-black font-bold border border-danger hover:brightness-110',
  ghost:
    'bg-transparent text-text-secondary font-bold border border-transparent hover:bg-bg-elevated hover:text-text-primary',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'text-sm',
  md: 'text-sm',
  lg: 'text-sm md:text-base',
};

const baseClasses =
  'qy-button inline-flex items-center justify-center gap-2 rounded-md cursor-pointer select-none ' +
  'transition-[filter,background-color,color,border-color] duration-[var(--dur-base)] ease-[var(--ease-smooth)] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
  'disabled:opacity-45 disabled:pointer-events-none aria-disabled:opacity-45 aria-disabled:pointer-events-none';

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      icon,
      trailingIcon,
      className,
      children,
      disabled,
      loading = false,
      to,
      href,
      download,
      external,
      ariaLabel,
      wrap = false,
      type,
      ...props
    },
    ref,
  ) => {
    const isDisabled = Boolean(disabled || loading);
    const classes = cn(
      baseClasses,
      wrap ? 'flex-wrap whitespace-normal' : 'flex-nowrap whitespace-nowrap',
      variantClasses[variant],
      sizeClasses[size],
      className,
    );
    const childList = React.Children.toArray(children);
    const isPlainLabel = childList.every(
      (child) => typeof child === 'string' || typeof child === 'number',
    );
    const label = isPlainLabel && !wrap ? (
      <span className="min-w-0 truncate">{children}</span>
    ) : (
      children
    );
    const content = (
      <>
        {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
        {!loading && icon}
        {label}
        {!loading && trailingIcon}
      </>
    );
    const disabledLinkProps = isDisabled
      ? {
          'aria-disabled': true,
          tabIndex: -1,
          onClick: (event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault(),
        }
      : {};

    if (to) {
      return (
        <Link
          to={to}
          className={classes}
          aria-label={ariaLabel}
          aria-busy={loading || undefined}
          data-size={size}
          data-variant={variant}
          {...(props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement> /* eslint-disable-line @typescript-eslint/no-unnecessary-type-assertion */)}
          {...disabledLinkProps}
        >
          {content}
        </Link>
      );
    }
    if (href) {
      return (
        <a
          href={href}
          className={classes}
          aria-label={ariaLabel}
          aria-busy={loading || undefined}
          data-size={size}
          data-variant={variant}
          download={download}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          {...(props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement> /* eslint-disable-line @typescript-eslint/no-unnecessary-type-assertion */)}
          {...disabledLinkProps}
        >
          {content}
        </a>
      );
    }
    return (
      <button
        ref={ref}
        type={type ?? 'button'}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        aria-label={ariaLabel}
        data-size={size}
        data-variant={variant}
        className={classes}
        {...props}
      >
        {content}
      </button>
    );
  },
);

Button.displayName = 'Button';

export default Button;