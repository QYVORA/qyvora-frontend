import React from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { useAdaptiveUi } from '../../core/hooks/useAdaptiveUi';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  /** Reveal delay in seconds (motion.js units), e.g. `0.08`, not milliseconds. */
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  amount?: number;
  scale?: number;
  staggerChildren?: number;
}

const DIRECTION_OFFSET = 40;

const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  amount = 0.1,
  scale = 0.95,
  staggerChildren = 0,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { isMobile } = useAdaptiveUi();
  const ref = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { 
    once: true, 
    amount,
    margin: '0px 0px -100px 0px', // Trigger slightly before element enters viewport
  });

  // Disable animations on mobile OR when user prefers reduced motion
  const noAnimation = prefersReducedMotion || isMobile;
  
  // Always show content after a timeout as a safety fallback (prevents permanent blank sections)
  const [fallbackVisible, setFallbackVisible] = React.useState(false);
  React.useEffect(() => {
    if (!noAnimation && !isInView) {
      const timer = setTimeout(() => setFallbackVisible(true), 2000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [noAnimation, isInView]);

  const variants = React.useMemo(() => ({
    hidden: {
      opacity: 0,
      x: direction === 'left' ? -DIRECTION_OFFSET : direction === 'right' ? DIRECTION_OFFSET : 0,
      y: direction === 'up' ? DIRECTION_OFFSET : direction === 'down' ? -DIRECTION_OFFSET : 0,
      scale: direction === 'none' ? 1 : scale,
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        // When animation is disabled (reduced motion / mobile) the hidden state
        // must resolve to visible instantly rather than staying stuck at opacity 0.
        duration: noAnimation ? 0 : 0.6,
        delay: noAnimation ? 0 : delay,
        ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
        staggerChildren: noAnimation ? undefined : (staggerChildren || undefined),
      },
    },
  }), [direction, scale, delay, staggerChildren, noAnimation]);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={noAnimation ? 'visible' : 'hidden'}
      animate={noAnimation || isInView || fallbackVisible ? 'visible' : 'hidden'}
      variants={variants}
    >
      {children}
    </motion.div>
  );
};

export default ScrollReveal;
