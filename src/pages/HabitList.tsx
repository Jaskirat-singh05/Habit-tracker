import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { Link } from 'react-router-dom';
import { Plus, Search, MoreVertical, Edit2, Archive, Trash2, Flame } from 'lucide-react';
import { calculateStreak } from '../utils/streakCalc';

export const HabitList: React.FC = () => {
  const { state } = useAppContext();
  const { archiveHabit, deleteHabit } = useAppActions();
  const { habits, logs } = state;
  
  const [filter, setFilter] = useState<'all'|'daily'|'weekly'|'archived'>('all');
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const filteredHabits = habits.filter(h => {
    if (search && !h.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'archived') return h.archived;
    if (h.archived) return false;
    
    if (filter === 'daily') return h.frequency === 'daily';
    if (filter === 'weekly') return h.frequency === 'x_per_week' || h.frequency === 'specific_days';
    return true;
  });

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this habit permanently? All history will be lost.")) {
      deleteHabit(id);
      setMenuOpen(null);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto animate-in fade-in duration-500 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">All Habits</h1>
          <p className="text-[var(--text-secondary)] mt-1">Manage and organize your routines.</p>
        </div>
        <Link 
          to="/habits/new" 
          className="bg-[var(--accent-indigo)] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-[var(--accent-indigo)]/90 transition-colors shadow-[var(--shadow-glow)] w-full md:w-auto justify-center"
        >
          <Plus className="w-5 h-5" /> New Habit
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
          <input 
            type="text"
            placeholder="Search habits..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl py-3 pl-12 pr-4 focus:border-[var(--accent-indigo)] outline-none"
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
          {(['all', 'daily', 'weekly', 'archived'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap capitalize ${filter === f ? 'bg-[var(--bg-elevated)] border-[var(--border-active)] border text-[var(--accent-indigo)] font-bold' : 'bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-white'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredHabits.length === 0 ? (
          <div className="col-span-full p-12 text-center glass-card border-dashed">
            <div className="text-4xl mb-4">🍃</div>
            <h3 className="text-xl font-bold mb-2 font-display">No habits found</h3>
            <p className="text-[var(--text-secondary)]">Adjust your filters or create a new habit.</p>
          </div>
        ) : (
          filteredHabits.map(habit => {
            const { currentStreak, bestStreak } = calculateStreak(habit.id, logs);
            return (
              <div key={habit.id} className="glass-card p-5 relative group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner"
                      style={{ backgroundColor: `${habit.color}20` }}
                    >
                      {habit.icon}
                    </div>
                    <div>
                      <h3 className="font-bold font-display">{habit.name}</h3>
                      <p className="text-xs text-[var(--text-secondary)] capitalize">
                        {habit.frequency.replace('_', ' ')} • {habit.category}
                      </p>
                    </div>
                  </div>
                  
                  <div className="relative">
                    <button 
                      onClick={() => setMenuOpen(menuOpen === habit.id ? null : habit.id)}
                      className="p-2 hover:bg-white/5 rounded-full text-[var(--text-secondary)]"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    
                    {menuOpen === habit.id && (
                      <div className="absolute right-0 top-full mt-2 w-48 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-default)] shadow-xl overflow-hidden z-10">
                        <Link 
                          to={`/habits/${habit.id}/edit`}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 text-sm"
                        >
                          <Edit2 className="w-4 h-4" /> Edit Habit
                        </Link>
                        {!habit.archived && (
                          <button 
                            onClick={() => { archiveHabit(habit.id); setMenuOpen(null); }}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 w-full text-left text-sm"
                          >
                            <Archive className="w-4 h-4" /> Archive
                          </button>
                        )}
                        <button 
                          onClick={() => handleDelete(habit.id)}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--accent-rose)]/10 text-[var(--accent-rose)] w-full text-left text-sm"
                        >
                          <Trash2 className="w-4 h-4" /> Delete Permanently
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-between items-end border-t border-[var(--border-default)] pt-4 mt-4">
                  <div>
                    <p className="text-xs text-[var(--text-secondary)] mb-1">Current Streak</p>
                    <div className="flex items-center gap-1 font-bold font-mono">
                      <Flame className="w-4 h-4 text-[var(--accent-amber)]" /> {currentStreak} days
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[var(--text-secondary)] mb-1">Best Streak</p>
                    <div className="font-bold font-mono">{bestStreak} days</div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
