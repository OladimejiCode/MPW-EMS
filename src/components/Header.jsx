
import React, { useState } from 'react';
import { LogOut, Settings, User, Bell, Sun, Moon, Trash2 } from 'lucide-react';
import MPWLogo from '@/components/MPWLogo';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { AnimatePresence } from 'framer-motion';
import NotificationsPanel from '@/components/NotificationsPanel';
import ProfileSettingsModal from '@/components/ProfileSettingsModal';

function Header({
  currentDate,
  onAdminPanelClick,
  onDeleteEventsClick
}) {
  const {
    currentUser, logout, isAuthenticated, isAdmin, openLogin, notifications, isDarkMode, toggleTheme
  } = useAuth();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const getGreeting = () => {
    if (!currentUser || !currentUser.firstName) return 'Welcome';
    const hour = new Date().getHours();
    let timeGreeting = 'Good Morning';
    if (hour >= 12 && hour < 17) timeGreeting = 'Good Afternoon';
    if (hour >= 17 || hour < 5) timeGreeting = 'Good Evening';
    return `${timeGreeting}, ${currentUser.firstName}`;
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/50 shadow-md z-30 relative transition-colors duration-300">
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <MPWLogo />
          <div className="hidden md:block h-6 w-px bg-slate-200 dark:bg-slate-700"></div>
          <h1 className="hidden md:block text-slate-800 dark:text-white font-medium text-lg">Event Management System (EMS)</h1>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <Button onClick={toggleTheme} variant="ghost" size="icon" className="h-9 w-9 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>

          {isAuthenticated ? (
            <>
              {isAdmin && (
                <>
                  <Button 
                    onClick={onDeleteEventsClick} 
                    variant="ghost" 
                    size="sm" 
                    className="hidden sm:flex text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Delete Events"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Events
                  </Button>

                  <Button onClick={onAdminPanelClick} variant="ghost" size="sm" className="hidden sm:flex text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Settings className="w-4 h-4 mr-2" />
                    Admin
                  </Button>
                </>
              )}

              <div className="relative">
                <Button 
                    onClick={() => setShowNotifications(!showNotifications)} 
                    size="icon" 
                    variant="ghost"
                    className="h-9 w-9 text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 relative"
                >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                        </span>
                    )}
                </Button>
                <AnimatePresence>
                    {showNotifications && <NotificationsPanel onClose={() => setShowNotifications(false)} />}
                </AnimatePresence>
              </div>
              
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700 ml-2">
                <Button 
                    onClick={() => setShowProfileModal(true)}
                    variant="ghost" 
                    size="sm" 
                    className="flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                    <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-xs">
                        {currentUser.firstName?.[0] || 'A'}
                    </div>
                    <span className="text-xs hidden sm:inline-block font-medium">{currentUser.firstName || 'Admin'}</span>
                </Button>
                
                <Button onClick={logout} size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <Button onClick={openLogin} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 h-8">
              <User className="w-3.5 h-3.5 mr-2" />
              Staff Login
            </Button>
          )}
        </div>
      </div>
      <AnimatePresence>
        {showProfileModal && <ProfileSettingsModal onClose={() => setShowProfileModal(false)} />}
      </AnimatePresence>
    </header>
  );
}
export default Header;
