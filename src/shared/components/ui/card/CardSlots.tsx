import React from 'react';
import { cn } from '@/shared/utils/cn';

export { CardFooter, CardHeader, CardMeta } from '../Card';

export interface CardEyebrowProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
}

export const CardEyebrow: React.FC<CardEyebrowProps> = ({ children, className, ...props }) => (
  <p className={cn('type-kicker text-accent', className)} {...props}>
    {children}
  </p>
);

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
  as?: 'h2' | 'h3' | 'h4';
}

export const CardTitle: React.FC<CardTitleProps> = ({ children, className, as = 'h3', ...props }) => {
  const Tag = as;
  return (
    <Tag className={cn('min-w-0 break-words text-balance text-lg font-bold leading-snug tracking-tight text-text-primary', className)} {...props}>
      {children}
    </Tag>
  );
};

export interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CardBody: React.FC<CardBodyProps> = ({ children, className, ...props }) => (
  <div className={cn('flex min-w-0 flex-1 flex-col gap-3', className)} {...props}>
    {children}
  </div>
);

export interface CardActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CardActions: React.FC<CardActionsProps> = ({ children, className, ...props }) => (
  <div
    className={cn(
      'mt-auto flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3',
      className,
    )}
    {...props}
  >
    {children}
  </div>
);
