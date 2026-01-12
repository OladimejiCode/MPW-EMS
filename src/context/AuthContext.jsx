
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const DEFAULT_ADMINS = [
  { email: 'Alessandra.Fiorini@mpw.ac.uk', password: '1234', hasChangedPassword: false, firstName: '', lastName: '', isFirstLogin: true },
  { email: 'Scott.Platt@mpw.ac.uk', password: '1234', hasChangedPassword: false, firstName: '', lastName: '', isFirstLogin: true },
  { email: 'Robin.Edmonds@mpw.ac.uk', password: '1234', hasChangedPassword: false, firstName: '', lastName: '', isFirstLogin: true },
  { email: 'oladimeji.oladiti@mpw.ac.uk', password: '1234', hasChangedPassword: false, firstName: '', lastName: '', isFirstLogin: true }
];

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [adminAccounts, setAdminAccounts] = useState([]);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activityLog, setActivityLog] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    // Load admin accounts
    const storedAdmins = localStorage.getItem('adminAccounts');
    if (storedAdmins) {
      setAdminAccounts(JSON.parse(storedAdmins));
    } else {
      setAdminAccounts(DEFAULT_ADMINS);
      localStorage.setItem('adminAccounts', JSON.stringify(DEFAULT_ADMINS));
    }

    // Load persistent login
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }

    // Load events
    const storedEvents = localStorage.getItem('events');
    if (storedEvents) {
      setEvents(JSON.parse(storedEvents));
    }

    // Load notifications
    const storedNotifications = localStorage.getItem('notifications');
    if (storedNotifications) setNotifications(JSON.parse(storedNotifications));

    // Load Activity Log
    const storedLog = localStorage.getItem('activityLog');
    if (storedLog) setActivityLog(JSON.parse(storedLog));

    // Load Theme
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) {
      setIsDarkMode(storedTheme === 'dark');
    }
  }, []);

  useEffect(() => {
    // Apply theme
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);

  const logActivity = (action, details) => {
    if (!currentUser) return;
    const newLog = {
      id: Date.now().toString(),
      adminName: `${currentUser.firstName} ${currentUser.lastName}` || currentUser.email,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    const updatedLog = [newLog, ...activityLog];
    setActivityLog(updatedLog);
    localStorage.setItem('activityLog', JSON.stringify(updatedLog));
  };

  const saveEvents = (updatedEvents, actionType = 'UPDATE', details = '') => {
    setEvents(updatedEvents);
    localStorage.setItem('events', JSON.stringify(updatedEvents));
    logActivity(actionType, details);
  };

  const addNotification = (message, type = 'info') => {
    const newNotification = {
      id: Date.now().toString() + Math.random().toString(),
      message,
      type,
      timestamp: new Date().toISOString(),
      isRead: false
    };
    const updated = [newNotification, ...notifications];
    setNotifications(updated);
    localStorage.setItem('notifications', JSON.stringify(updated));
  };

  const markNotificationAsRead = (id) => {
    const updated = notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
    setNotifications(updated);
    localStorage.setItem('notifications', JSON.stringify(updated));
  };
  
  const clearAllNotifications = () => {
    setNotifications([]);
    localStorage.setItem('notifications', JSON.stringify([]));
  };

  const login = (email, password) => {
    const admin = adminAccounts.find(
      acc => acc.email.toLowerCase() === email.toLowerCase() && acc.password === password
    );

    if (admin) {
      const user = { 
        email: admin.email, 
        isAdmin: true, 
        hasChangedPassword: admin.hasChangedPassword,
        firstName: admin.firstName || '',
        lastName: admin.lastName || '',
        isFirstLogin: admin.isFirstLogin !== undefined ? admin.isFirstLogin : true
      };
      
      setCurrentUser(user);
      setIsAuthenticated(true);
      localStorage.setItem('currentUser', JSON.stringify(user));
      setShowLoginModal(false);
      logActivity('LOGIN', 'User logged in');
      return { success: true };
    }
    return { success: false, error: 'Invalid admin credentials.' };
  };

  const logout = () => {
    logActivity('LOGOUT', 'User logged out');
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  const updateAdminProfile = (email, { firstName, lastName, password }) => {
    const adminIndex = adminAccounts.findIndex(acc => acc.email.toLowerCase() === email.toLowerCase());
    if (adminIndex === -1) return { success: false, error: 'User not found' };

    const updatedAdmins = [...adminAccounts];
    const oldAdmin = updatedAdmins[adminIndex];
    
    updatedAdmins[adminIndex] = {
      ...oldAdmin,
      firstName,
      lastName,
      password: password || oldAdmin.password,
      hasChangedPassword: true,
      isFirstLogin: false
    };

    setAdminAccounts(updatedAdmins);
    localStorage.setItem('adminAccounts', JSON.stringify(updatedAdmins));

    if (currentUser && currentUser.email.toLowerCase() === email.toLowerCase()) {
      const updatedUser = { ...currentUser, firstName, lastName, hasChangedPassword: true, isFirstLogin: false };
      setCurrentUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
    
    logActivity('PROFILE_UPDATE', `Updated profile for ${email}`);
    return { success: true };
  };

  const addAdmin = (email, password) => {
    if (adminAccounts.some(acc => acc.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'Admin already exists' };
    }
    const newAdmin = { email, password, hasChangedPassword: false, isFirstLogin: true, firstName: '', lastName: '' };
    const updatedAdmins = [...adminAccounts, newAdmin];
    setAdminAccounts(updatedAdmins);
    localStorage.setItem('adminAccounts', JSON.stringify(updatedAdmins));
    logActivity('ADMIN_ADD', `Added new admin: ${email}`);
    return { success: true };
  };

  const deleteAdmin = (email) => {
    if (adminAccounts.length <= 1) return { success: false, error: 'Cannot delete the last admin' };
    const updatedAdmins = adminAccounts.filter(acc => acc.email.toLowerCase() !== email.toLowerCase());
    setAdminAccounts(updatedAdmins);
    localStorage.setItem('adminAccounts', JSON.stringify(updatedAdmins));
    logActivity('ADMIN_DELETE', `Deleted admin: ${email}`);
    return { success: true };
  };

  // --- Deletion Functions ---

  const verifyPassword = (password) => {
    if (!currentUser) return false;
    const admin = adminAccounts.find(acc => acc.email.toLowerCase() === currentUser.email.toLowerCase());
    return admin && admin.password === password;
  };

  const deleteAllEvents = (password) => {
    if (!verifyPassword(password)) return { success: false, error: 'Incorrect password' };
    
    const count = events.length;
    saveEvents([], 'DELETE_ALL', `Deleted all ${count} events`);
    return { success: true, count };
  };

  const deleteEventsByYear = (year, password) => {
    if (!verifyPassword(password)) return { success: false, error: 'Incorrect password' };
    
    const initialCount = events.length;
    const filteredEvents = events.filter(e => {
      const eventYear = new Date(e.date).getFullYear();
      return eventYear !== parseInt(year);
    });
    
    if (filteredEvents.length === initialCount) return { success: true, count: 0 };
    
    const deletedCount = initialCount - filteredEvents.length;
    saveEvents(filteredEvents, 'DELETE_BY_YEAR', `Deleted ${deletedCount} events for year ${year}`);
    return { success: true, count: deletedCount };
  };

  const deleteEventsByMonth = (year, month, password) => {
    if (!verifyPassword(password)) return { success: false, error: 'Incorrect password' };

    const initialCount = events.length;
    // Note: Month is 0-indexed in JS Date, but typically 1-indexed in UI. Assuming 1-indexed passed from UI.
    const targetMonth = parseInt(month) - 1; 
    const targetYear = parseInt(year);

    const filteredEvents = events.filter(e => {
      const d = new Date(e.date);
      return !(d.getFullYear() === targetYear && d.getMonth() === targetMonth);
    });

    const deletedCount = initialCount - filteredEvents.length;
    saveEvents(filteredEvents, 'DELETE_BY_MONTH', `Deleted ${deletedCount} events for ${month}/${year}`);
    return { success: true, count: deletedCount };
  };

  const deleteEventsByWeek = (startDate, endDate, password) => {
    if (!verifyPassword(password)) return { success: false, error: 'Incorrect password' };
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const initialCount = events.length;

    const filteredEvents = events.filter(e => {
      const d = new Date(e.date);
      return !(d >= start && d <= end);
    });

    const deletedCount = initialCount - filteredEvents.length;
    saveEvents(filteredEvents, 'DELETE_BY_WEEK', `Deleted ${deletedCount} events between ${startDate} and ${endDate}`);
    return { success: true, count: deletedCount };
  };

  const deleteEventsByDay = (date, password) => {
    if (!verifyPassword(password)) return { success: false, error: 'Incorrect password' };
    
    const targetDate = new Date(date).toISOString().split('T')[0];
    const initialCount = events.length;

    const filteredEvents = events.filter(e => e.date !== targetDate);

    const deletedCount = initialCount - filteredEvents.length;
    saveEvents(filteredEvents, 'DELETE_BY_DAY', `Deleted ${deletedCount} events on ${targetDate}`);
    return { success: true, count: deletedCount };
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated, currentUser, isAdmin: currentUser?.isAdmin || false,
        adminAccounts, login, logout, updateAdminProfile, addAdmin, deleteAdmin,
        showLoginModal, openLogin: () => setShowLoginModal(true), closeLogin: () => setShowLoginModal(false),
        events, saveEvents, notifications, addNotification, markNotificationAsRead, clearAllNotifications,
        activityLog, isDarkMode, toggleTheme,
        deleteAllEvents, deleteEventsByYear, deleteEventsByMonth, deleteEventsByWeek, deleteEventsByDay
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
