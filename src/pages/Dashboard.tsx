import React, { useState, useCallback } from 'react';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Plus, Flame, CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getLevelFromXP } from '../utils/xpEngine';
import { calculateStreak } from '../utils/streakCalc';
import { XPBar } from '../components/ui/XPBar';
import { XPPopup } from '../components/ui/XPPopup';
import { LevelUpModal } from '../components/ui/LevelUpModal';
import { QuoteCard } from '../components/ui/QuoteCard';
import { LogStatus } from '../types';

/* ─── XP chip on each card ─── */
const XP_CHIP = () => (
  <span
    style={{
      fontSize: '0.65rem',
      fontWeight: 800,
      fontFamily: 'var(--font-display)',
      color: '#F97316',
      background: 'rgba(249,115,22,0.12)',
      border: '1px solid rgba(249,115,22,0.25)',
      borderRadius: '100px',
      padding: '2px 7px',
    }}
  >
    +10 XP
  </span>
);

/* ─── Single habit row on the home screen ─── */
interface HomeHabitRowProps {
  habit: any;
  log?: any;
  todayStr: string;
  onAction: (habitId: string, status: LogStatus) => void;
}

const HomeHabitRow: React.FC<HomeHabitRowProps> = ({ habit, log, todayStr, onAction }) => {
  const [showXP, setShowXP] = useState(false);
  const [xpAmount, setXpAmount] = useState(10);
  const status  = log?.status;
  const isDone  = status === 'done';
  const isFailed = status === 'failed';

  const handleDone = () => {
    if (isDone) return;
    setShowXP(true);
    onAction(habit.id, 'done');
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileTap={{ scale: 0.98 }}
      style={{
        position: 'relative',
        background: isDone
          ? 'rgba(34,197,94,0.06)'
          : 'var(--bg-surface)',
        borderRadius: '20px',
        border: `1px solid ${isDone ? 'rgba(34,197,94,0.2)' : 'var(--border-default)'}`,
        borderLeft: `4px solid ${isDone ? '#22C55E' : '#F97316'}`,
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        transition: 'box-shadow 0.2s ease',
      }}
      className={isDone ? '' : 'hover:shadow-[0_0_20px_rgba(249,115,22,0.08)]'}
    >
      {/* XP float */}
      <XPPopup amount={xpAmount} show={showXP} onDone={() => setShowXP(false)} />

      {/* Left: icon + info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            background: 'linear-gradient(135deg, rgba(249,115,22,0.14), rgba(251,191,36,0.07))',
            border: '1px solid rgba(249,115,22,0.2)',
            filter: isDone ? 'grayscale(0.3)' : 'none',
          }}
        >
          {habit.icon}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '2px' }}>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.95rem',
                color: isDone ? 'var(--text-secondary)' : 'var(--text-primary)',
                textDecoration: isDone ? 'line-through' : 'none',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {habit.name}
            </h3>
            {!isDone && <XP_CHIP />}
          </div>
          <div
            style={{
              fontSize: '0.72rem',
              color: 'var(--text-secondary)',
            }}
          >
            {habit.category} • {habit.timeOfDay}
          </div>
        </div>
      </div>

      {/* Right: action buttons */}
      <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={handleDone}
          title="Mark done"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: 'none',
            cursor: isDone ? 'default' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isDone ? '#22C55E' : 'rgba(34,197,94,0.1)',
            color: isDone ? '#fff' : '#22C55E',
            boxShadow: isDone ? '0 0 12px rgba(34,197,94,0.4)' : 'none',
            transition: 'all 0.15s ease',
          }}
        >
          <CheckCircle2 style={{ width: '18px', height: '18px' }} />
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => onAction(habit.id, 'failed')}
          title="Mark failed"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isFailed ? '#EF4444' : 'rgba(255,255,255,0.05)',
            color: isFailed ? '#fff' : 'var(--text-muted)',
            boxShadow: isFailed ? '0 0 12px rgba(239,68,68,0.3)' : 'none',
            transition: 'all 0.15s ease',
          }}
        >
          <X style={{ width: '16px', height: '16px' }} />
        </motion.button>
      </div>
    </motion.div>
  );
};

/* ═══════════════════════════════════
   DASHBOARD
   ═══════════════════════════════════ */
export const Dashboard: React.FC = () => {
  const { state }        = useAppContext();
  const { logHabit }     = useAppActions();
  const { habits, logs, user } = state;
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const [showLevelUp, setShowLevelUp]   = useState(false);
  const [levelUpLevel, setLevelUpLevel] = useState(1);

  const todaysHabits   = habits.filter(h => !h.archived);
  const todaysLogs     = logs.filter(l => l.date === todayStr);
  const completedToday = todaysLogs.filter(l => l.status === 'done').length;
  const totalToday     = todaysHabits.length;
  const progressPct    = totalToday > 0 ? (completedToday / totalToday) * 100 : 0;

  // Highest current streak across all habits
  const maxStreak = todaysHabits.reduce((acc, h) => {
    const { currentStreak } = calculateStreak(h.id, logs);
    return Math.max(acc, currentStreak);
  }, 0);

  const levelInfo = getLevelFromXP(user.xp ?? 0);

  // Ring SVG
  const radius      = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset  = circumference - (progressPct / 100) * circumference;

  const handleAction = useCallback(
    (habitId: string, status: LogStatus) => {
      const prevLevel  = getLevelFromXP(user.xp ?? 0).level;
      const xpGained   = logHabit(habitId, todayStr, status);
      if (status === 'done' && xpGained > 0) {
        // Check level up — optimistically compute new level
        const newXP    = (user.xp ?? 0) + xpGained;
        const newLevel = getLevelFromXP(newXP).level;
        if (newLevel > prevLevel) {
          setTimeout(() => {
            setLevelUpLevel(newLevel);
            setShowLevelUp(true);
          }, 800);
        }
      }
    },
    [logHabit, todayStr, user.xp]
  );

  const pendingHabits   = todaysHabits.filter(h => {
    const log = todaysLogs.find(l => l.habitId === h.id);
    return !log || log.status !== 'done';
  });
  const completedHabits = todaysHabits.filter(h => {
    const log = todaysLogs.find(l => l.habitId === h.id);
    return log?.status === 'done';
  });

  return (
    <>
      <LevelUpModal
        show={showLevelUp}
        newLevel={levelUpLevel}
        onClose={() => setShowLevelUp(false)}
      />

      <div
        className="page-enter"
        style={{ padding: '24px 20px', maxWidth: '680px', margin: '0 auto', paddingBottom: '100px' }}
      >
        {/* ── Header ── */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          style={{ marginBottom: '16px' }}
        >
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
            {format(new Date(), 'EEEE, MMMM d')}
          </p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'clamp(1.8rem, 6vw, 2.4rem)', letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: '16px' }}>
            Hello,{' '}
            <span style={{ color: '#F97316', textShadow: '0 0 24px rgba(249,115,22,0.3)' }}>
              {user.name}
            </span>{' '}
            👋
          </h1>

          {/* Daily quote */}
          <QuoteCard />
        </motion.header>

        {/* ── XP Bar Widget ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          style={{ marginBottom: '20px' }}
        >
          <XPBar xp={user.xp ?? 0} compact />
        </motion.div>

        {/* ── Progress Summary Card ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          style={{
            background: 'var(--bg-surface)',
            borderRadius: '24px',
            border: '1px solid var(--border-default)',
            padding: '20px 24px',
            marginBottom: '28px',
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            position: 'relative',
            boxShadow: '0 4px 30px rgba(0,0,0,0.4)',
          }}
        >
          {/* Streak badge top-right */}
          {maxStreak > 0 && (
            <div
              style={{
                position: 'absolute',
                top: '14px',
                right: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                background: 'rgba(249,115,22,0.1)',
                border: '1px solid rgba(249,115,22,0.25)',
                borderRadius: '100px',
                padding: '4px 10px',
              }}
            >
              <span className="streak-fire" style={{ fontSize: '14px' }}>🔥</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.8rem', color: '#F97316' }}>
                {maxStreak} streak
              </span>
            </div>
          )}

          {/* Ring SVG */}
          <div style={{ flexShrink: 0, position: 'relative' }}>
            <svg width="104" height="104" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="52" cy="52" r={radius} stroke="#2A2A2A" strokeWidth="9" fill="none" />
              <motion.circle
                cx="52" cy="52" r={radius}
                stroke="url(#dashGrad)"
                strokeWidth="9"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: strokeOffset }}
                transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
              />
              <defs>
                <linearGradient id="dashGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#FBBF24" />
                </linearGradient>
              </defs>
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.5rem', color: '#F97316', lineHeight: 1 }}>
                {completedToday}
              </span>
              <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>of {totalToday}</span>
            </div>
          </div>

          {/* Right text */}
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', marginBottom: '4px' }}>
              {completedToday === totalToday && totalToday > 0
                ? '🎉 All done today!'
                : `${totalToday - completedToday} remaining`}
            </p>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              {progressPct >= 100 ? 'Absolutely crushed it! 🏆' : progressPct >= 50 ? "Over halfway — keep it up!" : "Let's get moving 🔥"}
            </p>
            {/* Progress bar */}
            <div className="progress-bar-track" style={{ height: '7px' }}>
              <motion.div
                className="progress-bar-fill"
                style={{ height: '7px' }}
                initial={{ width: '0%' }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.4 }}
              />
            </div>
            <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '5px' }}>
              {Math.round(progressPct)}% complete
            </p>
          </div>
        </motion.div>

        {/* ── Today's Habits ── */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.15rem' }}>
              Today's Habits
            </h2>
            <Link
              to="/habits/new"
              style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                fontSize: '0.85rem', fontWeight: 700, color: '#F97316',
                textDecoration: 'none', fontFamily: 'var(--font-display)',
              }}
            >
              <Plus style={{ width: '15px', height: '15px' }} /> Add
            </Link>
          </div>

          {todaysHabits.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                textAlign: 'center', padding: '40px 20px',
                background: 'var(--bg-surface)', borderRadius: '20px',
                border: '1px dashed #2A2A2A',
              }}
            >
              <p style={{ fontSize: '3rem', marginBottom: '10px' }}>🌱</p>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: '6px' }}>No habits yet</p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>Add your first habit to start earning XP!</p>
              <Link to="/habits/new" className="btn-primary" style={{ display: 'inline-flex', textDecoration: 'none' }}>
                <Plus style={{ width: '15px', height: '15px' }} /> Add Habit
              </Link>
            </motion.div>
          ) : (
            <>
              {/* Pending habits */}
              <AnimatePresence>
                {pendingHabits.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                    {pendingHabits.map(habit => {
                      const log = todaysLogs.find(l => l.habitId === habit.id);
                      return (
                        <HomeHabitRow
                          key={habit.id}
                          habit={habit}
                          log={log}
                          todayStr={todayStr}
                          onAction={handleAction}
                        />
                      );
                    })}
                  </div>
                )}
              </AnimatePresence>

              {/* Completed section */}
              <AnimatePresence>
                {completedHabits.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                      <div style={{ flex: 1, height: '1px', background: 'var(--border-default)' }} />
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        ✓ Completed ({completedHabits.length})
                      </span>
                      <div style={{ flex: 1, height: '1px', background: 'var(--border-default)' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {completedHabits.map(habit => {
                        const log = todaysLogs.find(l => l.habitId === habit.id);
                        return (
                          <HomeHabitRow
                            key={habit.id}
                            habit={habit}
                            log={log}
                            todayStr={todayStr}
                            onAction={handleAction}
                          />
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </section>

        <div style={{ textAlign: 'center', fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '36px' }}>
          Developed by Jaskirat
        </div>
      </div>
    </>
  );
};
