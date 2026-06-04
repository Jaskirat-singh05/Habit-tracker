import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { ArrowRight, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/* ─── Preset habit chips for Screen 4 ─── */
const PRESET_HABITS = [
  { icon: '💧', name: 'Drink Water',         category: 'Health',        timeOfDay: 'morning'   },
  { icon: '🧘', name: 'Meditate',             category: 'Mindfulness',   timeOfDay: 'morning'   },
  { icon: '📖', name: 'Read',                 category: 'Learning',      timeOfDay: 'evening'   },
  { icon: '🏃', name: 'Exercise',             category: 'Fitness',       timeOfDay: 'morning'   },
  { icon: '💤', name: 'Sleep 8 Hours',        category: 'Health',        timeOfDay: 'evening'   },
  { icon: '✍️', name: 'Journal',             category: 'Mindfulness',   timeOfDay: 'evening'   },
  { icon: '📵', name: 'No Phone in Morning',  category: 'Productivity',  timeOfDay: 'morning'   },
  { icon: '🚶', name: 'Walk 10k Steps',       category: 'Fitness',       timeOfDay: 'afternoon' },
];

/* ─── Page slide variants ─── */
const slideVariants = {
  enter: (dir: number) => ({
    x:       dir > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit:   (dir: number) => ({
    x:       dir < 0 ? '100%' : '-100%',
    opacity: 0,
  }),
};

/* ─── Animated flame for Screen 1 ─── */
const AnimatedFlame = () => (
  <motion.div
    animate={{
      scale:  [1, 1.06, 1],
      rotate: [0, -4, 4, 0],
    }}
    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
    style={{
      fontSize: '6rem',
      filter: 'drop-shadow(0 0 30px rgba(249,115,22,0.6))',
      display: 'inline-block',
      marginBottom: '8px',
    }}
  >
    🔥
  </motion.div>
);

export const Onboarding: React.FC = () => {
  const { state, dispatch }  = useAppContext();
  const { addHabit }         = useAppActions();
  const navigate             = useNavigate();

  const [step, setStep]              = useState(1);
  const [direction, setDirection]    = useState(1);
  const [name, setName]              = useState('');
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);

  if (state.isOnboarded) return <Navigate to="/" replace />;

  const totalSteps = 4;

  const goNext = () => {
    setDirection(1);
    setStep(s => s + 1);
  };

  const goPrev = () => {
    if (step <= 1) return;
    setDirection(-1);
    setStep(s => s - 1);
  };

  const toggleHabit = (name: string) => {
    setSelectedHabits(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const handleFinish = () => {
    // Save name
    dispatch({ type: 'UPDATE_USER', payload: { name: name.trim() || 'Champion' } });

    // Create selected preset habits
    const today = new Date().toISOString().split('T')[0];
    selectedHabits.forEach(habitName => {
      const preset = PRESET_HABITS.find(p => p.name === habitName);
      if (preset) {
        addHabit({
          name:        preset.name,
          description: '',
          icon:        preset.icon,
          color:       '#F97316',
          category:    preset.category as any,
          frequency:   'daily',
          targetDays:  [],
          timesPerWeek: 7,
          timeOfDay:   preset.timeOfDay as any,
          startDate:   today,
          archived:    false,
        });
      }
    });

    dispatch({ type: 'SET_ONBOARDED', payload: true });
    navigate('/');
  };

  const btnStyle: React.CSSProperties = {
    width: '100%',
    padding: '16px',
    borderRadius: '16px',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    background: 'linear-gradient(135deg, #F97316, #EA580C)',
    color: '#fff',
    boxShadow: '0 4px 20px rgba(249,115,22,0.4)',
    transition: 'transform 0.1s ease',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#0F0F0F',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 20px',
        overflow: 'hidden',
      }}
    >
      {/* Skip button (screens 1 & 2) */}
      {step <= 2 && (
        <button
          onClick={() => { setDirection(1); setStep(3); }}
          style={{
            position: 'absolute',
            top: '24px',
            right: '24px',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: '0.875rem',
          }}
        >
          Skip →
        </button>
      )}

      {/* Screen content */}
      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', overflow: 'hidden' }}>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >

            {/* ══ Screen 1: Welcome ══ */}
            {step === 1 && (
              <div style={{ textAlign: 'center', paddingBottom: '8px' }}>
                <AnimatedFlame />
                <h1
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 900,
                    fontSize: 'clamp(2rem, 7vw, 2.8rem)',
                    letterSpacing: '-0.03em',
                    lineHeight: 1.1,
                    marginBottom: '14px',
                  }}
                >
                  Build Habits.{' '}
                  <span style={{ color: '#F97316', textShadow: '0 0 30px rgba(249,115,22,0.4)' }}>
                    Level Up
                  </span>{' '}
                  Your Life.
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '36px', maxWidth: '340px', margin: '0 auto 36px' }}>
                  Track daily habits, earn XP, unlock achievements and become unstoppable.
                </p>
                <button style={btnStyle} onClick={goNext}>
                  Let's Go <ArrowRight style={{ width: '18px', height: '18px' }} />
                </button>
              </div>
            )}

            {/* ══ Screen 2: How It Works ══ */}
            {step === 2 && (
              <div style={{ paddingBottom: '8px' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.9rem', letterSpacing: '-0.03em', textAlign: 'center', marginBottom: '32px' }}>
                  How It Works
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginBottom: '36px' }}>
                  {[
                    { icon: '✅', title: 'Track Daily Habits', desc: 'Log your habits with one tap — no friction, just consistency.' },
                    { icon: '⚡', title: 'Earn XP Every Day',   desc: '+10 XP per habit done. +25 bonus when you complete them all!' },
                    { icon: '🏅', title: 'Unlock Achievements', desc: 'Build streaks, hit milestones, and earn badges as you level up.' },
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.12 }}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '16px',
                        background: 'var(--bg-surface)',
                        borderRadius: '16px',
                        border: '1px solid var(--border-default)',
                        padding: '16px',
                      }}
                    >
                      <div
                        style={{
                          width: '48px', height: '48px', borderRadius: '14px', flexShrink: 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '1.6rem',
                          background: 'linear-gradient(135deg, rgba(249,115,22,0.15), rgba(251,191,36,0.08))',
                          border: '1px solid rgba(249,115,22,0.2)',
                        }}
                      >
                        {item.icon}
                      </div>
                      <div>
                        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', marginBottom: '4px' }}>{item.title}</h3>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <button style={btnStyle} onClick={goNext}>
                  Continue <ArrowRight style={{ width: '18px', height: '18px' }} />
                </button>
              </div>
            )}

            {/* ══ Screen 3: Set Name ══ */}
            {step === 3 && (
              <div style={{ textAlign: 'center', paddingBottom: '8px' }}>
                <div style={{ fontSize: '3.5rem', marginBottom: '12px' }}>👋</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.8rem', letterSpacing: '-0.02em', marginBottom: '8px' }}>
                  What should we call you?
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '28px' }}>
                  This will appear on your dashboard and profile.
                </p>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your Name"
                  autoFocus
                  onKeyDown={e => e.key === 'Enter' && name.trim() && goNext()}
                  style={{
                    width: '100%',
                    background: 'var(--bg-surface)',
                    border: '2px solid var(--border-default)',
                    borderBottom: '2px solid #F97316',
                    borderRadius: '14px',
                    borderBottomLeftRadius: '4px',
                    borderBottomRightRadius: '4px',
                    padding: '16px 20px',
                    color: 'var(--text-primary)',
                    fontSize: '1.3rem',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    textAlign: 'center',
                    outline: 'none',
                    marginBottom: '24px',
                    transition: 'border-color 0.2s',
                    boxShadow: '0 0 0 3px rgba(249,115,22,0.1)',
                  }}
                />
                <button
                  style={{ ...btnStyle, opacity: name.trim() ? 1 : 0.5, cursor: name.trim() ? 'pointer' : 'not-allowed' }}
                  onClick={() => name.trim() && goNext()}
                >
                  Continue <ArrowRight style={{ width: '18px', height: '18px' }} />
                </button>
              </div>
            )}

            {/* ══ Screen 4: Choose Starter Habits ══ */}
            {step === 4 && (
              <div style={{ paddingBottom: '8px' }}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <div style={{ fontSize: '2.8rem', marginBottom: '8px' }}>🚀</div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.7rem', letterSpacing: '-0.02em', marginBottom: '6px' }}>
                    Pick Your First Habits
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                    Select habits to start with. You can add more later.
                  </p>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                    marginBottom: '24px',
                    maxHeight: '340px',
                    overflowY: 'auto',
                  }}
                  className="hide-scrollbar"
                >
                  {PRESET_HABITS.map(habit => {
                    const selected = selectedHabits.includes(habit.name);
                    return (
                      <motion.button
                        key={habit.name}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleHabit(habit.name)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '12px 14px',
                          borderRadius: '14px',
                          border: `2px solid ${selected ? '#F97316' : 'var(--border-default)'}`,
                          background:  selected ? 'rgba(249,115,22,0.1)' : 'var(--bg-surface)',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          textAlign: 'left',
                          boxShadow: selected ? '0 0 12px rgba(249,115,22,0.2)' : 'none',
                        }}
                      >
                        <span style={{ fontSize: '1.4rem' }}>{habit.icon}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{
                            fontFamily: 'var(--font-display)',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            color: selected ? '#F97316' : 'var(--text-primary)',
                            lineHeight: 1.2,
                          }}>
                            {habit.name}
                          </p>
                        </div>
                        {selected && (
                          <div style={{
                            width: '18px', height: '18px', borderRadius: '50%',
                            background: '#F97316', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                          }}>
                            <Check style={{ width: '11px', height: '11px', color: '#fff' }} />
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                <button style={btnStyle} onClick={handleFinish}>
                  {selectedHabits.length > 0
                    ? `Start My Journey (${selectedHabits.length} habits) 🚀`
                    : 'Start My Journey →'}
                </button>
                {selectedHabits.length === 0 && (
                  <button
                    onClick={handleFinish}
                    style={{
                      width: '100%', marginTop: '10px', padding: '12px', borderRadius: '14px',
                      border: '1px solid var(--border-default)', background: 'transparent',
                      color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'var(--font-display)',
                      fontWeight: 600, fontSize: '0.875rem',
                    }}
                  >
                    Skip — I'll add habits myself
                  </button>
                )}
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Progress Dots ── */}
      <div style={{ display: 'flex', gap: '8px', marginTop: '32px', position: 'absolute', bottom: '40px' }}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <motion.div
            key={i}
            animate={{
              width:      i + 1 === step ? '24px' : '8px',
              background: i + 1 === step ? '#F97316' : '#2A2A2A',
            }}
            transition={{ duration: 0.3 }}
            style={{ height: '8px', borderRadius: '100px' }}
          />
        ))}
      </div>
    </div>
  );
};
