import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { HabitCategory, HabitFrequency, TimeOfDay } from '../types';

const CATEGORIES: HabitCategory[] = ['Health', 'Fitness', 'Learning', 'Mindfulness', 'Productivity', 'Finance', 'Social', 'Creative', 'Other'];
const COLORS = ['#6366f1', '#3b82f6', '#0ea5e9', '#10b981', '#84cc16', '#eab308', '#f59e0b', '#f97316', '#ef4444', '#f43f5e', '#d946ef', '#a855f7'];

export const HabitForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state } = useAppContext();
  const { addHabit, updateHabit } = useAppActions();
  const { habits } = state;
  
  const existingHabit = id ? habits.find(h => h.id === id) : null;

  const [name, setName] = useState(existingHabit?.name || '');
  const [description, setDescription] = useState(existingHabit?.description || '');
  const [icon, setIcon] = useState(existingHabit?.icon || '🎯');
  const [color, setColor] = useState(existingHabit?.color || COLORS[0]);
  const [category, setCategory] = useState<HabitCategory>(existingHabit?.category || 'Other');
  const [frequency, setFrequency] = useState<HabitFrequency>(existingHabit?.frequency || 'daily');
  const [targetDays, setTargetDays] = useState<string[]>(existingHabit?.targetDays || []);
  const [timesPerWeek, setTimesPerWeek] = useState(existingHabit?.timesPerWeek || 7);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(existingHabit?.timeOfDay || 'anytime');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    if (existingHabit) {
      updateHabit(existingHabit.id, {
        name, description, icon, color, category, frequency, targetDays, timesPerWeek, timeOfDay
      });
    } else {
      addHabit({
        name, description, icon, color, category, frequency, targetDays, timesPerWeek, timeOfDay,
        startDate: new Date().toISOString(),
        archived: false,
      });
    }
    navigate('/habits');
  };

  const dayOptions = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const toggleDay = (d: string) => {
    if (targetDays.includes(d)) setTargetDays(targetDays.filter(x => x !== d));
    else setTargetDays([...targetDays, d]);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-3xl font-bold mb-6 font-display">{existingHabit ? 'Edit Habit' : 'New Habit'}</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6 bg-[var(--bg-surface)] p-6 rounded-3xl border border-[var(--border-default)]">
        
        {/* Name & Icon */}
        <div className="flex gap-4">
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-2">Icon</label>
            <input 
              type="text" 
              value={icon} 
              onChange={e => setIcon(e.target.value)}
              className="w-16 h-12 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl text-center text-xl"
              maxLength={2}
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm text-[var(--text-secondary)] mb-2">Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)}
              className="w-full h-12 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl px-4 focus:border-[var(--accent-indigo)] outline-none"
              placeholder="e.g. Read 10 pages"
              required
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm text-[var(--text-secondary)] mb-2">Description (Optional)</label>
          <input 
            type="text" 
            value={description} 
            onChange={e => setDescription(e.target.value)}
            className="w-full h-12 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl px-4 focus:border-[var(--accent-indigo)] outline-none"
          />
        </div>

        {/* Category & Color */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-2">Category</label>
            <select 
              value={category}
              onChange={e => setCategory(e.target.value as HabitCategory)}
              className="w-full h-12 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl px-4 focus:border-[var(--accent-indigo)] outline-none"
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-2">Color</label>
            <div className="flex gap-2 flex-wrap mt-2">
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-105'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Frequency */}
        <div>
          <label className="block text-sm text-[var(--text-secondary)] mb-2">Frequency</label>
          <div className="flex gap-2 bg-[var(--bg-input)] p-1 rounded-xl">
            {(['daily', 'specific_days', 'x_per_week'] as HabitFrequency[]).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setFrequency(f)}
                className={`flex-1 py-2 rounded-lg text-sm capitalize transition-all ${frequency === f ? 'bg-[var(--accent-indigo)] text-white shadow' : 'text-[var(--text-secondary)] hover:text-white'}`}
              >
                {f.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Specific Days Options */}
        {frequency === 'specific_days' && (
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-2">Select Days</label>
            <div className="flex gap-2">
              {dayOptions.map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  className={`flex-1 py-2 rounded-lg text-sm transition-all ${targetDays.includes(d) ? 'bg-[var(--accent-indigo)] text-white' : 'bg-[var(--bg-input)] text-[var(--text-secondary)]'}`}
                >
                  {d[0]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Times per week Options */}
        {frequency === 'x_per_week' && (
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-2">Times per week: {timesPerWeek}</label>
            <input 
              type="range" min="1" max="7" 
              value={timesPerWeek} 
              onChange={e => setTimesPerWeek(parseInt(e.target.value))}
              className="w-full accent-[var(--accent-indigo)] h-2 bg-[var(--bg-input)] rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-[var(--text-muted)] mt-2">
              <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span>
            </div>
          </div>
        )}

        {/* Time of Day */}
        <div>
          <label className="block text-sm text-[var(--text-secondary)] mb-2">Time of Day</label>
          <select 
            value={timeOfDay}
            onChange={e => setTimeOfDay(e.target.value as TimeOfDay)}
            className="w-full h-12 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl px-4 focus:border-[var(--accent-indigo)] outline-none"
          >
            <option value="anytime">Anytime</option>
            <option value="morning">Morning</option>
            <option value="afternoon">Afternoon</option>
            <option value="evening">Evening</option>
          </select>
        </div>

        <button type="submit" className="w-full bg-[var(--accent-indigo)] hover:bg-[var(--accent-indigo)]/80 text-white font-bold py-4 rounded-xl mt-6 transition-all shadow-[var(--shadow-glow)] hover:scale-[1.02] active:scale-95">
          {existingHabit ? 'Save Changes' : 'Create Habit'}
        </button>
      </form>
    </div>
  );
};
