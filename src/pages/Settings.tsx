import React from 'react';
import { useAppContext } from '../store/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { Moon, Sun, Trash2, Download, Monitor, User, Flame } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const sectionStyle: React.CSSProperties = {
  background: 'var(--bg-surface)',
  borderRadius: '20px',
  border: '1px solid var(--border-default)',
  padding: '24px',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.78rem',
  color: 'var(--text-secondary)',
  marginBottom: '10px',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

export const Settings: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { clearAllData }    = useAppActions();
  const { user }            = state;
  const navigate            = useNavigate();

  const handleExport = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({
      exportedAt: new Date().toISOString(), appVersion: '1.0.0',
      user: state.user, habits: state.habits, logs: state.logs,
    }, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `habitflow-export-${new Date().toISOString().split('T')[0]}.json`);
    a.click();
  };

  const handleClear = () => {
    if (window.confirm('CRITICAL WARNING: This will permanently delete all your habits, logs, and badges. Are you absolutely sure?')) {
      if (window.confirm('Last chance. Click OK to wipe everything.')) {
        clearAllData();
        navigate('/onboarding');
      }
    }
  };

  const updateName      = (e: React.ChangeEvent<HTMLInputElement>) => dispatch({ type: 'UPDATE_USER', payload: { name: e.target.value } });
  const updateTheme     = (theme: 'light' | 'dark' | 'system')    => dispatch({ type: 'UPDATE_USER', payload: { theme } });
  const updateWeekStart = (weekStartsOn: 'sunday' | 'monday')     => dispatch({ type: 'UPDATE_USER', payload: { weekStartsOn } });

  const themeOptions = [
    { key: 'dark',   label: 'Dark',   Icon: Moon   },
    { key: 'light',  label: 'Light',  Icon: Sun    },
    { key: 'system', label: 'System', Icon: Monitor },
  ] as const;

  return (
    <div className="page-enter" style={{ padding: '24px 20px', maxWidth: '640px', margin: '0 auto', paddingBottom: '100px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '2rem', letterSpacing: '-0.02em' }}>
        Settings
      </h1>

      {/* ── Profile ── */}
      <section style={sectionStyle}>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem',
          borderBottom: '1px solid var(--border-default)', paddingBottom: '14px', marginBottom: '18px',
          display: 'flex', alignItems: 'center', gap: '8px', color: '#F97316',
        }}>
          <User style={{ width: '18px', height: '18px' }} /> Profile
        </h2>
        <label style={labelStyle}>Display Name</label>
        <input
          type="text"
          value={user.name}
          onChange={updateName}
          style={{
            width: '100%', background: 'var(--bg-input)',
            border: '1px solid var(--border-default)', borderRadius: '14px',
            padding: '12px 16px', color: 'var(--text-primary)',
            fontSize: '0.9rem', fontFamily: 'var(--font-body)', outline: 'none',
          }}
        />
      </section>

      {/* ── Preferences ── */}
      <section style={sectionStyle}>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem',
          borderBottom: '1px solid var(--border-default)', paddingBottom: '14px', marginBottom: '18px',
        }}>
          Preferences
        </h2>

        {/* Theme */}
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>Theme</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
            {themeOptions.map(({ key, label, Icon }) => (
              <button
                key={key}
                onClick={() => updateTheme(key)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                  padding: '16px', borderRadius: '14px', border: 'none', cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  background: user.theme === key ? 'rgba(249,115,22,0.12)' : 'var(--bg-input)',
                  color: user.theme === key ? '#F97316' : 'var(--text-secondary)',
                  outline: user.theme === key ? '1px solid rgba(249,115,22,0.3)' : '1px solid transparent',
                }}
              >
                <Icon style={{ width: '22px', height: '22px' }} />
                <span style={{ fontSize: '0.82rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Week starts on */}
        <div>
          <label style={labelStyle}>Week Starts On</label>
          <div style={{ display: 'flex', gap: '12px' }}>
            {(['sunday', 'monday'] as const).map(d => (
              <label
                key={d}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  cursor: 'pointer', fontSize: '0.9rem',
                  color: user.weekStartsOn === d ? '#F97316' : 'var(--text-secondary)',
                  fontWeight: user.weekStartsOn === d ? 700 : 400,
                }}
              >
                <input
                  type="radio"
                  name="weekStart"
                  checked={user.weekStartsOn === d}
                  onChange={() => updateWeekStart(d)}
                  style={{ accentColor: '#F97316', width: '16px', height: '16px' }}
                />
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* ── Data Management ── */}
      <section style={sectionStyle}>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem',
          borderBottom: '1px solid var(--border-default)', paddingBottom: '14px', marginBottom: '18px',
        }}>
          Data Management
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
          All data is stored locally on this device. No cloud sync is used.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            onClick={handleExport}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              background: 'var(--bg-input)', border: '1px solid var(--border-default)',
              borderRadius: '14px', padding: '14px', cursor: 'pointer',
              color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.9rem',
              fontFamily: 'var(--font-display)', transition: 'all 0.15s',
            }}
          >
            <Download style={{ width: '18px', height: '18px' }} /> Export Data (JSON)
          </button>

          <button
            onClick={handleClear}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: '14px', padding: '14px', cursor: 'pointer',
              color: '#EF4444', fontWeight: 700, fontSize: '0.9rem',
              fontFamily: 'var(--font-display)', transition: 'all 0.15s',
            }}
          >
            <Trash2 style={{ width: '18px', height: '18px' }} /> Wipe All Data
          </button>
        </div>
      </section>

      {/* Footer */}
      <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', paddingTop: '8px' }}>
        HabitFlow v1.0.0 •{' '}
        <span style={{ color: '#F97316', fontWeight: 600 }}>Developed by Jaskirat</span>
      </div>
    </div>
  );
};
