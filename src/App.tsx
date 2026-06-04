import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard, HabitList, HabitForm, HabitDetail, Progress, Log, Settings, Onboarding, Badges, Profile } from './pages';
import { useAppContext } from './store/AppContext';
import { Toaster } from 'react-hot-toast';

function App() {
  const { state } = useAppContext();

  return (
    <>
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#1A1A1A',
            color: '#FFFFFF',
            border: '1px solid #2A2A2A',
            borderRadius: '14px',
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          },
          success: { iconTheme: { primary: '#22C55E', secondary: '#1A1A1A' } },
          error:   { iconTheme: { primary: '#EF4444', secondary: '#1A1A1A' } },
        }}
      />
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />

        {/* Protected Routes */}
        <Route element={state.isOnboarded ? <Layout /> : <Navigate to="/onboarding" replace />}>
          <Route path="/"              element={<Dashboard />} />
          <Route path="/habits"        element={<HabitList />} />
          <Route path="/habits/new"    element={<HabitForm />} />
          <Route path="/habits/:id/edit" element={<HabitForm />} />
          <Route path="/habits/:id"    element={<HabitDetail />} />
          <Route path="/log"           element={<Log />} />
          <Route path="/progress"      element={<Progress />} />
          <Route path="/badges"        element={<Badges />} />
          <Route path="/profile"       element={<Profile />} />
          <Route path="/settings"      element={<Settings />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
