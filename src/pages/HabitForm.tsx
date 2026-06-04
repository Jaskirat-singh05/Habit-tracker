import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { HabitCategory, HabitFrequency, TimeOfDay } from '../types';

const CATEGORIES: HabitCategory[] = ['Health', 'Fitness', 'Learning', 'Mindfulness', 'Productivity', 'Finance', 'Social', 'Creative', 'Other'];
// Warm palette — orange first, keeping other vibrant colors
const COLORS = ['#F97316', '#FBBF24', '#22C55E', '#EF4444', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6', '#84cc16', '#f43f5e', '#0ea5e9', '#10b981'];

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'var(--bg-input)',
  border: '1px solid var(--border-default)',
  borderRadius: '14px',
  padding: '12px 16px',
  color: 'var(--text-primary)',
  fontSize: '0.9rem',
  fontFamily: 'var(--font-body)',
  outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s',
  height: '48px',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8rem',
  color: 'var(--text-secondary)',
  marginBottom: '8px',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

export const HabitForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state } = useAppContext();
  const { addHabit, updateHabit } = useAppActions();
  const { habits } = state;

  const existingHabit = id ? habits.find(h => h.id === id) : null;

  const [name, setName]               = useState(existingHabit?.name || '');
  const [description, setDescription] = useState(existingHabit?.description || '');
  const [icon, setIcon]               = useState(existingHabit?.icon || '🎯');
  const [color, setColor]             = useState(existingHabit?.color || COLORS[0]);
  const [category, setCategory]       = useState<HabitCategory>(existingHabit?.category || 'Other');
  const [frequency, setFrequency]     = useState<HabitFrequency>(existingHabit?.frequency || 'daily');
  const [targetDays, setTargetDays]   = useState<string[]>(existingHabit?.targetDays || []);
  const [timesPerWeek, setTimesPerWeek] = useState(existingHabit?.timesPerWeek || 7);
  const [timeOfDay, setTimeOfDay]     = useState<TimeOfDay>(existingHabit?.timeOfDay || 'anytime');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    if (existingHabit) {
      updateHabit(existingHabit.id, { name, description, icon, color, category, frequency, targetDays, timesPerWeek, timeOfDay });
    } else {
      addHabit({ name, description, icon, color, category, frequency, targetDays, timesPerWeek, timeOfDay, startDate: new Date().toISOString(), archived: false });
    }
    navigate('/habits');
  };

  const dayOptions = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const toggleDay = (d: string) => {
    if (targetDays.includes(d)) setTargetDays(targetDays.filter(x => x !== d));
    else setTargetDays([...targetDays, d]);
  };

  return (
    <div className="page-enter" style={{ padding: '24px 20px', maxWidth: '640px', margin: '0 auto', paddingBottom: '100px' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '2rem', marginBottom: '24px', letterSpacing: '-0.02em' }}>
        {existingHabit ? '✏️ Edit Habit' : '✨ New Habit'}
      </h1>

      <form
        onSubmit={handleSubmit}
        style={{
          background: 'var(--bg-surface)', borderRadius: '24px',
          border: '1px solid var(--border-default)', padding: '28px',
          display: 'flex', flexDirection: 'column', gap: '20px',
        }}
      >
        {/* Icon + Name row */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div>
            <label style={labelStyle}>Icon</label>
            <input
              type="text"
              value={icon}
              onChange={e => setIcon(e.target.value)}
              maxLength={2}
              style={{ ...inputStyle, width: '60px', textAlign: 'center', fontSize: '1.4rem', padding: '8px' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Habit Name *</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Read 10 pages"
              required
              style={inputStyle}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label style={labelStyle}>Description (Optional)</label>
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Why does this habit matter?"
            style={inputStyle}
          />
        </div>

        {/* Category + Color */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as HabitCategory)}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Color</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{
                    width: '30px', height: '30px', borderRadius: '50%', border: 'none',
                    backgroundColor: c, cursor: 'pointer',
                    outline: color === c ? `3px solid ${c}` : '2px solid transparent',
                    outlineOffset: '2px',
                    transform: color === c ? 'scale(1.15)' : 'scale(1)',
                    transition: 'transform 0.15s, outline 0.15s',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Frequency */}
        <div>
          <label style={labelStyle}>Frequency</label>
          <div style={{ display: 'flex', gap: '6px', background: 'var(--bg-input)', borderRadius: '14px', padding: '4px' }}>
            {(['daily', 'specific_days', 'x_per_week'] as HabitFrequency[]).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setFrequency(f)}
                style={{
                  flex: 1, padding: '10px 8px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                  fontSize: '0.82rem', fontWeight: 700, fontFamily: 'var(--font-display)',
                  textTransform: 'capitalize',
                  transition: 'all 0.2s ease',
                  background: frequency === f ? '#F97316' : 'transparent',
                  color:      frequency === f ? '#fff'    : 'var(--text-secondary)',
                  boxShadow:  frequency === f ? '0 2px 8px rgba(249,115,22,0.3)' : 'none',
                }}
              >
                {f.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Day picker */}
        {frequency === 'specific_days' && (
          <div>
            <label style={labelStyle}>Select Days</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {dayOptions.map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  style={{
                    flex: 1, padding: '10px 0', borderRadius: '10px', border: 'none', cursor: 'pointer',
                    fontSize: '0.82rem', fontWeight: 700,
                    background: targetDays.includes(d) ? '#F97316' : 'var(--bg-input)',
                    color: targetDays.includes(d) ? '#fff' : 'var(--text-secondary)',
                    transition: 'all 0.15s',
                  }}
                >
                  {d[0]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Times per week range */}
        {frequency === 'x_per_week' && (
          <div>
            <label style={labelStyle}>Times per week: {timesPerWeek}</label>
            <input
              type="range" min="1" max="7"
              value={timesPerWeek}
              onChange={e => setTimesPerWeek(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: '#F97316', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              {[1,2,3,4,5,6,7].map(n => <span key={n}>{n}</span>)}
            </div>
          </div>
        )}

        {/* Time of Day */}
        <div>
          <label style={labelStyle}>Time of Day</label>
          <select
            value={timeOfDay}
            onChange={e => setTimeOfDay(e.target.value as TimeOfDay)}
            style={{ ...inputStyle, cursor: 'pointer' }}
          >
            <option value="anytime">Anytime</option>
            <option value="morning">Morning</option>
            <option value="afternoon">Afternoon</option>
            <option value="evening">Evening</option>
          </select>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="btn-primary"
          style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '1rem', marginTop: '4px' }}
        >
          {existingHabit ? 'Save Changes' : '🚀 Create Habit'}
        </button>
      </form>
    </div>
  );
};
