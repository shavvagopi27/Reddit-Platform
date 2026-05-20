import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-reddit-dark">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 pt-16 pb-8">
        <div className="flex gap-6 mt-4">
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <Sidebar />
          </aside>
        </div>
      </div>
    </div>
  );
}
