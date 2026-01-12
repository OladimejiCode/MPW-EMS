
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, Calendar as CalendarIcon, PieChart, History, Keyboard } from 'lucide-react';
import Header from '@/components/Header';
import SchedulerGrid from '@/components/SchedulerGrid';
import EventModal from '@/components/EventModal';
import LoginModal from '@/components/LoginModal';
import AdminPanel from '@/components/AdminPanel';
import AdminProfileSetup from '@/components/AdminProfileSetup';
import StatisticsDashboard from '@/components/StatisticsDashboard';
import MonthCalendarView from '@/components/MonthCalendarView';
import ActivityLog from '@/components/ActivityLog';
import KeyboardShortcutsHelp from '@/components/KeyboardShortcutsHelp';
import ReferencesSection from '@/components/ReferencesSection';
import UpcomingEventsWidget from '@/components/UpcomingEventsWidget';
import DateNavigator from '@/components/DateNavigator';
import DeleteEventsModal from '@/components/DeleteEventsModal';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';

function Dashboard() {
  const [currentDate, setCurrentDate] = useState(new Date('2027-01-01')); 
  const [showEventModal, setShowEventModal] = useState(false);
  const [showDeleteEventsModal, setShowDeleteEventsModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [initialModalData, setInitialModalData] = useState(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  
  // New States
  const [currentTab, setCurrentTab] = useState('calendar'); // calendar, stats, log
  const [viewMode, setViewMode] = useState('grid'); // grid, month
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);

  const { isAuthenticated, isAdmin, currentUser, showLoginModal, openLogin, events, saveEvents } = useAuth();
  const { toast } = useToast();

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'n' || e.key === 'N') {
        if (isAuthenticated && isAdmin) {
             setEditingEvent(null);
             setInitialModalData({ date: currentDate.toISOString().split('T')[0] });
             setShowEventModal(true);
        }
      } else if (e.key === '?') {
         setShowShortcutsHelp(prev => !prev);
      } else if (e.key === 'Escape') {
         setShowEventModal(false);
         setShowAdminPanel(false);
         setShowShortcutsHelp(false);
         setShowDeleteEventsModal(false);
      } else if (e.key === 'ArrowLeft') {
         const newDate = new Date(currentDate);
         newDate.setDate(newDate.getDate() - 1);
         setCurrentDate(newDate);
      } else if (e.key === 'ArrowRight') {
         const newDate = new Date(currentDate);
         newDate.setDate(newDate.getDate() + 1);
         setCurrentDate(newDate);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthenticated, isAdmin, currentDate]);

  const handleSlotRangeSelect = ({ room, startTime, duration }) => {
    if (!isAuthenticated) { openLogin(); return; }
    if (isAdmin) {
      setEditingEvent(null);
      setInitialModalData({
        date: currentDate.toISOString().split('T')[0],
        classroom: [room],
        time: startTime,
        duration: duration,
        status: 'mpw_confirmed'
      });
      setShowEventModal(true);
    } else {
      toast({ title: "Access Denied", description: "Only administrators can create events.", variant: "destructive" });
    }
  };

  const handleSaveEvent = (eventData) => {
    if (Array.isArray(eventData)) {
        saveEvents([...events, ...eventData], 'CREATE_RECURRING', `Created ${eventData.length} events`);
        toast({ title: "Success", description: `${eventData.length} recurring events created` });
    } else {
        if (editingEvent) {
          const updatedEvents = events.map(e => e.id === eventData.id ? eventData : e);
          saveEvents(updatedEvents, 'UPDATE_EVENT', `Updated event: ${eventData.name}`);
          toast({ title: "Success", description: "Event updated successfully" });
        } else {
          saveEvents([...events, eventData], 'CREATE_EVENT', `Created event: ${eventData.name}`);
          toast({ title: "Success", description: "New event created successfully" });
        }
    }
    setShowEventModal(false);
  };

  const handleDeleteEvent = (eventId) => {
    if (window.confirm("Delete this event permanently?")) {
      const target = events.find(e => e.id === eventId);
      const updatedEvents = events.filter(e => e.id !== eventId);
      saveEvents(updatedEvents, 'DELETE_EVENT', `Deleted event: ${target?.name}`);
      setShowEventModal(false);
      toast({ title: "Deleted", description: "Event removed" });
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden transition-colors duration-300">
      <Header 
        currentDate={currentDate} 
        onAdminPanelClick={() => setShowAdminPanel(true)} 
        onDeleteEventsClick={() => setShowDeleteEventsModal(true)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden relative">
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-2 shadow-sm z-20">
              <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row gap-4 items-center justify-between">
                  {/* Tab Navigation */}
                  <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                      <button onClick={() => setCurrentTab('calendar')} className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all ${currentTab === 'calendar' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}>
                          <CalendarIcon className="w-4 h-4 mr-2" /> Calendar
                      </button>
                      <button onClick={() => setCurrentTab('stats')} className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all ${currentTab === 'stats' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}>
                          <PieChart className="w-4 h-4 mr-2" /> Statistics
                      </button>
                      {isAdmin && (
                        <button onClick={() => setCurrentTab('log')} className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all ${currentTab === 'log' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}>
                            <History className="w-4 h-4 mr-2" /> Activity
                        </button>
                      )}
                  </div>

                  {/* View Toggle */}
                  {currentTab === 'calendar' && (
                      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                          <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-400'}`} title="Grid View">
                              <LayoutGrid className="w-4 h-4" />
                          </button>
                          <button onClick={() => setViewMode('month')} className={`p-1.5 rounded ${viewMode === 'month' ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-400'}`} title="Month View">
                              <CalendarIcon className="w-4 h-4" />
                          </button>
                      </div>
                  )}
              </div>
          </div>
          
          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden relative flex flex-col">
              {currentTab === 'calendar' && (
                  <>
                    <DateNavigator 
                        currentDate={currentDate} 
                        onDateSelect={(date) => { setCurrentDate(date); setViewMode('grid'); }} 
                    />
                    <div className="flex-1 overflow-hidden relative">
                        {viewMode === 'grid' ? (
                            <SchedulerGrid 
                                currentDate={currentDate}
                                events={events}
                                onEventClick={(e) => { setEditingEvent(e); setInitialModalData(null); setShowEventModal(true); }}
                                onSlotRangeSelect={handleSlotRangeSelect}
                            />
                        ) : (
                            <MonthCalendarView 
                                currentDate={currentDate}
                                events={events}
                                onDateClick={(date) => { setCurrentDate(date); setViewMode('grid'); }}
                            />
                        )}
                    </div>
                    {/* References Section */}
                    <ReferencesSection />
                  </>
              )}

              {currentTab === 'stats' && (
                  <div className="flex flex-col h-full overflow-hidden">
                       <StatisticsDashboard events={events} />
                  </div>
              )}
              
              {currentTab === 'log' && isAdmin && <ActivityLog />}
          </div>
      </div>

      {/* Floating Help Button */}
      <button 
        onClick={() => setShowShortcutsHelp(true)}
        className="fixed bottom-4 right-4 bg-slate-800 dark:bg-slate-700 text-white p-2 rounded-full shadow-lg hover:bg-slate-700 transition-colors z-40 opacity-50 hover:opacity-100"
        title="Keyboard Shortcuts (?)"
      >
        <Keyboard className="w-5 h-5" />
      </button>

      <AnimatePresence>
        {showLoginModal && <LoginModal key="login-modal" />}
        {isAuthenticated && currentUser?.isFirstLogin && <AdminProfileSetup key="profile-setup" />}
        {showEventModal && <EventModal key="event-modal" event={editingEvent} initialData={initialModalData} events={events} onClose={() => setShowEventModal(false)} onSave={handleSaveEvent} onDelete={handleDeleteEvent} />}
        {showAdminPanel && <AdminPanel onClose={() => setShowAdminPanel(false)} />}
        {showShortcutsHelp && <KeyboardShortcutsHelp onClose={() => setShowShortcutsHelp(false)} />}
        {showDeleteEventsModal && <DeleteEventsModal onClose={() => setShowDeleteEventsModal(false)} />}
      </AnimatePresence>
    </div>
  );
}

export default Dashboard;
