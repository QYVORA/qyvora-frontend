import { resolveBootcampBrand, type BootcampBrandId } from '@/shared/constants/bootcampBranding';

interface BootcampBadgeProps {
  completed?: boolean;
  bootcamp?: BootcampBrandId | string;
  className?: string;
  /** Hide from assistive tech when a visible label already names the programme. */
  decorative?: boolean;
}

const BootcampBadge: React.FC<BootcampBadgeProps> = ({
  completed = true,
  bootcamp = 'hpb',
  className = '',
  decorative = false,
}) => {
  if (!completed) return null;

  const brand = resolveBootcampBrand(bootcamp);

  return (
    <img
      src={brand.completionBadge ?? brand.badge}
      alt={decorative ? '' : brand.completionBadgeAlt ?? brand.badgeAlt}
      aria-hidden={decorative || undefined}
      title={brand.name}
      width={96}
      height={96}
      className={`inline-block object-contain ${className}`}
    />
  );
};

export default BootcampBadge;
