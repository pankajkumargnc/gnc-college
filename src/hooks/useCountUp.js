// src/hooks/useCountUp.js
// 📊 Animated counter hook — counts from 0 to target when element scrolls into view
import { useState, useEffect, useRef } from 'react';

/**
 * useCountUp - Animates a number from 0 to target when in view
 * @param {number} target - Final number to count to
 * @param {number} duration - Animation duration in ms (default 2000)
 * @param {string} suffix - Optional suffix like '+' or '%'
 * @returns {[React.RefObject, string]} - [ref to attach, animated display value]
 */
export function useCountUp(target, duration = 2000, suffix = '') {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);
  const startTime = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Respect reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(target);
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [target, started]);

  useEffect(() => {
    if (!started) return;

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    
    const animate = (timestamp) => {
      if (!startTime.current) startTime.current = timestamp;
      const elapsed = timestamp - startTime.current;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutCubic(progress);
      
      setCount(Math.floor(easedProgress * target));

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    requestAnimationFrame(animate);
  }, [started, target, duration]);

  // Format with commas for large numbers
  const formatted = count.toLocaleString('en-IN') + suffix;

  return [ref, formatted];
}

export default useCountUp;
