import React from 'react';
import Navbar from './Navbar';
import BottomNav from './BottomNav';
import OfflineBanner from '../ui/OfflineBanner';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-ui-background animate-fade-in flex flex-col">
      <Navbar />
      <OfflineBanner />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pt-4 pb-20 md:pb-8">
        {children}
      </main>
      <BottomNav />
    </div>
  );
};

export default Layout;
