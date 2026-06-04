import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ListTodo, LineChart, CheckSquare, Settings, Flame, User, Trophy } from 'lucide-react';
import { useAppContext } from '../../store/AppContext';
import { getLevelFromXP } from '../../utils/xpEngine';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: ListTodo,        label: 'Habits',    path: '/habits' },
  { icon: CheckSquare,     label: 'Check-In',  path: '/log' },
  { icon: LineChart,       label: 'Progress',  path: '/progress' },
  { icon: User,            label: 'Profile',   path: '/profile' },
  { icon: Trophy,          label: 'Badges',    path: '/badges' },
  { icon: Settings,        label: 'Settings',  path: '/settings' },
];

export const Sidebar: React.FC = () => {
  const { state } = useAppContext();
  const levelInfo = getLevelFromXP(state.user.xp ?? 0);

  return (
    <aside
      className="hidden md:flex flex-col w-64 h-screen sticky top-0"
      style={{ background: '#111111', borderRight: '1px solid #1E1E1E' }}
    >
      {/* Logo */}
      <div style={{ padding: '24px', paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #F97316, #EA580C)',
            boxShadow: '0 4px 16px rgba(249,115,22,0.35)',
          }}>
            <Flame style={{ width: '22px', height: '22px', color: '#fff' }} />
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.2rem', color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              Habit<span style={{ color: '#F97316' }}>Flow</span>
            </h1>
            <p style={{ fontSize: '0.65rem', color: '#F97316', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
              ⚡ Lvl {levelInfo.level} · {levelInfo.name}
            </p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: '1px', background: '#1E1E1E', margin: '0 20px 12px' }} />

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: '0 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 14px',
              borderRadius: '12px',
              transition: 'all 0.2s ease',
              textDecoration: 'none',
              fontSize: '0.875rem',
              fontWeight: isActive ? 700 : 500,
              fontFamily: 'var(--font-body)',
              color:      isActive ? '#F97316' : '#A3A3A3',
              background: isActive ? 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(251,191,36,0.05))' : 'transparent',
              border:     isActive ? '1px solid rgba(249,115,22,0.2)' : '1px solid transparent',
            })}
          >
            {({ isActive }) => (
              <>
                <item.icon style={{
                  width: '18px', height: '18px',
                  filter: isActive ? 'drop-shadow(0 0 4px rgba(249,115,22,0.5))' : 'none',
                }} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '14px 20px', borderTop: '1px solid #1E1E1E', fontSize: '0.65rem', color: '#525252', textAlign: 'center' }}>
        © 2026 HabitFlow · Built by Jaskirat
      </div>
    </aside>
  );
};
