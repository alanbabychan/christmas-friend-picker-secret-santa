'use client';

import { motion } from 'framer-motion';
import GiftIllustration from './GiftIllustration';

const GOLD_PARTICLES = [
  { x: 13, y: 48, size: 6, delay: 0 },
  { x: 25, y: 24, size: 5, delay: 0.12 },
  { x: 38, y: 68, size: 4, delay: 0.25 },
  { x: 52, y: 16, size: 6, delay: 0.08 },
  { x: 64, y: 60, size: 5, delay: 0.3 },
  { x: 77, y: 32, size: 4, delay: 0.18 },
  { x: 88, y: 55, size: 6, delay: 0.34 },
  { x: 20, y: 72, size: 4, delay: 0.2 },
  { x: 72, y: 18, size: 5, delay: 0.05 },
  { x: 8, y: 30, size: 3, delay: 0.28 },
  { x: 34, y: 18, size: 3, delay: 0.22 },
  { x: 93, y: 42, size: 3, delay: 0.14 },
  { x: 57, y: 76, size: 4, delay: 0.32 },
];

export default function GiftOpeningAnimation({ animate, shouldReduceMotion }) {
  const shouldAnimate = animate && !shouldReduceMotion;

  return (
    <div className={`reveal-gift-scene${shouldAnimate ? ' is-animating' : ''}`} aria-hidden="true">
      <span className="reveal-gift-aura" />
      {GOLD_PARTICLES.map((particle, index) => (
        <motion.span
          className="reveal-gold-particle"
          key={index}
          initial={shouldAnimate ? { opacity: 0, scale: 0.25, y: 10 } : false}
          animate={
            shouldAnimate
              ? { opacity: [0, 1, 0.75, 0], scale: [0.25, 1.2, 0.8, 0.2], y: [10, -10, -36, -52] }
              : shouldReduceMotion
                ? { opacity: 0.48, scale: 1, y: 0 }
                : { opacity: [0.28, 0.62, 0.34], scale: [0.8, 1, 0.84], y: [0, -2, 0] }
          }
          transition={{
            duration: shouldAnimate ? 1.7 : 3.8,
            delay: particle.delay,
            ease: 'easeOut',
            repeat: !shouldAnimate && !shouldReduceMotion ? Infinity : 0,
            repeatType: 'mirror',
          }}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
          }}
        />
      ))}
      <GiftIllustration
        isOpen
        animateOpen={shouldAnimate}
        shouldReduceMotion={shouldReduceMotion}
        size="hero"
      />
    </div>
  );
}
