import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { format, subDays, addDays, isFuture } from 'date-fns';
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, SkipForward } from 'lucide-react';
import { HabitLog } from '../types';
import { motion } from 'framer-motion';

export const Log: React.FC = () => {
  const { state } = useAppContext();
  const { logHabit } = useAppActions();
  const { habits, logs } = state;
  const [currentDate, setCurrentDate]   = useState(new Date());
  const [expandedHabit, setExpandedHabit] = useState<string | null>(null);

  const dateStr     = format(currentDate, 'yyyy-MM-dd');
  const activeHabits = habits.filter(h => !h.archived);

  const prevDay = () => setCurrentDate(subDays(currentDate, 1));
  const nextDay = () => {
    if (!isFuture(addDays(currentDate, 1))) setCurrentDate(addDays(currentDate, 1));
  };

  const getLog = (habitId: string) => logs.find(l => l.habitId === habitId && l.date === dateStr);

  const updateMoodNote = (habitId: string, log: HabitLog, mood: 1|2|3|4|5 | undefined, note: string) => {
    logHabit(habitId, dateStr, log.status, mood, note);
  };

  return (
    <div className="page-enter" style={{ padding: '24px 20px', maxWidth: '680px', margin: '0 auto', paddingBottom: '100px' }}>

      {/* ── Date Navigator ── */}
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'var(--bg-surface)', borderRadius: '20px',
          border: '1px solid var(--border-default)', padding: '16px 20px',
          marginBottom: '24px',
        }}
      >
        <button
          onClick={prevDay}
          style={{
            width: '40px', height: '40px', borderRadius: '50%', border: 'none',
            background: 'var(--bg-input)', cursor: 'pointer', display: 'flex',
            alignItems: 'center', justifyContent: 'center', color: '#F97316',
            transition: 'background 0.15s',
          }}
        >
          <ChevronLeft style={{ width: '20px', height: '20px' }} />
        </button>

        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.15rem', marginBottom: '2px' }}>
            {format(currentDate, 'MMMM d, yyyy')}
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {format(currentDate, 'EEEE')}
          </p>
        </div>

        <button
          onClick={nextDay}
          disabled={isFuture(addDays(currentDate, 1))}
          style={{
            width: '40px', height: '40px', borderRadius: '50%', border: 'none',
            background: 'var(--bg-input)', cursor: 'pointer', display: 'flex',
            alignItems: 'center', justifyContent: 'center', color: '#F97316',
            transition: 'background 0.15s', opacity: isFuture(addDays(currentDate, 1)) ? 0.3 : 1,
          }}
        >
          <ChevronRight style={{ width: '20px', height: '20px' }} />
        </button>
      </div>

      {/* ── Habit Rows ── */}
      {activeHabits.length === 0 ? (
        <div
          style={{
            textAlign: 'center', padding: '48px 20px',
            background: 'var(--bg-surface)', borderRadius: '20px',
            border: '1px dashed var(--border-default)',
          }}
        >
          <p style={{ color: 'var(--text-secondary)' }}>No habits to track yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {activeHabits.map((habit, i) => {
            const log      = getLog(habit.id);
            const isDone   = log?.status === 'done';
            const isSkipped = log?.status === 'skipped';
            const isFailed = log?.status === 'failed';
            const isExpanded = expandedHabit === habit.id;

            return (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                style={{
                  background: isDone
                    ? 'rgba(34,197,94,0.05)'
                    : isSkipped
                    ? 'rgba(251,191,36,0.04)'
                    : isFailed
                    ? 'rgba(239,68,68,0.05)'
                    : 'var(--bg-surface)',
                  borderRadius: '20px',
                  border: `1px solid ${isDone ? 'rgba(34,197,94,0.2)' : isSkipped ? 'rgba(251,191,36,0.2)' : isFailed ? 'rgba(239,68,68,0.2)' : 'var(--border-default)'}`,
                  padding: '18px',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                  {/* Habit info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div
                      style={{
                        width: '48px', height: '48px', borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '22px',
                        background: 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(251,191,36,0.06))',
                        border: '1px solid rgba(249,115,22,0.2)',
                      }}
                    >
                      {habit.icon}
                    </div>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '2px' }}>
                        {habit.name}
                      </h3>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                        {habit.timeOfDay}
                      </p>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {/* Done */}
                    <button
                      onClick={() => logHabit(habit.id, dateStr, 'done')}
                      title="Done"
                      className={`log-btn log-btn-done ripple-btn ${isDone ? 'active' : ''}`}
                    >
                      <CheckCircle2 style={{ width: '22px', height: '22px' }} />
                    </button>

                    {/* Skip */}
                    <button
                      onClick={() => logHabit(habit.id, dateStr, 'skipped')}
                      title="Skip"
                      className={`log-btn log-btn-skip ripple-btn ${isSkipped ? 'active' : ''}`}
                    >
                      <SkipForward style={{ width: '22px', height: '22px' }} />
                    </button>

                    {/* Fail */}
                    <button
                      onClick={() => logHabit(habit.id, dateStr, 'failed')}
                      title="Failed"
                      className={`log-btn log-btn-fail ripple-btn ${isFailed ? 'active' : ''}`}
                    >
                      <XCircle style={{ width: '22px', height: '22px' }} />
                    </button>
                  </div>
                </div>

                {/* Mood & Note expander */}
                {log && (
                  <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--border-default)' }}>
                    <button
                      onClick={() => setExpandedHabit(isExpanded ? null : habit.id)}
                      style={{
                        fontSize: '0.8rem', fontWeight: 700, color: '#F97316',
                        background: 'transparent', border: 'none', cursor: 'pointer',
                        fontFamily: 'var(--font-display)', marginBottom: '8px',
                      }}
                    >
                      {isExpanded ? '− Hide Details' : '+ Add Note / Mood'}
                    </button>

                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
                      >
                        <div>
                          <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                            Mood
                          </label>
                          <div style={{ display: 'flex', gap: '8px', fontSize: '1.5rem' }}>
                            {([1, 2, 3, 4, 5] as const).map(m => (
                              <button
                                key={m}
                                onClick={() => updateMoodNote(habit.id, log, m, log.note || '')}
                                style={{
                                  padding: '6px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                                  background: log.mood === m ? 'rgba(249,115,22,0.15)' : 'transparent',
                                  transform: log.mood === m ? 'scale(1.2)' : 'scale(1)',
                                  transition: 'all 0.15s',
                                  outline: log.mood === m ? '1px solid rgba(249,115,22,0.4)' : 'none',
                                  opacity: log.mood === m ? 1 : 0.55,
                                }}
                              >
                                {m === 1 ? '😫' : m === 2 ? '😕' : m === 3 ? '😐' : m === 4 ? '🙂' : '🤩'}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                            Note
                          </label>
                          <input
                            type="text"
                            maxLength={200}
                            placeholder="How did it go? (max 200 chars)"
                            value={log.note || ''}
                            onChange={e => updateMoodNote(habit.id, log, log.mood, e.target.value)}
                            style={{
                              width: '100%', background: 'var(--bg-input)',
                              border: '1px solid var(--border-default)', borderRadius: '12px',
                              padding: '10px 14px', color: 'var(--text-primary)',
                              fontSize: '0.875rem', fontFamily: 'var(--font-body)', outline: 'none',
                            }}
                          />
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
