import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { Link } from 'react-router-dom';
import { Trophy, ChevronRight, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { getLevelFromXP } from '../utils/xpEngine';
import { calculateStreak } from '../utils/streakCalc';
import { differenceInDays } from 'date-fns';
import { XPBar } from '../components/ui/XPBar';
import { BADGE_DEFINITIONS } from '../utils/badgeEngine';

export const Profile: React.FC = () => {
  const { state } = useAppContext();
  const { user, habits, logs } = state;
  const [lockedBadgeTip, setLockedBadgeTip] = useState<string | null>(null);

  const levelInfo = getLevelFromXP(user.xp ?? 0);
  const initials  = (user.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  // Stats
  const activeHabits = habits.filter(h => !h.archived);
  const totalDone    = logs.filter(l => l.status === 'done').length;
  const bestStreak   = activeHabits.reduce((acc, h) => {
    const { bestStreak } = calculateStreak(h.id, logs);
    return Math.max(acc, bestStreak);
  }, 0);
  const daysActive   = differenceInDays(new Date(), new Date(user.joinedAt || new Date())) + 1;
  const avgPct       = (() => {
    if (!logs.length || !activeHabits.length) return 0;
    const byDate: Record<string, { done: number; total: number }> = {};
    logs.forEach(l => {
      if (!byDate[l.date]) byDate[l.date] = { done: 0, total: 0 };
      byDate[l.date].total++;
      if (l.status === 'done') byDate[l.date].done++;
    });
    const pcts = Object.values(byDate).map(d => d.total > 0 ? (d.done / d.total) * 100 : 0);
    return Math.round(pcts.reduce((a, b) => a + b, 0) / (pcts.length || 1));
  })();

  const earnedIds = new Set(user.earnedBadges.map(b => b.badgeId));

  const statCards = [
    { icon: '🔥', label: 'Best Streak',    value: `${bestStreak}d`,   color: '#F97316' },
    { icon: '✅', label: 'Total Done',      value: totalDone,           color: '#22C55E' },
    { icon: '📅', label: 'Days Active',     value: daysActive,          color: '#FBBF24' },
    { icon: '💯', label: 'Avg Completion',  value: `${avgPct}%`,       color: '#F97316' },
  ];

  return (
    <div className="page-enter" style={{ padding: '24px 20px', maxWidth: '680px', margin: '0 auto', paddingBottom: '100px' }}>

      {/* ── Avatar + Name + Level ── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: '28px',
        }}
      >
        {/* Avatar circle */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          style={{
            width: '96px',
            height: '96px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #F97316, #FBBF24)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-display)',
            fontWeight: 900,
            fontSize: '2.2rem',
            color: '#fff',
            marginBottom: '14px',
            boxShadow: '0 0 32px rgba(249,115,22,0.4), 0 8px 24px rgba(0,0,0,0.4)',
          }}
        >
          {initials}
        </motion.div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.8rem', letterSpacing: '-0.02em', marginBottom: '6px' }}>
          {user.name || 'Champion'}
        </h1>

        {/* Level badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'linear-gradient(135deg, #F97316, #EA580C)',
            borderRadius: '100px',
            padding: '6px 16px',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '0.85rem',
            color: '#fff',
            boxShadow: '0 4px 14px rgba(249,115,22,0.4)',
            marginBottom: '20px',
          }}
        >
          ⚡ Level {levelInfo.level} — {levelInfo.name}
        </div>

        {/* Full XP bar */}
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <XPBar xp={user.xp ?? 0} />
        </div>
      </motion.div>

      {/* ── Stats Grid ── */}
      <section style={{ marginBottom: '28px' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', marginBottom: '14px' }}>
          Your Stats
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {statCards.map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              style={{
                background: 'var(--bg-surface)',
                borderRadius: '18px',
                border: '1px solid var(--border-default)',
                padding: '18px',
                textAlign: 'center',
              }}
            >
              <p style={{ fontSize: '1.6rem', marginBottom: '6px' }}>{card.icon}</p>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: '1.6rem',
                  color: card.color,
                  textShadow: `0 0 14px ${card.color}40`,
                  lineHeight: 1,
                  marginBottom: '4px',
                }}
              >
                {card.value}
              </p>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{card.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Achievements ── */}
      <section style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Trophy style={{ width: '18px', height: '18px', color: '#FBBF24' }} />
            Achievements
          </h2>
          <Link
            to="/badges"
            style={{
              fontSize: '0.8rem', fontWeight: 700, color: '#F97316',
              textDecoration: 'none', fontFamily: 'var(--font-display)',
              display: 'flex', alignItems: 'center', gap: '3px',
            }}
          >
            View All <ChevronRight style={{ width: '14px', height: '14px' }} />
          </Link>
        </div>

        {/* Horizontal scroll row */}
        <div
          style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}
          className="hide-scrollbar"
        >
          {BADGE_DEFINITIONS.map(badge => {
            const earned = earnedIds.has(badge.id);
            return (
              <motion.div
                key={badge.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => !earned && setLockedBadgeTip(lockedBadgeTip === badge.id ? null : badge.id)}
                style={{
                  flexShrink: 0,
                  width: '80px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  position: 'relative',
                  cursor: earned ? 'default' : 'pointer',
                }}
              >
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.7rem',
                    background: earned
                      ? 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(251,191,36,0.12))'
                      : '#1A1A1A',
                    border: earned
                      ? '2px solid rgba(249,115,22,0.4)'
                      : '2px solid #2A2A2A',
                    boxShadow: earned ? '0 0 16px rgba(249,115,22,0.25)' : 'none',
                    filter: earned ? 'none' : 'grayscale(1) brightness(0.4)',
                    transition: 'all 0.2s',
                  }}
                >
                  {earned ? badge.icon : <Lock style={{ width: '20px', height: '20px', color: '#525252' }} />}
                </div>
                <p
                  style={{
                    fontSize: '0.62rem',
                    textAlign: 'center',
                    fontFamily: 'var(--font-display)',
                    fontWeight: earned ? 700 : 500,
                    color: earned ? '#F97316' : 'var(--text-muted)',
                    lineHeight: 1.3,
                  }}
                >
                  {badge.name}
                </p>

                {/* Lock tip tooltip */}
                {!earned && lockedBadgeTip === badge.id && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      position: 'absolute',
                      bottom: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      marginBottom: '8px',
                      background: '#222222',
                      border: '1px solid #2A2A2A',
                      borderRadius: '10px',
                      padding: '8px 10px',
                      fontSize: '0.7rem',
                      color: 'var(--text-secondary)',
                      whiteSpace: 'normal',
                      zIndex: 20,
                      boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
                      maxWidth: '180px',
                      textAlign: 'center',
                    }}
                  >
                    🔒 {badge.requirement}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── Settings Links ── */}
      <section>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', marginBottom: '12px' }}>
          App
        </h2>
        <div
          style={{
            background: 'var(--bg-surface)',
            borderRadius: '18px',
            border: '1px solid var(--border-default)',
            overflow: 'hidden',
          }}
        >
          {[
            { label: 'Edit Profile',    to: '/settings',  emoji: '👤' },
            { label: 'Achievements',    to: '/badges',    emoji: '🏅' },
            { label: 'Progress Stats',  to: '/progress',  emoji: '📊' },
            { label: 'Settings',        to: '/settings',  emoji: '⚙️' },
          ].map((item, i, arr) => (
            <Link
              key={i}
              to={item.to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '16px 20px',
                borderBottom: i < arr.length - 1 ? '1px solid var(--border-default)' : 'none',
                textDecoration: 'none',
                color: 'var(--text-primary)',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <span style={{ fontSize: '1.2rem' }}>{item.emoji}</span>
              <span style={{ flex: 1, fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '0.9rem' }}>
                {item.label}
              </span>
              <ChevronRight style={{ width: '16px', height: '16px', color: 'var(--text-muted)' }} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
