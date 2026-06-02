import React from 'react';
import { motion } from 'framer-motion';
import { Habit, HabitLog, LogStatus } from '../../types';
import { Check, X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface HabitCardProps {
  habit: Habit;
  log?: HabitLog;
  onToggle: (status: LogStatus) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, log, onToggle }) => {
  const statusColors = {
    done: 'border-l-[var(--success)] bg-[var(--success)]/10',
    skipped: 'border-l-transparent',
    failed: 'border-l-[var(--danger)] bg-[var(--danger)]/10',
    none: 'border-l-transparent',
  };

  const status = log?.status || 'none';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={twMerge(
        clsx(
          'glass-card p-4 flex items-center justify-between border-l-4 transition-colors duration-300',
          statusColors[status]
        )
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
          style={{ backgroundColor: `${habit.color}20` }}
        >
          {habit.icon}
        </div>
        <div>
          <h3 className="font-bold text-lg">{habit.name}</h3>
          <div className="flex gap-2 text-xs font-mono text-[var(--text-secondary)]">
            <span>{habit.category}</span>
            <span>&bull;</span>
            <span>{habit.timeOfDay}</span>
          </div>
        </div>
      </div>
      <div className="flex gap-3">
        <button
          onClick={() => onToggle('done')}
          title="Completed"
          className={clsx(
            'flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all',
            status === 'done'
              ? 'bg-[var(--success)] text-white shadow-lg scale-105'
              : 'bg-white/5 text-[var(--text-secondary)] hover:bg-[var(--success)]/20 hover:text-[var(--success)]'
          )}
        >
          <Check className="w-4 h-4" />
          <span className="hidden sm:inline">Done</span>
        </button>
        <button
          onClick={() => onToggle('failed')}
          title="Not Completed"
          className={clsx(
            'flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all',
            status === 'failed'
              ? 'bg-[var(--danger)] text-white shadow-lg scale-105'
              : 'bg-white/5 text-[var(--text-secondary)] hover:bg-[var(--danger)]/20 hover:text-[var(--danger)]'
          )}
        >
          <X className="w-4 h-4" />
          <span className="hidden sm:inline">Skip</span>
        </button>
      </div>
    </motion.div>
  );
};
