import { useMemo } from 'react';
import * as jdenticon from 'jdenticon';
import DOMPurify from 'dompurify';
import { cn } from '../utils/cn';

interface IdenticonProps {
  value: string | number;
  size?: number;
  className?: string;
}

const Identicon = ({ value, size = 40, className }: IdenticonProps) => {
  const svg = useMemo(() => {
    const raw = jdenticon.toSvg(value, size);
    const cleaned = raw
      .replace(/width="\d+"/g, 'width="100%"')
      .replace(/height="\d+"/g, 'height="100%"')
      .replace('<svg', '<svg preserveAspectRatio="xMidYMid slice" style="display:block;width:100%;height:100%;aspect-ratio:1"');
    return DOMPurify.sanitize(cleaned, { USE_PROFILES: { svg: true } });
  }, [value, size]);

  if (!svg) return null;

  return (
    <div
      dangerouslySetInnerHTML={{ __html: svg }}
      className={cn('overflow-hidden bg-black aspect-square', className)}
    />
  );
};

export default Identicon;
