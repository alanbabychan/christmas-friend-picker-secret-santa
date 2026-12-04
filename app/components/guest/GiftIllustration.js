'use client';

import { useId } from 'react';
import { motion } from 'framer-motion';

const SPARKLES = [
  { x: 63, y: 83, size: 5, delay: 0 },
  { x: 211, y: 76, size: 4, delay: 0.18 },
  { x: 83, y: 133, size: 3, delay: 0.32 },
  { x: 197, y: 124, size: 5, delay: 0.1 },
  { x: 140, y: 65, size: 3, delay: 0.25 },
  { x: 47, y: 112, size: 4, delay: 0.22 },
  { x: 233, y: 110, size: 4, delay: 0.06 },
  { x: 57, y: 156, size: 3, delay: 0.3 },
  { x: 224, y: 153, size: 3, delay: 0.16 },
  { x: 110, y: 58, size: 3, delay: 0.12 },
  { x: 173, y: 55, size: 4, delay: 0.28 },
  { x: 88, y: 77, size: 3, delay: 0.34 },
  { x: 192, y: 82, size: 3, delay: 0.2 },
];

export default function GiftIllustration({
  isOpen = false,
  isOpening = false,
  animateOpen = false,
  shouldReduceMotion = false,
  size = 'card',
}) {
  const canAnimate = !shouldReduceMotion;
  const id = useId().replace(/:/g, '');
  const ref = (name) => `url(#${id}-${name})`;
  const animateReveal = animateOpen && canAnimate;

  return (
    <motion.span
      className={`christmas-gift christmas-gift--${size}${isOpening ? ' is-opening' : ''}${isOpen ? ' is-open' : ''}`}
      aria-hidden="true"
      animate={
        isOpening && canAnimate
          ? {
              y: [0, -3, 0, -7, 0],
              rotate: [0, -2, 2, -1, 0],
              scale: [1, 1.03, 1.01, 1.05, 1],
            }
          : undefined
      }
      transition={{ duration: 0.82, ease: 'easeInOut' }}
    >
      <svg
        className="christmas-gift-art"
        viewBox="0 0 280 250"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`${id}-leftWrap`} x1="54" y1="110" x2="137" y2="230" gradientUnits="userSpaceOnUse">
            <stop stopColor="#C51F37" />
            <stop offset="0.48" stopColor="#9B1429" />
            <stop offset="1" stopColor="#68101F" />
          </linearGradient>
          <linearGradient id={`${id}-rightWrap`} x1="145" y1="130" x2="226" y2="218" gradientUnits="userSpaceOnUse">
            <stop stopColor="#D32A3E" />
            <stop offset="0.55" stopColor="#A9182D" />
            <stop offset="1" stopColor="#741323" />
          </linearGradient>
          <linearGradient id={`${id}-lidTop`} x1="59" y1="43" x2="218" y2="113" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E6414D" />
            <stop offset="0.5" stopColor="#C91E35" />
            <stop offset="1" stopColor="#921629" />
          </linearGradient>
          <linearGradient id={`${id}-lidSide`} x1="49" y1="81" x2="142" y2="148" gradientUnits="userSpaceOnUse">
            <stop stopColor="#B51B30" />
            <stop offset="1" stopColor="#781322" />
          </linearGradient>
          <linearGradient id={`${id}-gold`} x1="83" y1="53" x2="184" y2="196" gradientUnits="userSpaceOnUse">
            <stop stopColor="#9D641A" />
            <stop offset="0.2" stopColor="#F5D778" />
            <stop offset="0.42" stopColor="#FFF3C0" />
            <stop offset="0.64" stopColor="#DDAA3D" />
            <stop offset="0.82" stopColor="#FFEAA0" />
            <stop offset="1" stopColor="#A96D1E" />
          </linearGradient>
          <linearGradient id={`${id}-goldShade`} x1="99" y1="44" x2="167" y2="102" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFECA1" />
            <stop offset="0.34" stopColor="#C88A28" />
            <stop offset="0.62" stopColor="#FFF0AD" />
            <stop offset="1" stopColor="#B67920" />
          </linearGradient>
          <linearGradient id={`${id}-inner`} x1="98" y1="75" x2="180" y2="148" gradientUnits="userSpaceOnUse">
            <stop stopColor="#58101E" />
            <stop offset="0.6" stopColor="#8B1426" />
            <stop offset="1" stopColor="#D23C40" />
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx="0" cy="0" r="1" gradientTransform="matrix(0 63 -88 0 140 104)" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFF5C9" stopOpacity="0.95" />
            <stop offset="0.34" stopColor="#FFD35E" stopOpacity="0.56" />
            <stop offset="1" stopColor="#F4A51C" stopOpacity="0" />
          </radialGradient>
          <filter id={`${id}-softBlur`} x="-40%" y="-70%" width="180%" height="240%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter id={`${id}-shadow`} x="-30%" y="-30%" width="160%" height="180%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="5" />
            <feOffset dy="5" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse cx="140" cy="230" rx="91" ry="13" fill="#180B14" opacity="0.25" filter={ref('softBlur')} />

        <motion.g
          initial={animateReveal ? { opacity: 0, scale: 0.72 } : false}
          animate={isOpen ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.72 }}
          transition={{ duration: animateReveal ? 0.75 : 0, delay: animateReveal ? 0.1 : 0 }}
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
        >
          <ellipse cx="140" cy="112" rx="83" ry="49" fill={ref('glow')} filter={ref('softBlur')} />
          <path d="M75 100H205L169 157H111L75 100Z" fill={ref('glow')} opacity="0.72" />
        </motion.g>

        <g filter={ref('shadow')}>
          <path d="M46 99L140 148V230L51 181L46 99Z" fill={ref('leftWrap')} />
          <path d="M140 148L234 99L229 181L140 230V148Z" fill={ref('rightWrap')} />
          <path d="M47 100L140 149V230" stroke="#F36B5D" strokeOpacity="0.44" strokeWidth="1.5" />
          <path d="M140 149L233 100" stroke="#FF8770" strokeOpacity="0.42" strokeWidth="1.5" />
          <path d="M52 181L140 230L229 181" stroke="#4F0D1C" strokeOpacity="0.55" strokeWidth="2" />

          <path d="M84 119L103 129V211L88 203L84 119Z" fill={ref('gold')} />
          <path d="M140 148L159 138V219L140 230V148Z" fill={ref('gold')} />
          <path d="M88 122L99 128V202" stroke="#FFF1B7" strokeOpacity="0.62" strokeWidth="2" />
          <path d="M145 150V224" stroke="#FFF1B7" strokeOpacity="0.65" strokeWidth="2" />

          <path d="M47 99L140 54L233 99L140 149L47 99Z" fill="#741321" stroke="#E9574F" strokeOpacity="0.65" strokeWidth="2" />
          <path d="M69 99L140 65L211 99L140 137L69 99Z" fill={ref('inner')} />
          <path d="M89 99L140 75L191 99L140 126L89 99Z" fill="#65101E" opacity="0.86" />
          <path d="M47 99L140 149L233 99" stroke="#FF9B6F" strokeOpacity="0.55" strokeWidth="2" />
          <path d="M69 99L140 137L211 99" stroke="#F3C46A" strokeOpacity="0.65" strokeWidth="1.5" />
        </g>

        <motion.g
          initial={animateReveal ? { opacity: 0, scale: 0.72 } : false}
          animate={isOpen ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.72 }}
          transition={{ duration: animateReveal ? 0.7 : 0, delay: animateReveal ? 0.08 : 0 }}
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
        >
          <ellipse cx="140" cy="113" rx="47" ry="20" fill={ref('glow')} filter={ref('softBlur')} />
          <path d="M103 101L140 82L177 101L140 123L103 101Z" fill="#FFE9A1" opacity="0.38" />
          <ellipse cx="140" cy="106" rx="18" ry="7" fill="#FFF6CF" opacity="0.72" filter={ref('softBlur')} />
        </motion.g>

        <motion.g
          initial={animateReveal ? { x: 0, y: 0, rotate: 0 } : false}
          animate={
            isOpen
              ? { x: -5, y: -38, rotate: -8 }
              : { x: 0, y: 0, rotate: 0 }
          }
          transition={{
            duration: animateReveal ? 0.88 : 0,
            delay: animateReveal ? 0.18 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
          filter={ref('shadow')}
        >
          <path d="M35 78L140 29L245 78L140 130L35 78Z" fill={ref('lidTop')} stroke="#FF8171" strokeOpacity="0.72" strokeWidth="2" />
          <path d="M35 78L140 130V151L40 101L35 78Z" fill={ref('lidSide')} />
          <path d="M140 130L245 78L240 101L140 151V130Z" fill="#851526" />

          <path d="M120 38L140 29L160 38V139L140 151L120 139V38Z" fill={ref('gold')} />
          <path d="M47 84L66 75L140 111L214 75L233 84L140 130L47 84Z" fill={ref('gold')} />
          <path d="M125 39L125 141" stroke="#FFF4C7" strokeOpacity="0.76" strokeWidth="2.5" />
          <path d="M54 83L140 125L225 83" stroke="#FFF2BC" strokeOpacity="0.72" strokeWidth="2" />

          <path d="M135 62L119 72L123 94L140 81L157 95L161 72L145 62L135 62Z" fill={ref('gold')} stroke="#A76D20" strokeWidth="1.5" />
          <path d="M140 66C124 48 104 29 89 39C74 49 91 67 117 70C127 71 135 68 140 64Z" fill={ref('goldShade')} stroke="#A56B1B" strokeWidth="2" />
          <path d="M140 64C155 46 176 29 191 39C207 50 189 68 163 70C153 71 145 68 140 64Z" fill={ref('goldShade')} stroke="#A56B1B" strokeWidth="2" />
          <path d="M91 41C106 35 123 52 136 63" stroke="#FFF6CF" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
          <path d="M189 41C174 35 157 52 144 63" stroke="#FFF6CF" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
          <path d="M105 48C113 55 120 59 128 62M175 48C167 55 160 59 152 62" stroke="#AE741F" strokeOpacity="0.7" strokeWidth="1.5" />
          <ellipse cx="140" cy="64" rx="8" ry="6" fill={ref('goldShade')} stroke="#A56B1B" strokeWidth="1.5" />
          <ellipse cx="138" cy="62" rx="2" ry="1.5" fill="#FFF6CF" opacity="0.9" />
        </motion.g>

        <g>
          {SPARKLES.map((sparkle) => (
            <motion.path
              key={`${sparkle.x}-${sparkle.y}`}
              d={`M${sparkle.x} ${sparkle.y - sparkle.size}L${sparkle.x + sparkle.size * 0.35} ${sparkle.y - sparkle.size * 0.35}L${sparkle.x + sparkle.size} ${sparkle.y}L${sparkle.x + sparkle.size * 0.35} ${sparkle.y + sparkle.size * 0.35}L${sparkle.x} ${sparkle.y + sparkle.size}L${sparkle.x - sparkle.size * 0.35} ${sparkle.y + sparkle.size * 0.35}L${sparkle.x - sparkle.size} ${sparkle.y}L${sparkle.x - sparkle.size * 0.35} ${sparkle.y - sparkle.size * 0.35}Z`}
              fill="#FFF0AF"
              initial={animateReveal ? { opacity: 0, scale: 0.25, y: 5 } : false}
              animate={
                isOpen
                  ? animateReveal
                    ? { opacity: [0.35, 1, 0.55], scale: [0.65, 1.15, 0.82], y: [0, -3, -8] }
                    : { opacity: 0.85, scale: 1, y: 0 }
                  : { opacity: 0, scale: 0.25, y: 5 }
              }
              transition={{
                duration: animateReveal ? 1.35 : 0,
                delay: animateReveal ? sparkle.delay : 0,
                repeat: animateReveal ? Infinity : 0,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
              style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
            />
          ))}
        </g>
      </svg>
    </motion.span>
  );
}
