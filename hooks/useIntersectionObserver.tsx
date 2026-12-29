import React, { useEffect } from 'react';

interface IntersectionObserverProps {
  target: React.RefObject<Element>;
  onIntersect: () => void;
  threshold?: number;
  rootMargin?: string;
  enabled?: boolean;
}

export default function useIntersectionObserver({
  target,
  onIntersect,
  threshold = 0.5,
  rootMargin = '0px',
  enabled = true,
}: IntersectionObserverProps) {
  useEffect(() => {
    if (!enabled) {
      return () => {}; // Return an empty function to satisfy ESLint
    }

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && onIntersect()),
      {
        rootMargin,
        threshold,
      },
    );

    const el = target.current;

    if (!el) {
      return () => {}; // Return an empty function to satisfy ESLint
    }

    observer.observe(el);

    return () => {
      observer.unobserve(el);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.current, enabled, onIntersect, rootMargin, threshold]);
}
