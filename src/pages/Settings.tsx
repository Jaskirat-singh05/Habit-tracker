import React from 'react';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { Moon, Sun, Trash2, Download, Monitor, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Settings: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { clearAllData } = useAppActions();
  const { user } = state;
  const navigate = useNavigate();

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      exportedAt: new Date().toISOString(),
      appVersion: "1.0.0",
      user: state.user,
      habits: state.habits,
      logs: state.logs
    }, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `habitforge-export-${new Date().toISOString().split('T')[0]}.json`);
    dlAnchorElem.click();
  };

  const handleClear = () => {
    if (window.confirm("CRITICAL WARNING: This will permanently delete all your habits, logs, and badges. Are you absolutely sure?")) {
      if (window.confirm("Last chance. Click OK to wipe everything.")) {
        clearAllData();
        navigate('/onboarding');
      }
    }
  };

  const updateName = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'UPDATE_USER', payload: { name: e.target.value } });
  };

  const updateTheme = (theme: 'light' | 'dark' | 'system') => {
    dispatch({ type: 'UPDATE_USER', payload: { theme } });
  };

  const updateWeekStart = (weekStartsOn: 'sunday' | 'monday') => {
    dispatch({ type: 'UPDATE_USER', payload: { weekStartsOn } });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto animate-in fade-in duration-500 space-y-8">
      <h1 className="text-3xl font-bold font-display">Settings</h1>

      <section className="glass-card p-6 space-y-6">
        <h2 className="text-xl font-bold font-display border-b border-[var(--border-default)] pb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-[var(--accent-indigo)]" /> Profile
        </h2>
        
        <div>
          <label className="block text-sm text-[var(--text-secondary)] mb-2">Display Name</label>
          <input 
            type="text" 
            value={user.name} 
            onChange={updateName}
            className="w-full bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl px-4 py-3 focus:border-[var(--accent-indigo)] outline-none"
          />
        </div>
      </section>

      <section className="glass-card p-6 space-y-6">
        <h2 className="text-xl font-bold font-display border-b border-[var(--border-default)] pb-4">Preferences</h2>
        
        <div>
          <label className="block text-sm text-[var(--text-secondary)] mb-3">Theme</label>
          <div className="grid grid-cols-3 gap-3">
            <button 
              onClick={() => updateTheme('dark')}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border ${user.theme === 'dark' ? 'border-[var(--accent-indigo)] bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]' : 'border-[var(--border-default)] text-[var(--text-secondary)] hover:border-white/20'}`}
            >
              <Moon className="w-6 h-6" />
              <span className="text-sm font-bold">Dark</span>
            </button>
            <button 
              onClick={() => updateTheme('light')}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border ${user.theme === 'light' ? 'border-[var(--accent-indigo)] bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]' : 'border-[var(--border-default)] text-[var(--text-secondary)] hover:border-white/20'}`}
            >
              <Sun className="w-6 h-6" />
              <span className="text-sm font-bold">Light</span>
            </button>
            <button 
              onClick={() => updateTheme('system')}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border ${user.theme === 'system' ? 'border-[var(--accent-indigo)] bg-[var(--accent-indigo)]/10 text-[var(--accent-indigo)]' : 'border-[var(--border-default)] text-[var(--text-secondary)] hover:border-white/20'}`}
            >
              <Monitor className="w-6 h-6" />
              <span className="text-sm font-bold">System</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm text-[var(--text-secondary)] mb-3">Week Starts On</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="weekStart" 
                checked={user.weekStartsOn === 'sunday'} 
                onChange={() => updateWeekStart('sunday')}
                className="accent-[var(--accent-indigo)] w-4 h-4"
              /> 
              Sunday
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="weekStart" 
                checked={user.weekStartsOn === 'monday'} 
                onChange={() => updateWeekStart('monday')}
                className="accent-[var(--accent-indigo)] w-4 h-4"
              /> 
              Monday
            </label>
          </div>
        </div>
      </section>

      <section className="glass-card p-6 space-y-6">
        <h2 className="text-xl font-bold font-display border-b border-[var(--border-default)] pb-4">Data Management</h2>
        
        <p className="text-sm text-[var(--text-secondary)]">
          All your data is stored locally on this device. No cloud sync is used.
        </p>

        <button 
          onClick={handleExport}
          className="w-full flex items-center justify-center gap-2 bg-[var(--bg-input)] hover:bg-[var(--bg-elevated)] border border-[var(--border-default)] py-4 rounded-xl font-bold transition-colors"
        >
          <Download className="w-5 h-5" /> Export Data (JSON)
        </button>

        <button 
          onClick={handleClear}
          className="w-full flex items-center justify-center gap-2 bg-[var(--accent-rose)]/10 text-[var(--accent-rose)] hover:bg-[var(--accent-rose)] hover:text-white py-4 rounded-xl font-bold transition-colors border border-[var(--accent-rose)]/20"
        >
          <Trash2 className="w-5 h-5" /> Wipe All Data
        </button>
      </section>
      
      <div className="text-center text-sm text-[var(--text-secondary)] mt-8 pb-8">
        HabitForge v1.0.0 &bull; <span className="text-[var(--accent-indigo)] font-semibold">Developed by Jaskirat</span>
      </div>
    </div>
  );
};
