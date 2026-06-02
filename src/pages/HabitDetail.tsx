import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppContext } from '../store/AppContext';
import { calculateStreak } from '../utils/streakCalc';
import { ChevronLeft, Edit2, Flame } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { format, subDays, eachDayOfInterval } from 'date-fns';

export const HabitDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state } = useAppContext();
  const { habits, logs } = state;
  
  const habit = habits.find(h => h.id === id);
  
  if (!habit) {
    return <div className="p-12 text-center text-[var(--text-secondary)]">Habit not found.</div>;
  }

  const { bestStreak, currentStreak } = calculateStreak(habit.id, logs);
  const habitLogs = logs.filter(l => l.habitId === habit.id);

  // 30 day chart data
  const end = new Date();
  const start = subDays(end, 29);
  const days = eachDayOfInterval({ start, end });

  const chartData = days.map(day => {
    const dStr = format(day, 'yyyy-MM-dd');
    const log = habitLogs.find(l => l.date === dStr);
    let score = 0;
    if (log?.status === 'done') score = 100;
    if (log?.status === 'skipped') score = 50;
    
    return {
      date: format(day, 'MMM dd'),
      score,
      status: log?.status || 'missed'
    };
  });

  return (
    <div className="p-6 max-w-4xl mx-auto animate-in fade-in duration-500 space-y-6">
      <Link to="/habits" className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-white transition-colors">
        <ChevronLeft className="w-4 h-4" /> Back to Habits
      </Link>

      <div className="glass-card p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-6">
          <div 
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-inner"
            style={{ backgroundColor: `${habit.color}20` }}
          >
            {habit.icon}
          </div>
          <div>
            <h1 className="text-3xl font-bold font-display">{habit.name}</h1>
            <p className="text-[var(--text-secondary)] capitalize mt-1">
              {habit.frequency.replace('_', ' ')} • {habit.category} • {habit.timeOfDay}
            </p>
            {habit.description && <p className="text-sm mt-2 max-w-md">{habit.description}</p>}
          </div>
        </div>
        
        <Link 
          to={`/habits/${habit.id}/edit`}
          className="bg-[var(--bg-input)] hover:bg-[var(--bg-elevated)] border border-[var(--border-default)] px-6 py-3 rounded-xl flex items-center gap-2 transition-colors font-bold"
        >
          <Edit2 className="w-4 h-4" /> Edit Habit
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 flex items-center justify-between">
          <div>
            <p className="text-[var(--text-secondary)] text-sm mb-1">Current Streak</p>
            <p className="text-3xl font-bold font-mono text-[var(--accent-amber)]">{currentStreak} 🔥</p>
          </div>
          <Flame className="w-12 h-12 text-[var(--accent-amber)] opacity-20" />
        </div>
        <div className="glass-card p-6 flex items-center justify-between">
          <div>
            <p className="text-[var(--text-secondary)] text-sm mb-1">Best Streak</p>
            <p className="text-3xl font-bold font-mono">{bestStreak} 🔥</p>
          </div>
          <Flame className="w-12 h-12 text-white opacity-10" />
        </div>
      </div>

      <div className="glass-card p-6 h-[400px]">
        <h3 className="text-lg font-bold mb-6 font-display">Completion History (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} tickMargin={10} />
            <YAxis stroke="var(--text-secondary)" fontSize={12} domain={[0, 100]} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-default)', borderRadius: '12px' }}
              labelStyle={{ color: 'var(--text-primary)', marginBottom: '8px' }}
              itemStyle={{ color: habit.color }}
            />
            <Line 
              type="stepAfter" 
              dataKey="score" 
              stroke={habit.color} 
              strokeWidth={3} 
              dot={false} 
              activeDot={{ r: 6 }} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
