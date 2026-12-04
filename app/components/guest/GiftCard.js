'use client';

import { motion } from 'framer-motion';
import GiftIllustration from './GiftIllustration';

function formatGiftNumber(number) {
  return String(number).padStart(2, '0');
}

export default function GiftCard({
  box,
  isOpening,
  isBusy,
  onOpen,
  shouldReduceMotion,
}) {
  const isUnavailable = !box.available && !box.opened;
  const status = isOpening
    ? 'Opening…'
    : box.opened
      ? 'Claimed'
      : isUnavailable
        ? 'Unavailable'
        : 'Open gift';

  return (
    <motion.button
      className={`gift-card${box.opened ? ' is-opened' : ''}${isUnavailable ? ' is-unavailable' : ''}${isOpening ? ' is-opening' : ''}`}
      layout={!shouldReduceMotion}
      type="button"
      data-analytics-label="open_gift_box"
      disabled={!box.available || isBusy}
      onClick={() => onOpen(box)}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
      animate={
        isOpening && !shouldReduceMotion
          ? {
              opacity: 1,
              y: [0, -5, 0, -10, 0],
              rotate: [0, -1.5, 1.5, -0.5, 0],
              scale: [1, 1.02, 1, 1.04, 1],
              transition: { duration: 1.05, ease: 'easeInOut' },
            }
          : { opacity: 1, y: 0, rotate: 0, scale: 1 }
      }
      transition={{
        layout: { type: 'spring', stiffness: 280, damping: 24 },
        delay: box.number * 0.045,
        duration: 0.36,
      }}
      whileHover={
        box.available && !isBusy && !shouldReduceMotion
          ? { y: -6, scale: 1.025 }
          : undefined
      }
      whileTap={!shouldReduceMotion && box.available && !isBusy ? { scale: 0.97 } : undefined}
      aria-label={
        isOpening
          ? `Opening gift ${formatGiftNumber(box.number)}`
          : box.opened
            ? `Gift ${formatGiftNumber(box.number)}, claimed`
            : isUnavailable
              ? `Gift ${formatGiftNumber(box.number)}, unavailable`
              : `Open gift ${formatGiftNumber(box.number)}`
      }
    >
      <span className="gift-card-shine" aria-hidden="true" />
      <GiftIllustration
        isOpen={isOpening || box.opened}
        isOpening={isOpening}
        animateOpen={isOpening}
        shouldReduceMotion={shouldReduceMotion}
      />
      <span className="gift-card-number">Gift {formatGiftNumber(box.number)}</span>
      <span className="gift-card-status">
        {status}
      </span>
    </motion.button>
  );
}
