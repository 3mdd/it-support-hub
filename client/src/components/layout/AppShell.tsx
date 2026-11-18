import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useLanguage } from '../../context/LanguageContext';

export const AppShell: React.FC = () => {
  const { isRtl } = useLanguage();

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Sticky Full-Height Sidebar */}
      <Sidebar />

      {/* Main Body Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header />
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
