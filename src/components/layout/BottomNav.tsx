import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ListTodo, LineChart, CheckSquare } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const navItems = [
  { icon: LayoutDashboard, label: 'Home', path: '/' },
  { icon: ListTodo, label: 'Habits', path: '/habits' },
  { icon: CheckSquare, label: 'Log', path: '/log' },
  { icon: LineChart, label: 'Stats', path: '/progress' },
];

export const BottomNav: React.FC = () => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[var(--bg-card)]/80 backdrop-blur-xl border-t border-white/10 pb-safe z-50">
      <div className="flex items-center justify-around px-2 py-3">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              twMerge(
                clsx(
                  'flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-200',
                  isActive
                    ? 'text-[var(--accent-primary)] scale-110'
                    : 'text-[var(--text-secondary)] hover:text-white'
                )
              )
            }
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
