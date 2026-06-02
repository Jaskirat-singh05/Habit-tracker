import React from 'react';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { format } from 'date-fns';
import { HabitCard } from '../components/ui/HabitCard';
import { CheckCircle2, Circle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { state } = useAppContext();
  const { logHabit } = useAppActions();
  const { habits, logs, user } = state;
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const todaysHabits = habits.filter(h => !h.archived);
  const todaysLogs = logs.filter(l => l.date === todayStr);
  const completedToday = todaysLogs.filter(l => l.status === 'done').length;
  const totalToday = todaysHabits.length;
  const remaining = totalToday - completedToday;

  return (
    <div className="p-5 max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <header>
        <p className="text-[var(--text-secondary)] font-mono text-sm">{format(new Date(), 'EEEE, MMMM d')}</p>
        <h1 className="text-3xl font-bold mt-1 font-display">Hello, {user.name} 👋</h1>
      </header>

      {/* Summary Bar */}
      <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-default)] flex items-center gap-5">
        <div className="flex items-center gap-3 flex-1">
          <CheckCircle2 className="w-8 h-8 text-[var(--accent-emerald)]" />
          <div>
            <p className="text-2xl font-bold font-mono">{completedToday} / {totalToday}</p>
            <p className="text-sm text-[var(--text-secondary)]">Completed today</p>
          </div>
        </div>
        {remaining > 0 && (
          <div className="flex items-center gap-3">
            <Circle className="w-8 h-8 text-[var(--text-muted)]" />
            <div>
              <p className="text-2xl font-bold font-mono">{remaining}</p>
              <p className="text-sm text-[var(--text-secondary)]">Remaining</p>
            </div>
          </div>
        )}
        {remaining === 0 && totalToday > 0 && (
          <p className="text-[var(--accent-emerald)] font-bold text-sm">🎉 All done!</p>
        )}
      </div>

      {/* Today's Habits */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold font-display">Today's Habits</h2>
          <Link
            to="/habits/new"
            className="flex items-center gap-1 text-sm text-[var(--accent-indigo)] hover:opacity-80 transition-opacity font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Habit
          </Link>
        </div>

        {todaysHabits.length === 0 ? (
          <div className="text-center p-10 glass-card border-dashed space-y-3">
            <p className="text-4xl">🌱</p>
            <p className="font-bold text-lg">No habits yet</p>
            <p className="text-[var(--text-secondary)] text-sm">Add your first habit to start tracking!</p>
            <Link
              to="/habits/new"
              className="inline-flex items-center gap-2 mt-2 bg-[var(--accent-indigo)] text-white px-5 py-2.5 rounded-xl font-bold hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" /> Add Habit
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {todaysHabits.map(habit => {
              const log = todaysLogs.find(l => l.habitId === habit.id);
              return (
                <HabitCard
                  key={habit.id}
                  habit={habit as any}
                  log={log as any}
                  onToggle={(status) => logHabit(habit.id, todayStr, status as any)}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Footer credit */}
      <div className="text-center text-xs text-[var(--text-muted)] pb-4">
        Developed by Jaskirat
      </div>
    </div>
  );
};
