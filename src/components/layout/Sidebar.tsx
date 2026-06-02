import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ListTodo, LineChart, CheckSquare, Settings } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: ListTodo, label: 'Habits', path: '/habits' },
  { icon: CheckSquare, label: 'Check-In', path: '/log' },
  { icon: LineChart, label: 'Progress', path: '/progress' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="hidden md:flex flex-col w-64 bg-[var(--bg-secondary)] border-r border-white/5 h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-[var(--accent-primary)] flex items-center gap-2">
          <CheckSquare className="w-8 h-8" />
          HabitFlow
        </h1>
      </div>
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              twMerge(
                clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium',
                  isActive
                    ? 'bg-[var(--accent-primary)] text-white shadow-lg shadow-[var(--accent-primary)]/20'
                    : 'text-[var(--text-secondary)] hover:bg-white/5 hover:text-white'
                )
              )
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 text-xs text-[var(--text-secondary)] text-center border-t border-white/5">
        &copy; 2026 HabitFlow • Built by Jaskirat
      </div>
    </aside>
  );
};
