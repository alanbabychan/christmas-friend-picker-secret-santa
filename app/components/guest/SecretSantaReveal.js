'use client';

import { motion } from 'framer-motion';
import GiftOpeningAnimation from './GiftOpeningAnimation';

const CONFETTI_COLORS = ['#d2042d', '#e7b85c', '#25876b', '#68a9bd', '#fff1c7'];
const CONFETTI_PIECES = Array.from({ length: 34 }, (_, index) => ({
  id: index,
  color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
  x: ((index * 67) % 420) - 210,
  y: 95 + ((index * 43) % 180),
  rotation: ((index * 113) % 540) - 270,
  delay: (index % 6) * 0.035,
  size: 6 + (index % 5),
  isCircle: index % 4 === 0,
}));

function ConfettiBurst({ onComplete }) {
  return (
    <div className="reveal-confetti" aria-hidden="true">
      {CONFETTI_PIECES.map((piece, index) => (
        <motion.span
          className={`reveal-confetti-piece${piece.isCircle ? ' is-circle' : ''}`}
          key={piece.id}
          initial={{ opacity: 0, x: 0, y: 0, rotate: 0, scale: 0.35 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: piece.x,
            y: [0, -48, piece.y],
            rotate: piece.rotation,
            scale: [0.35, 1, 0.8],
          }}
          transition={{ duration: 2, delay: piece.delay, ease: 'easeOut' }}
          onAnimationComplete={index === CONFETTI_PIECES.length - 1 ? onComplete : undefined}
          style={{
            '--confetti-color': piece.color,
            '--confetti-size': `${piece.size}px`,
          }}
        />
      ))}
    </div>
  );
}

export default function SecretSantaReveal({
  pickerName,
  recipientName,
  isCelebrating,
  shouldReduceMotion,
  onCelebrationComplete,
}) {
  const animateEntrance = isCelebrating && !shouldReduceMotion;
  const recipientLength = Array.from(recipientName || '').length;
  const recipientFontSize = `${Math.max(24, Math.min(80, 720 / Math.max(1, recipientLength)))}px`;

  return (
    <motion.section
      className="secret-reveal"
      role="status"
      aria-live="polite"
      initial={animateEntrance ? { opacity: 0, y: 18, scale: 0.985 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {animateEntrance && <ConfettiBurst onComplete={onCelebrationComplete} />}

      <header className="secret-reveal-heading">
        <p className="experience-eyebrow">
          <span aria-hidden="true">✦</span> SECRET SANTA <span aria-hidden="true">✦</span>
        </p>
        <motion.p
          className="secret-reveal-magic"
          initial={animateEntrance ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: animateEntrance ? 0.12 : 0 }}
        >
          <span aria-hidden="true">✦</span> The magic is revealed!
        </motion.p>
        <p className="secret-reveal-greeting">
          Hey, <strong>{pickerName}</strong>! Your Christmas mission awaits.
        </p>
      </header>

      <GiftOpeningAnimation
        animate={animateEntrance}
        shouldReduceMotion={shouldReduceMotion}
      />

      <div className="secret-match">
        <p className="secret-match-kicker">YOU&apos;RE THE SECRET SANTA FOR</p>
        <motion.h1
          className="secret-match-name"
          style={{ '--recipient-name-font-size': recipientFontSize }}
          initial={animateEntrance ? { opacity: 0, scale: 0.88, y: 14 } : false}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: 0.65,
            delay: animateEntrance ? 0.28 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {recipientName}
        </motion.h1>
        <div className="secret-match-divider" aria-hidden="true">
          <span />
          ✦
          <span />
        </div>
        <p className="secret-match-note">
          One friend. One surprise. Endless Christmas joy.
        </p>
        <p className="secret-match-secret">
          <span aria-hidden="true">🤫</span> Your secret is safe. Make their Christmas magical!
        </p>
        <p className="secret-match-merry">🎄 Merry Christmas!</p>
      </div>
    </motion.section>
  );
}
