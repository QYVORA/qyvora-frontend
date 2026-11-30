import { Link, type LinkProps } from 'react-router-dom';
import { publicProfileHref } from '@/shared/config/publicProfile';

export interface ProfileLinkProps extends Omit<LinkProps, 'to'> {
  handle: string;
}

const ProfileLink = ({
  handle,
  children,
  className,
  style,
  id,
  title,
  ...linkProps
}: ProfileLinkProps) => {
  const href = publicProfileHref(handle);
  const sharedProps = { className, style, id, title };

  if (!href) {
    return <span {...sharedProps}>{children}</span>;
  }

  return (
    <Link {...linkProps} {...sharedProps} to={href}>
      {children}
    </Link>
  );
};

export default ProfileLink;
