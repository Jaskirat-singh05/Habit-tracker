import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAppContext } from '../store/AppContext';
import { ArrowRight, Check } from 'lucide-react';
import { HabitForm } from './HabitForm';

export const Onboarding: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');

  const nextStep = () => setStep(s => s + 1);

  if (state.isOnboarded) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="fixed inset-0 bg-[var(--bg-base)] z-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg glass-card p-8 animate-in fade-in zoom-in-95 duration-500">
        {step === 1 && (
          <div className="text-center space-y-6">
            <h1 className="text-4xl font-bold font-display text-[var(--accent-indigo)]">HabitForge</h1>
            <p className="text-xl">Build habits that stick.</p>
            <p className="text-[var(--text-secondary)]">
              Welcome to your personal habit tracker. Track your daily actions, build momentum, and earn badges along the way.
            </p>
            <button 
              onClick={nextStep}
              className="w-full bg-[var(--accent-indigo)] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2"
            >
              Get Started <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">How it works</h2>
            <ul className="space-y-4">
              <li className="flex items-start gap-4">
                <div className="bg-[var(--accent-emerald)]/20 p-3 rounded-full text-[var(--accent-emerald)]">✅</div>
                <div>
                  <h3 className="font-bold">Daily Check-ins</h3>
                  <p className="text-sm text-[var(--text-secondary)]">Log your habits daily. Skips won't break your streak.</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="bg-[var(--accent-amber)]/20 p-3 rounded-full text-[var(--accent-amber)]">🔥</div>
                <div>
                  <h3 className="font-bold">Build Streaks</h3>
                  <p className="text-sm text-[var(--text-secondary)]">Maintain consistency and watch your streaks grow.</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="bg-[var(--accent-indigo)]/20 p-3 rounded-full text-[var(--accent-indigo)]">📊</div>
                <div>
                  <h3 className="font-bold">Visualize Progress</h3>
                  <p className="text-sm text-[var(--text-secondary)]">Deep insights into your performance over time.</p>
                </div>
              </li>
            </ul>
            <button 
              onClick={nextStep}
              className="w-full bg-[var(--accent-indigo)] text-white py-4 rounded-xl font-bold"
            >
              Continue
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">What should we call you?</h2>
            <input 
              type="text" 
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your Name"
              className="w-full bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl p-4 text-center text-xl focus:border-[var(--accent-indigo)] outline-none"
              autoFocus
            />
            <button 
              onClick={() => {
                dispatch({ type: 'UPDATE_USER', payload: { name: name || 'Friend' } });
                nextStep();
              }}
              className="w-full bg-[var(--accent-indigo)] text-white py-4 rounded-xl font-bold disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
             <h2 className="text-2xl font-bold text-center mb-2">You're all set! 🎉</h2>
             <p className="text-center text-[var(--text-secondary)]">
               Start tracking your habits right away. You can add your first habit from the home screen whenever you're ready.
             </p>
             <button
               onClick={() => {
                 dispatch({ type: 'SET_ONBOARDED', payload: true });
                 navigate('/');
               }}
               className="w-full bg-[var(--accent-emerald)] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2"
             >
                <Check className="w-5 h-5" /> Start Tracking
             </button>
          </div>
        )}
      </div>
    </div>
  );
};
