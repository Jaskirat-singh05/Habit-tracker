import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { format, subDays, addDays, isFuture } from 'date-fns';
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, SkipForward } from 'lucide-react';
import { HabitLog } from '../types';

export const Log: React.FC = () => {
  const { state } = useAppContext();
  const { logHabit } = useAppActions();
  const { habits, logs } = state;
  const [currentDate, setCurrentDate] = useState(new Date());

  const dateStr = format(currentDate, 'yyyy-MM-dd');
  const activeHabits = habits.filter(h => !h.archived);

  const prevDay = () => setCurrentDate(subDays(currentDate, 1));
  const nextDay = () => {
    if (!isFuture(addDays(currentDate, 1))) {
      setCurrentDate(addDays(currentDate, 1));
    }
  };

  const [expandedHabit, setExpandedHabit] = useState<string | null>(null);

  const getLog = (habitId: string) => logs.find(l => l.habitId === habitId && l.date === dateStr);

  const updateMoodNote = (habitId: string, log: HabitLog, mood: 1|2|3|4|5 | undefined, note: string) => {
    logHabit(habitId, dateStr, log.status, mood, note);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8 glass-card p-4">
        <button onClick={prevDay} className="p-2 hover:bg-white/5 rounded-full transition-colors"><ChevronLeft className="w-6 h-6" /></button>
        <div className="text-center">
          <h2 className="text-xl font-bold font-display">{format(currentDate, 'MMMM d, yyyy')}</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {format(currentDate, 'EEEE')}
          </p>
        </div>
        <button 
          onClick={nextDay} 
          disabled={isFuture(addDays(currentDate, 1))}
          className="p-2 hover:bg-white/5 rounded-full transition-colors disabled:opacity-30"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {activeHabits.length === 0 ? (
        <div className="text-center p-8 glass-card border-dashed">
          <p className="text-[var(--text-secondary)]">No habits to track yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeHabits.map(habit => {
            const log = getLog(habit.id);
            const isDone = log?.status === 'done';
            const isSkipped = log?.status === 'skipped';
            const isFailed = log?.status === 'failed';
            const isExpanded = expandedHabit === habit.id;

            return (
              <div key={habit.id} className="glass-card p-4 transition-all">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-[var(--bg-elevated)]" style={{ color: habit.color }}>
                      {habit.icon}
                    </div>
                    <div>
                      <h3 className="font-bold font-display">{habit.name}</h3>
                      <p className="text-xs text-[var(--text-secondary)] capitalize">{habit.timeOfDay}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => logHabit(habit.id, dateStr, 'done')}
                      className={`p-3 rounded-full transition-all ${isDone ? 'bg-[var(--accent-emerald)] text-white shadow-lg scale-110' : 'bg-[var(--bg-input)] text-[var(--text-muted)] hover:text-[var(--accent-emerald)]'}`}
                    >
                      <CheckCircle2 className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={() => logHabit(habit.id, dateStr, 'skipped')}
                      className={`p-3 rounded-full transition-all ${isSkipped ? 'bg-[var(--accent-amber)] text-white shadow-lg scale-110' : 'bg-[var(--bg-input)] text-[var(--text-muted)] hover:text-[var(--accent-amber)]'}`}
                    >
                      <SkipForward className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={() => logHabit(habit.id, dateStr, 'failed')}
                      className={`p-3 rounded-full transition-all ${isFailed ? 'bg-[var(--accent-rose)] text-white shadow-lg scale-110' : 'bg-[var(--bg-input)] text-[var(--text-muted)] hover:text-[var(--accent-rose)]'}`}
                    >
                      <XCircle className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* Optional Mood & Note */}
                {log && (
                  <div className="mt-4 pt-4 border-t border-[var(--border-default)]">
                    <button 
                      onClick={() => setExpandedHabit(isExpanded ? null : habit.id)}
                      className="text-sm text-[var(--accent-indigo)] font-bold mb-2"
                    >
                      {isExpanded ? '- Hide Details' : '+ Add Note/Mood'}
                    </button>
                    
                    {isExpanded && (
                      <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                        <div>
                          <label className="block text-xs text-[var(--text-secondary)] mb-2 uppercase tracking-wide">Mood</label>
                          <div className="flex gap-2 text-2xl">
                            {([1, 2, 3, 4, 5] as const).map(m => (
                              <button 
                                key={m}
                                onClick={() => updateMoodNote(habit.id, log, m, log.note || '')}
                                className={`p-2 rounded-full transition-all ${log.mood === m ? 'bg-[var(--bg-elevated)] scale-110 shadow' : 'opacity-50 hover:opacity-100'}`}
                              >
                                {m === 1 ? '😫' : m === 2 ? '😕' : m === 3 ? '😐' : m === 4 ? '🙂' : '🤩'}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs text-[var(--text-secondary)] mb-2 uppercase tracking-wide">Note</label>
                          <input 
                            type="text"
                            maxLength={200}
                            placeholder="How did it go? (max 200 chars)"
                            value={log.note || ''}
                            onChange={(e) => updateMoodNote(habit.id, log, log.mood, e.target.value)}
                            className="w-full bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl p-3 text-sm focus:border-[var(--accent-indigo)] outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
