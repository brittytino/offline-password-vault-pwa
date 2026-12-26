import React, { useEffect, useRef } from 'react';

export type AosEffect = 'up' | 'left' | 'right' | 'zoom' | 'blur' | 'flip';

/** One observer shared by every element on the page. */
let observer: IntersectionObserver | undefined;
const watch = (el: Element) => {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-in', '');
        observer!.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.05 }
  );
  observer.observe(el);
  return () => observer!.unobserve(el);
};

interface AosProps extends React.HTMLAttributes<HTMLElement> {
  effect?: AosEffect;
  /** Position among siblings, for staggering. */
  order?: number;
  as?: 'div' | 'li' | 'section' | 'figure';
}

/** Animate on scroll: plays once, the first time the element comes into view. */
const Aos: React.FC<AosProps> = ({ effect = 'up', order = 0, as: Tag = 'div', style, children, ...rest }) => {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => watch(ref.current!), []);
  return (
    <Tag ref={ref as never} data-aos={effect} style={{ '--i': order, ...style } as React.CSSProperties} {...rest}>
      {children}
    </Tag>
  );
};

export default Aos;
