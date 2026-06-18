import { motion } from 'motion/react';
import { COLORS } from '../constants/colors';

/**
 * StarRating — Renders 3 stars (filled or empty) with sequential bounce animations.
 *
 * Props:
 * @param {number} rating - Number of stars to fill (0 to 3)
 * @param {number} size - Size of each star in pixels
 */
export default function StarRating({ rating = 0, size = 32 }) {
  return (
    <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
      {[1, 2, 3].map((starIndex) => {
        const isFilled = starIndex <= rating;

        return (
          <motion.svg
            key={starIndex}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            initial={isFilled ? { scale: 0 } : { scale: 1 }}
            animate={isFilled ? {
              scale: [0, 1.2, 1],
              rotate: [0, 15, 0],
            } : {
              scale: 1,
              rotate: 0,
            }}
            transition={{
              duration: 0.4,
              delay: isFilled ? (starIndex - 1) * 0.15 : 0,
              type: 'spring',
            }}
            style={{ display: 'block' }}
          >
            <path
              d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.4 8.168L12 18.896l-7.334 3.858 1.4-8.168L.132 9.21l8.2-1.192z"
              fill={isFilled ? COLORS.starGold : COLORS.starEmpty}
              stroke={isFilled ? COLORS.starGold : 'rgba(99, 102, 241, 0.4)'}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </motion.svg>
        );
      })}
    </div>
  );
}
