import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { Link } from 'react-router-dom';
import { Plus, Search, MoreVertical, Edit2, Archive, Trash2, Flame } from 'lucide-react';
import { calculateStreak } from '../utils/streakCalc';
import { motion } from 'framer-motion';

export const HabitList: React.FC = () => {
  const { state } = useAppContext();
  const { archiveHabit, deleteHabit } = useAppActions();
  const { habits, logs } = state;

  const [filter, setFilter]   = useState<'all'|'daily'|'weekly'|'archived'>('all');
  const [search, setSearch]   = useState('');
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const filteredHabits = habits.filter(h => {
    if (search && !h.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'archived') return h.archived;
    if (h.archived) return false;
    if (filter === 'daily')  return h.frequency === 'daily';
    if (filter === 'weekly') return h.frequency === 'x_per_week' || h.frequency === 'specific_days';
    return true;
  });

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this habit permanently? All history will be lost.')) {
      deleteHabit(id);
      setMenuOpen(null);
    }
  };

  const filterLabels: Record<string, string> = {
    all: 'All', daily: 'Daily', weekly: 'Weekly', archived: 'Archived',
  };

  return (
    <div className="page-enter" style={{ padding: '24px 20px', maxWidth: '960px', margin: '0 auto', paddingBottom: '100px' }}>

      {/* ── Header Row ── */}
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', letterSpacing: '-0.02em' }}>
            All Habits
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px' }}>
            Manage and organize your routines.
          </p>
        </div>
        <Link
          to="/habits/new"
          className="btn-primary"
          style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}
        >
          <Plus style={{ width: '18px', height: '18px' }} />
          New Habit
        </Link>
      </div>

      {/* ── Search + Filters ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
        {/* Search */}
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <Search
            style={{
              position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
              width: '18px', height: '18px', color: 'var(--text-secondary)',
            }}
          />
          <input
            type="text"
            placeholder="Search habits..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-default)',
              borderRadius: '14px',
              padding: '12px 16px 12px 42px',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              fontFamily: 'var(--font-body)',
              outline: 'none',
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
          />
        </div>

        {/* Filter pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {(['all', 'daily', 'weekly', 'archived'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`filter-pill ${filter === f ? 'active' : 'inactive'}`}
            >
              {filterLabels[f]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        {filteredHabits.length === 0 ? (
          <div
            style={{
              gridColumn: '1 / -1',
              padding: '60px 20px',
              textAlign: 'center',
              background: 'var(--bg-surface)',
              borderRadius: '20px',
              border: '1px dashed #2A2A2A',
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🍃</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', marginBottom: '6px' }}>
              No habits found
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Adjust your filters or create a new habit.
            </p>
          </div>
        ) : (
          filteredHabits.map((habit, i) => {
            const { currentStreak, bestStreak } = calculateStreak(habit.id, logs);
            return (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ boxShadow: '0 0 20px rgba(249,115,22,0.08)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  background: 'var(--bg-surface)',
                  borderRadius: '20px',
                  border: '1px solid var(--border-default)',
                  padding: '20px',
                  position: 'relative',
                  cursor: 'default',
                }}
              >
                {/* Top row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '48px', height: '48px', borderRadius: '14px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '22px',
                        background: 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(251,191,36,0.06))',
                        border: '1px solid rgba(249,115,22,0.2)',
                      }}
                    >
                      {habit.icon}
                    </div>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>
                        {habit.name}
                      </h3>
                      <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                        {habit.frequency.replace('_', ' ')} • {habit.category}
                      </p>
                    </div>
                  </div>

                  {/* Menu */}
                  <div style={{ position: 'relative' }}>
                    <button
                      onClick={() => setMenuOpen(menuOpen === habit.id ? null : habit.id)}
                      style={{
                        padding: '6px', borderRadius: '8px', border: 'none',
                        background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)',
                        transition: 'background 0.15s',
                      }}
                    >
                      <MoreVertical style={{ width: '18px', height: '18px' }} />
                    </button>

                    {menuOpen === habit.id && (
                      <div
                        style={{
                          position: 'absolute', right: 0, top: '100%', marginTop: '8px',
                          width: '180px', background: '#222222', borderRadius: '14px',
                          border: '1px solid var(--border-default)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                          overflow: 'hidden', zIndex: 20,
                        }}
                      >
                        <Link
                          to={`/habits/${habit.id}/edit`}
                          style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-primary)', textDecoration: 'none' }}
                        >
                          <Edit2 style={{ width: '15px', height: '15px' }} /> Edit Habit
                        </Link>
                        {!habit.archived && (
                          <button
                            onClick={() => { archiveHabit(habit.id); setMenuOpen(null); }}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-primary)', width: '100%', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer' }}
                          >
                            <Archive style={{ width: '15px', height: '15px' }} /> Archive
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(habit.id)}
                          style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', fontSize: '0.85rem', color: '#EF4444', width: '100%', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer' }}
                        >
                          <Trash2 style={{ width: '15px', height: '15px' }} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Streak row */}
                <div
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
                    borderTop: '1px solid var(--border-default)', paddingTop: '14px',
                  }}
                >
                  <div>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Current Streak
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <span className="streak-fire">🔥</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 900,
                          fontSize: '1.1rem',
                          color: '#F97316',
                          textShadow: '0 0 12px rgba(249,115,22,0.4)',
                        }}
                      >
                        {currentStreak}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>days</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Best Streak
                    </p>
                    <span
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '1rem',
                        color: '#FBBF24',
                      }}
                    >
                      {bestStreak} days
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
