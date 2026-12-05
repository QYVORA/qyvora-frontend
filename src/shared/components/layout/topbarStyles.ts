const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export const topbarTileClass = [
  'flex h-14 w-14 shrink-0 items-center justify-center rounded-md',
  'text-accent transition-colors hover:text-text-primary',
  focusRing,
].join(' ');

export const topbarNavItemClass = (active: boolean) =>
  [
    'flex h-14 min-w-[84px] flex-col items-center justify-center gap-2 rounded-md px-3',
    'text-base font-medium transition-colors',
    focusRing,
    active ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary',
  ].join(' ');

export const topbarNavIconClass = (active: boolean) =>
  `h-6 w-6 shrink-0 text-accent transition-transform duration-200 ${active ? 'scale-110' : ''}`;

export const topbarSplitLinkClass = (active: boolean) =>
  [
    'flex h-14 min-w-[72px] flex-col items-center justify-center gap-2 rounded-l-md pl-3 pr-1',
    'text-base font-medium transition-colors',
    focusRing,
    active ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary',
  ].join(' ');

export const topbarSplitTriggerClass = (active: boolean, open: boolean) =>
  [
    'flex h-14 w-7 shrink-0 items-center justify-center rounded-r-md',
    'text-accent transition-colors hover:bg-surface-raised hover:text-text-primary',
    focusRing,
    active || open ? 'text-text-primary' : '',
    open ? 'bg-surface-raised' : '',
  ].join(' ');

export const topbarDropdownTriggerClass = (active: boolean, open: boolean) =>
  [
    topbarNavItemClass(active),
    'relative min-w-[96px] bg-surface hover:bg-surface-raised',
    open ? 'bg-surface-raised text-text-primary' : '',
  ].join(' ');
