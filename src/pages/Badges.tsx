import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { BADGE_DEFINITIONS } from '../utils/badgeEngine';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Trophy } from 'lucide-react';

const CATEGORIES = ['All', 'Streaks', 'Completion', 'Consistency', 'Milestones'] as const;

export const Badges: React.FC = () => {
  const { state } = useAppContext();
  const earned    = state.user.earnedBadges;
  const earnedIds = new Set(earned.map(e => e.badgeId));
  const [filter, setFilter]     = useState<typeof CATEGORIES[number]>('All');
  const [selectedBadge, setSelectedBadge] = useState<string | null>(null);

  const filtered = BADGE_DEFINITIONS.filter(b =>
    filter === 'All' ? true : b.category === filter
  );

  const earnedCount = BADGE_DEFINITIONS.filter(b => earnedIds.has(b.id)).length;

  return (
    <div className="page-enter" style={{ padding: '24px 20px', maxWidth: '780px', margin: '0 auto', paddingBottom: '100px' }}>

      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <Trophy style={{ width: '24px', height: '24px', color: '#FBBF24' }} />
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', letterSpacing: '-0.02em' }}>
            Achievements
          </h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          {earnedCount} of {BADGE_DEFINITIONS.length} badges unlocked
        </p>
        {/* Overall progress bar */}
        <div style={{ marginTop: '12px' }}>
          <div className="progress-bar-track" style={{ height: '6px' }}>
            <motion.div
              className="progress-bar-fill"
              style={{ height: '6px' }}
              initial={{ width: '0%' }}
              animate={{ width: `${(earnedCount / BADGE_DEFINITIONS.length) * 100}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>

      {/* Category filters */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`filter-pill ${filter === cat ? 'active' : 'inactive'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Badge grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '16px' }}>
        <AnimatePresence mode="popLayout">
          {filtered.map((badge, i) => {
            const isEarned   = earnedIds.has(badge.id);
            const isSelected = selectedBadge === badge.id;
            const earnedAt   = earned.find(e => e.badgeId === badge.id)?.earnedAt;

            return (
              <motion.div
                key={badge.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: i * 0.04, duration: 0.25 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedBadge(isSelected ? null : badge.id)}
                style={{
                  background:   isEarned
                    ? 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(251,191,36,0.06))'
                    : 'var(--bg-surface)',
                  borderRadius: '20px',
                  border:       `2px solid ${isEarned ? 'rgba(249,115,22,0.35)' : isSelected ? 'rgba(249,115,22,0.2)' : 'var(--border-default)'}`,
                  padding:      '20px 16px',
                  display:      'flex',
                  flexDirection: 'column',
                  alignItems:   'center',
                  textAlign:    'center',
                  cursor:       'pointer',
                  boxShadow:    isEarned ? '0 0 20px rgba(249,115,22,0.12)' : 'none',
                  transition:   'all 0.2s ease',
                }}
              >
                {/* Badge icon */}
                <div
                  style={{
                    width:     '64px',
                    height:    '64px',
                    borderRadius: '50%',
                    display:   'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize:  '2rem',
                    marginBottom: '10px',
                    background:  isEarned
                      ? 'radial-gradient(circle, rgba(249,115,22,0.2), rgba(251,191,36,0.08))'
                      : '#222222',
                    border: isEarned ? '2px solid rgba(249,115,22,0.3)' : '2px solid #2A2A2A',
                    boxShadow: isEarned ? '0 0 18px rgba(249,115,22,0.3), inset 0 0 10px rgba(249,115,22,0.05)' : 'none',
                    filter:    isEarned ? 'none' : 'grayscale(1) brightness(0.35)',
                  }}
                >
                  {isEarned ? badge.icon : <Lock style={{ width: '22px', height: '22px', color: '#525252' }} />}
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: isEarned ? 800 : 600,
                    fontSize:   '0.82rem',
                    color:      isEarned ? '#F97316' : 'var(--text-muted)',
                    marginBottom: '4px',
                    lineHeight: 1.3,
                  }}
                >
                  {badge.name}
                </h3>

                <p style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {badge.desc}
                </p>

                {isEarned && (
                  <span
                    style={{
                      marginTop: '8px',
                      fontSize:  '0.62rem',
                      background: 'rgba(34,197,94,0.12)',
                      color:     '#22C55E',
                      padding:   '3px 8px',
                      borderRadius: '100px',
                      fontWeight: 700,
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    ✓ Unlocked
                  </span>
                )}

                {!isEarned && (
                  <span
                    style={{
                      marginTop:  '8px',
                      fontSize:   '0.62rem',
                      background: 'rgba(249,115,22,0.08)',
                      color:      '#F97316',
                      padding:    '3px 8px',
                      borderRadius: '100px',
                      fontWeight: 700,
                      fontFamily: 'var(--font-display)',
                      opacity:    0.8,
                    }}
                  >
                    {badge.requirement}
                  </span>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Category breakdown */}
      <div style={{ marginTop: '32px' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', marginBottom: '14px' }}>
          By Category
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {(['Streaks', 'Completion', 'Consistency', 'Milestones'] as const).map(cat => {
            const total     = BADGE_DEFINITIONS.filter(b => b.category === cat).length;
            const earnedCat = BADGE_DEFINITIONS.filter(b => b.category === cat && earnedIds.has(b.id)).length;
            const pct       = total > 0 ? (earnedCat / total) * 100 : 0;
            return (
              <div key={cat}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{cat}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{earnedCat}/{total}</span>
                </div>
                <div className="progress-bar-track" style={{ height: '6px' }}>
                  <motion.div
                    className="progress-bar-fill"
                    style={{ height: '6px' }}
                    initial={{ width: '0%' }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
