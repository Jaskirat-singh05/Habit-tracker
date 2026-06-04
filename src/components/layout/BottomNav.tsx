import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ListTodo, LineChart, CheckSquare, User } from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Home',    path: '/' },
  { icon: ListTodo,        label: 'Habits',  path: '/habits' },
  { icon: CheckSquare,     label: 'Log',     path: '/log' },
  { icon: LineChart,       label: 'Stats',   path: '/progress' },
  { icon: User,            label: 'Profile', path: '/profile' },
];

export const BottomNav: React.FC = () => {
  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 pb-safe"
      style={{
        background: '#111111',
        borderTop: '1px solid #222222',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '6px 4px' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '3px',
              padding: '6px 12px',
              borderRadius: '12px',
              transition: 'all 0.2s ease',
              color: isActive ? '#F97316' : '#6B7280',
              textDecoration: 'none',
              position: 'relative',
            })}
          >
            {({ isActive }) => (
              <>
                <item.icon
                  style={{
                    width: '22px',
                    height: '22px',
                    transform: isActive ? 'translateY(-2px)' : 'none',
                    transition: 'transform 0.2s ease',
                    filter: isActive ? 'drop-shadow(0 0 5px rgba(249,115,22,0.55))' : 'none',
                  }}
                />
                <span style={{ fontSize: '9px', fontWeight: isActive ? 700 : 500, fontFamily: 'var(--font-display)', whiteSpace: 'nowrap' }}>
                  {item.label}
                </span>
                {isActive && (
                  <span style={{
                    position: 'absolute',
                    bottom: '0px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '4px',
                    height: '4px',
                    borderRadius: '50%',
                    background: '#F97316',
                  }} />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
