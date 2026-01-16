import React, { useState, useEffect } from 'react';
import { useAdmin } from '../authHandler/AdminAuth';
import { LogOut, Sun, Moon, Clock, Globe } from 'lucide-react';
import ThemeToggleButton from '../../helpers/ThemeToggleButton';

function AdminHeader() {
  const { adminProfile, adminLogout } = useAdmin();
  const [times, setTimes] = useState({ nepal: '', australia: '' });
  const [showNepal, setShowNepal] = useState(true); // Toggle between timezones

  // 1. Dual Timezone Clock Logic
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      
      const nepalTime = now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kathmandu',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });

      const australiaTime = now.toLocaleTimeString('en-US', {
        timeZone: 'Australia/Sydney',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });

      setTimes({ nepal: nepalTime, australia: australiaTime });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <header className="bg-[var(--color-surface)] border-b border-[var(--color-text-muted)]/10 px-6 py-4 sticky top-0 z-50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left Side: Profile Info */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center text-white font-black text-sm border-2 border-orange-500">
            {adminProfile?.name?.charAt(0) || 'A'}
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-tighter text-[var(--color-text)] leading-none">
              {adminProfile?.name || 'Staff Administrator'}
            </h1>
            <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest">
              Access Level: {adminProfile?.role || 'Root'}
            </span>
          </div>
        </div>

        {/* Right Side: Tools & Actions */}
        <div className="flex items-center gap-6">
          
          {/* Timezone Switcher */}
          <button 
            onClick={() => setShowNepal(!showNepal)}
            className="hidden md:flex items-center gap-3 px-4 py-2 bg-[var(--color-bg)] rounded-xl border border-[var(--color-text-muted)]/10 hover:border-orange-500/50 transition-all group"
          >
            <div className="text-right">
              <p className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-muted)]">
                {showNepal ? 'Kathmandu, NP' : 'Sydney, AU'}
              </p>
              <p className="text-xs font-mono font-bold">
                {showNepal ? times.nepal : times.australia}
              </p>
            </div>
            <Globe size={16} className="text-orange-500 group-hover:rotate-180 transition-transform duration-500" />
          </button>

          <div className="h-8 w-[1px] bg-[var(--color-text-muted)]/10 hidden md:block"></div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <ThemeToggleButton />

            <button 
              onClick={adminLogout}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all group"
            >
              <span className="hidden sm:inline">Terminate Session</span>
              <LogOut size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;