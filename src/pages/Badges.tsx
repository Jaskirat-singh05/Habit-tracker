import React from 'react';
import { useAppContext } from '../store/AppContext';

export const Badges: React.FC = () => {
  const { state } = useAppContext();
  const earned = state.user.earnedBadges;

  const BADGE_DEFINITIONS = [
    { id: 'first_step', icon: '🎯', name: 'First Step', desc: 'First habit logged as Done' },
    { id: 'on_fire', icon: '🔥', name: 'On Fire', desc: '7-day streak on any habit' },
    { id: 'unstoppable', icon: '⚡', name: 'Unstoppable', desc: '21-day streak on any habit' },
    { id: 'diamond_habit', icon: '💎', name: 'Diamond Habit', desc: '66-day streak on any habit' },
    { id: 'legendary', icon: '🏆', name: 'Legendary', desc: '100-day streak on any habit' },
    { id: 'perfect_day', icon: '✅', name: 'Perfect Day', desc: '100% completion in a single day' },
    { id: 'perfect_week', icon: '🌟', name: 'Perfect Week', desc: '100% every day for 7 consecutive days' },
    { id: '30_day_champion', icon: '📅', name: '30-Day Champion', desc: '30 total perfect days' },
    { id: 'building_momentum', icon: '🚀', name: 'Building Momentum', desc: '50 total habits logged as Done' },
    { id: 'century', icon: '💯', name: 'Century', desc: '100 total habits logged as Done' },
    { id: 'variety_pack', icon: '🎨', name: 'Variety Pack', desc: 'Habits active in 5+ different categories' },
    { id: 'night_owl', icon: '🦉', name: 'Night Owl', desc: 'Log a habit after 11 PM' }
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display">Badges & Achievements</h1>
        <p className="text-[var(--text-secondary)] mt-1">Unlock milestones as you build consistency.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {BADGE_DEFINITIONS.map(badge => {
          const isEarned = earned.find(e => e.badgeId === badge.id);
          return (
            <div 
              key={badge.id}
              className={`glass-card p-6 flex flex-col items-center text-center transition-all ${
                isEarned ? 'border-[var(--accent-amber)] bg-[var(--accent-amber)]/5' : 'opacity-60 grayscale'
              }`}
            >
              <div className="text-5xl mb-4 drop-shadow-xl">{badge.icon}</div>
              <h3 className={`font-bold ${isEarned ? 'text-[var(--accent-amber)]' : 'text-[var(--text-muted)]'}`}>
                {badge.name}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-2">{badge.desc}</p>
              {isEarned && (
                <span className="text-[10px] bg-[var(--bg-elevated)] px-2 py-1 rounded-full mt-3 font-mono">
                  Unlocked
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
