import React from 'react';
import { motion } from 'framer-motion';
import { getLevelFromXP, LEVEL_NAMES } from '../../utils/xpEngine';

interface XPBarProps {
  xp: number;
  compact?: boolean;
}

export const XPBar: React.FC<XPBarProps> = ({ xp, compact = false }) => {
  const info = getLevelFromXP(xp);

  if (compact) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: 'rgba(249,115,22,0.08)',
          border: '1px solid rgba(249,115,22,0.2)',
          borderRadius: '14px',
          padding: '8px 14px',
        }}
      >
        {/* Level badge */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F97316, #EA580C)',
            borderRadius: '8px',
            padding: '4px 8px',
            fontSize: '0.7rem',
            fontWeight: 900,
            fontFamily: 'var(--font-display)',
            color: '#fff',
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 8px rgba(249,115,22,0.35)',
          }}
        >
          ⚡ LVL {info.level}
        </div>

        {/* Name */}
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.82rem',
            color: '#F97316',
            whiteSpace: 'nowrap',
          }}
        >
          {info.name}
        </span>

        {/* XP bar */}
        <div style={{ flex: 1, minWidth: '60px' }}>
          <div
            style={{
              width: '100%',
              height: '6px',
              background: '#2A2A2A',
              borderRadius: '100px',
              overflow: 'hidden',
            }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${info.progressPct}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, #F97316, #FBBF24)',
                borderRadius: '100px',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.35) 50%, transparent 100%)',
                  width: '40%',
                  animation: 'shimmer 3s ease-in-out infinite',
                }}
              />
            </motion.div>
          </div>
        </div>

        {/* XP label */}
        <span
          style={{
            fontSize: '0.7rem',
            color: 'var(--text-secondary)',
            whiteSpace: 'nowrap',
            fontFamily: 'var(--font-body)',
          }}
        >
          {info.isMaxLevel ? 'MAX' : `${info.currentXP}/${info.nextLevelXP}`}
        </span>
      </div>
    );
  }

  // Full size
  return (
    <div style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F97316, #EA580C)',
              borderRadius: '10px',
              padding: '5px 12px',
              fontSize: '0.82rem',
              fontWeight: 900,
              fontFamily: 'var(--font-display)',
              color: '#fff',
              boxShadow: '0 2px 10px rgba(249,115,22,0.4)',
            }}
          >
            ⚡ Level {info.level} — {info.name}
          </div>
        </div>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-body)' }}>
          {info.isMaxLevel ? '🏆 MAX LEVEL' : `${info.currentXP} / ${info.nextLevelXP} XP`}
        </span>
      </div>

      {/* Bar */}
      <div
        style={{
          width: '100%',
          height: '10px',
          background: '#2A2A2A',
          borderRadius: '100px',
          overflow: 'hidden',
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${info.progressPct}%` }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
          style={{
            height: '100%',
            background: 'linear-gradient(90deg, #F97316, #FBBF24)',
            borderRadius: '100px',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 0 8px rgba(249,115,22,0.5)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
              width: '40%',
              animation: 'shimmer 3s ease-in-out infinite',
            }}
          />
        </motion.div>
      </div>

      {/* Next level hint */}
      {!info.isMaxLevel && (
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '5px', textAlign: 'right' }}>
          {info.nextLevelXP - info.currentXP} XP to {LEVEL_NAMES[info.level] ?? 'Max'}
        </p>
      )}
    </div>
  );
};
