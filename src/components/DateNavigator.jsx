
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

function DateNavigator({ currentDate, onDateSelect }) {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const handlePrevDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    onDateSelect(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    onDateSelect(newDate);
  };

  const handleDateChange = (e) => {
    const dateStr = e.target.value;
    if (dateStr) {
      onDateSelect(new Date(dateStr));
      setIsDatePickerOpen(false);
    }
  };

  // Helper to get day name
  const getDayName = (date) => date.toLocaleDateString('en-US', { weekday: 'long' });
  const getFormattedDate = (date) => date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-2 z-20">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Navigation Controls */}
        <div className="flex items-center justify-center gap-4 w-full md:w-auto bg-slate-50 dark:bg-slate-800/50 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handlePrevDay}
            className="h-8 w-8 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </Button>

          <div className="flex flex-col items-center min-w-[160px] relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentDate.toISOString()}
                initial={{ y: 5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -5, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="text-center cursor-pointer"
                onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
              >
                <div className="text-xs uppercase tracking-wide font-semibold text-slate-500 dark:text-slate-400">
                  {getDayName(currentDate)}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
                  {getFormattedDate(currentDate)}
                  <CalendarIcon className="w-3 h-3 text-slate-400" />
                </div>
              </motion.div>
            </AnimatePresence>
            
            {/* Popover Date Picker (Simple HTML5 for compactness) */}
            {isDatePickerOpen && (
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 z-50 bg-white dark:bg-slate-800 p-3 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700">
                <label className="block text-xs font-bold text-slate-500 mb-1">Jump to Date</label>
                <input 
                  type="date" 
                  value={currentDate.toISOString().split('T')[0]}
                  onChange={handleDateChange}
                  className="block w-full text-sm p-2 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                  autoFocus
                />
              </div>
            )}
          </div>

          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleNextDay}
            className="h-8 w-8 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm"
          >
            <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </Button>
        </div>

        {/* Quick Month Jump (Optional, hidden on small screens) */}
        <div className="hidden md:flex items-center gap-2 overflow-x-auto pb-1 max-w-md scrollbar-hide">
            {[-2, -1, 0, 1, 2].map(offset => {
                const d = new Date(currentDate);
                d.setDate(d.getDate() + offset);
                const isToday = offset === 0;
                return (
                    <button
                        key={offset}
                        onClick={() => onDateSelect(d)}
                        className={`flex flex-col items-center justify-center min-w-[3rem] p-1 rounded-md transition-all ${
                            isToday 
                            ? 'bg-blue-600 text-white shadow-md' 
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                    >
                        <span className="text-[10px] font-bold uppercase">{d.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                        <span className={`text-sm font-bold ${isToday ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>{d.getDate()}</span>
                    </button>
                )
            })}
        </div>
      </div>
      
      {/* Date Picker Overlay Backdrop */}
      {isDatePickerOpen && (
        <div className="fixed inset-0 z-10" onClick={() => setIsDatePickerOpen(false)} />
      )}
    </div>
  );
}

export default DateNavigator;
