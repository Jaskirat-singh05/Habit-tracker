import React from 'react';
import { motion } from 'framer-motion';
import { Habit, HabitLog, LogStatus } from '../../types';
import { Check, X, SkipForward } from 'lucide-react';
import { clsx } from 'clsx';

interface HabitCardProps {
  habit: Habit;
  log?: HabitLog;
  onToggle: (status: LogStatus) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, log, onToggle }) => {
  const status = log?.status || 'none';

  const isDone    = status === 'done';
  const isFailed  = status === 'failed';
  const isSkipped = status === 'skipped';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.15 }}
      style={{
        background: isDone
          ? 'rgba(34, 197, 94, 0.06)'
          : isFailed
          ? 'rgba(239, 68, 68, 0.06)'
          : 'var(--bg-surface)',
        borderRadius: '20px',
        border: `1px solid ${isDone ? 'rgba(34,197,94,0.2)' : isFailed ? 'rgba(239,68,68,0.2)' : 'var(--border-default)'}`,
        borderLeft: `4px solid ${isDone ? '#22C55E' : isFailed ? '#EF4444' : '#F97316'}`,
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        transition: 'box-shadow 0.2s ease',
        boxShadow: isDone
          ? '0 0 16px rgba(34,197,94,0.1)'
          : '0 0 0 transparent',
      }}
      className="hover:shadow-[0_0_20px_rgba(249,115,22,0.08)]"
    >
      {/* Left: icon + info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '22px',
            background: `linear-gradient(135deg, rgba(249,115,22,0.15), rgba(251,191,36,0.08))`,
            border: '1px solid rgba(249,115,22,0.2)',
          }}
        >
          {habit.icon}
        </div>
        <div>
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '1rem',
              color: 'var(--text-primary)',
              marginBottom: '2px',
            }}
          >
            {habit.name}
          </h3>
          <div
            style={{
              display: 'flex',
              gap: '6px',
              fontSize: '0.72rem',
              color: 'var(--text-secondary)',
              fontFamily: 'var(--font-body)',
            }}
          >
            <span>{habit.category}</span>
            <span>•</span>
            <span>{habit.timeOfDay}</span>
          </div>
        </div>
      </div>

      {/* Right: action buttons */}
      <div style={{ display: 'flex', gap: '8px' }}>
        {/* Done */}
        <button
          onClick={() => onToggle('done')}
          title="Mark as done"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            borderRadius: '12px',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: 'none',
            transition: 'all 0.15s ease',
            background: isDone ? '#22C55E' : 'rgba(255,255,255,0.05)',
            color: isDone ? '#fff' : 'var(--text-secondary)',
            boxShadow: isDone ? '0 2px 12px rgba(34,197,94,0.35)' : 'none',
            transform: isDone ? 'scale(1.05)' : 'scale(1)',
          }}
          className="ripple-btn"
        >
          <Check style={{ width: '15px', height: '15px' }} />
          <span className="hidden sm:inline">Done</span>
        </button>

        {/* Fail */}
        <button
          onClick={() => onToggle('failed')}
          title="Mark as failed"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            borderRadius: '12px',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: 'none',
            transition: 'all 0.15s ease',
            background: isFailed ? '#EF4444' : 'rgba(255,255,255,0.05)',
            color: isFailed ? '#fff' : 'var(--text-secondary)',
            boxShadow: isFailed ? '0 2px 12px rgba(239,68,68,0.3)' : 'none',
            transform: isFailed ? 'scale(1.05)' : 'scale(1)',
          }}
          className="ripple-btn"
        >
          <X style={{ width: '15px', height: '15px' }} />
          <span className="hidden sm:inline">Skip</span>
        </button>
      </div>
    </motion.div>
  );
};
