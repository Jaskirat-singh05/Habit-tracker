import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface XPPopupProps {
  amount: number;
  show: boolean;
  onDone?: () => void;
}

/**
 * Floating "+N XP" animation that rises and fades out.
 * Place this inside a `position: relative` container.
 */
export const XPPopup: React.FC<XPPopupProps> = ({ amount, show, onDone }) => {
  useEffect(() => {
    if (show && onDone) {
      const timer = setTimeout(onDone, 1200);
      return () => clearTimeout(timer);
    }
  }, [show, onDone]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1, y: 0, scale: 0.8 }}
          animate={{ opacity: 0, y: -48, scale: 1.1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            zIndex: 50,
            pointerEvents: 'none',
            background: 'linear-gradient(135deg, #F97316, #FBBF24)',
            color: '#fff',
            fontFamily: 'var(--font-display)',
            fontWeight: 900,
            fontSize: '0.9rem',
            padding: '4px 10px',
            borderRadius: '100px',
            boxShadow: '0 4px 16px rgba(249,115,22,0.5)',
            whiteSpace: 'nowrap',
          }}
        >
          +{amount} XP ⚡
        </motion.div>
      )}
    </AnimatePresence>
  );
};
