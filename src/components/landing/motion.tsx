import React from 'react';
import { m } from 'framer-motion';

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Rise into place the first time it scrolls into view. `order` staggers siblings. */
export const Reveal: React.FC<{ children: React.ReactNode; className?: string; order?: number; as?: 'div' | 'li' | 'figure' }> = ({
  children,
  className,
  order = 0,
  as = 'div',
}) => {
  const Tag = m[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.7, delay: order * 0.08, ease: EASE }}
    >
      {children}
    </Tag>
  );
};
