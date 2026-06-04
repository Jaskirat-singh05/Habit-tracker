import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getLevelFromXP, LEVEL_NAMES } from '../../utils/xpEngine';

interface LevelUpModalProps {
  show: boolean;
  newLevel: number;
  onClose: () => void;
}

/** CSS confetti particle */
const Particle: React.FC<{ delay: number; x: number; color: string; size: number }> = ({ delay, x, color, size }) => (
  <motion.div
    initial={{ y: -20, x, opacity: 1, scale: 0 }}
    animate={{ y: 400, opacity: 0, scale: 1, rotate: Math.random() * 360 }}
    transition={{ duration: 2 + Math.random(), delay, ease: 'easeIn' }}
    style={{
      position: 'absolute',
      top: 0,
      left: `${x}%`,
      width: size,
      height: size * 1.4,
      borderRadius: '2px',
      background: color,
      pointerEvents: 'none',
    }}
  />
);

const CONFETTI_COLORS = ['#F97316', '#FBBF24', '#FFFFFF', '#FCD34D', '#FB923C', '#FDE68A'];

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ show, newLevel, onClose }) => {
  const levelName = LEVEL_NAMES[newLevel - 1] ?? 'Unstoppable';

  // Auto-close after 4s
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [show, onClose]);

  const particles = Array.from({ length: 32 }, (_, i) => ({
    id: i,
    delay: Math.random() * 0.8,
    x: Math.random() * 100,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    size: 6 + Math.random() * 8,
  }));

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '0',
            overflow: 'hidden',
            cursor: 'pointer',
          }}
        >
          {/* Confetti */}
          {particles.map(p => (
            <Particle key={p.id} delay={p.delay} x={p.x} color={p.color} size={p.size} />
          ))}

          {/* Modal card */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            onClick={e => e.stopPropagation()}
            style={{
              background: 'linear-gradient(135deg, #1A1A1A 0%, #222222 100%)',
              border: '2px solid rgba(249,115,22,0.5)',
              borderRadius: '28px',
              padding: '48px 40px',
              textAlign: 'center',
              maxWidth: '340px',
              width: '90%',
              boxShadow: '0 0 60px rgba(249,115,22,0.3), 0 24px 60px rgba(0,0,0,0.8)',
              position: 'relative',
              zIndex: 1,
            }}
          >
            {/* Glow ring */}
            <div
              style={{
                position: 'absolute',
                inset: '-2px',
                borderRadius: '30px',
                background: 'linear-gradient(135deg, #F97316, #FBBF24, #F97316)',
                zIndex: -1,
                filter: 'blur(8px)',
                opacity: 0.4,
              }}
            />

            <motion.div
              animate={{ scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] }}
              transition={{ duration: 0.6, repeat: 2 }}
              style={{ fontSize: '4rem', marginBottom: '12px' }}
            >
              ⚡
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 900,
                fontSize: '2.2rem',
                letterSpacing: '-0.03em',
                background: 'linear-gradient(135deg, #F97316, #FBBF24)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                marginBottom: '6px',
              }}
            >
              LEVEL UP!
            </motion.h2>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              <div
                style={{
                  display: 'inline-block',
                  background: 'linear-gradient(135deg, #F97316, #EA580C)',
                  borderRadius: '12px',
                  padding: '6px 18px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  color: '#fff',
                  marginBottom: '12px',
                  boxShadow: '0 4px 16px rgba(249,115,22,0.4)',
                }}
              >
                Level {newLevel} — {levelName}
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                marginBottom: '24px',
              }}
            >
              Keep building those habits. You're unstoppable! 🔥
            </motion.p>

            <button
              onClick={onClose}
              style={{
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
                color: '#fff',
                border: 'none',
                borderRadius: '14px',
                padding: '12px 32px',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(249,115,22,0.4)',
              }}
            >
              Let's Go! 🚀
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
