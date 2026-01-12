
import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Bell, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';

function NotificationsPanel({ onClose }) {
  const { notifications, markNotificationAsRead, clearAllNotifications } = useAuth();
  const panelRef = useRef(null);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const sortedNotifications = [...notifications].sort((a, b) => {
    if (a.isRead === b.isRead) return new Date(b.timestamp) - new Date(a.timestamp);
    return a.isRead ? 1 : -1;
  });

  return (
    <motion.div
      ref={panelRef}
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="absolute top-full right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 overflow-hidden flex flex-col max-h-[80vh]"
    >
      <div className="flex items-center justify-between p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Bell className="w-4 h-4 text-blue-500" />
          Notifications
        </h3>
        <div className="flex items-center gap-1">
          {notifications.length > 0 && (
             <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400"
                onClick={clearAllNotifications}
                title="Clear All"
             >
                <Trash2 className="w-3.5 h-3.5" />
             </Button>
          )}
        </div>
      </div>

      <div className="overflow-y-auto flex-1 p-2 space-y-2">
        {sortedNotifications.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm">
            No notifications yet.
          </div>
        ) : (
          sortedNotifications.map(notification => (
            <div
              key={notification.id}
              onClick={() => markNotificationAsRead(notification.id)}
              className={`p-3 rounded-lg border text-xs cursor-pointer transition-colors relative ${
                notification.isRead 
                  ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400' 
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-sm'
              }`}
            >
              {!notification.isRead && (
                <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-blue-500"></span>
              )}
              <p className="pr-4 mb-1 font-medium">{notification.message}</p>
              <span className="text-[10px] text-slate-400">
                {new Date(notification.timestamp).toLocaleString()}
              </span>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}

export default NotificationsPanel;
