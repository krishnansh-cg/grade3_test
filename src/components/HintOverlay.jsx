import { motion, AnimatePresence } from 'motion/react';
import { COLORS } from '../constants/colors';
import CosmoGuide from './CosmoGuide';
import { X } from 'lucide-react';

/**
 * HintOverlay — Floating notification banner showing the active hint.
 *
 * Props:
 * @param {string|null} hintText - The active hint message. If null, renders nothing.
 * @param {Function} onDismiss - Called when close button is tapped or overlay is clicked.
 */
export default function HintOverlay({ hintText, onDismiss }) {
  return (
    <AnimatePresence>
      {hintText && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          style={{
            position: 'absolute',
            top: 64,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '90%',
            maxWidth: 500,
            zIndex: 100,
            cursor: 'pointer',
            filter: 'drop-shadow(0 10px 20px rgba(245, 158, 11, 0.2))',
          }}
          onClick={onDismiss}
        >
          {/* Glowing Border Wrapper */}
          <div
            style={{
              position: 'relative',
              borderRadius: 18,
              padding: 2,
              background: 'linear-gradient(135deg, #F59E0B 0%, #3B2090 100%)',
            }}
          >
            {/* CosmoGuide with specialized styling */}
            <CosmoGuide
              state="thinking"
              text={hintText}
              avatarSize={48}
              bubbleOnRight={true}
            />

            {/* Tap-to-dismiss close icon */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDismiss?.();
              }}
              style={{
                position: 'absolute',
                top: -10,
                right: -10,
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: COLORS.surface2,
                border: '2px solid #F59E0B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                padding: 0,
                minWidth: 28,
                minHeight: 28,
              }}
            >
              <X size={14} color="#F59E0B" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
