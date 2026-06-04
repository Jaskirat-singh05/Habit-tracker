import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';

export const Layout: React.FC = () => {
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0F0F0F' }}>
      <Sidebar />
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 scroll-smooth">
        <div className="max-w-5xl mx-auto w-full">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </div>
  );
};
