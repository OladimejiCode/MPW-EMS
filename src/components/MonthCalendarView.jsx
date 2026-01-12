
import React from 'react';
import { motion } from 'framer-motion';
import { EVENT_COLORS } from '@/constants';

function MonthCalendarView({ currentDate, events, onDateClick }) {
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { days, firstDay, year, month };
  };

  const { days, firstDay, year, month } = getDaysInMonth(currentDate);
  
  // Generate calendar grid
  const blanks = Array(firstDay).fill(null);
  const dayNumbers = Array.from({ length: days }, (_, i) => i + 1);
  const calendarDays = [...blanks, ...dayNumbers];

  const getEventsForDay = (day) => {
    if (!day) return [];
    const dateStr = new Date(year, month, day + 1).toISOString().split('T')[0];
    return events.filter(e => e.date === dateStr);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-900/50">
      <div className="grid grid-cols-7 gap-px bg-slate-200 dark:bg-slate-700 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="bg-slate-100 dark:bg-slate-800 p-2 text-center text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {day}
          </div>
        ))}
        
        {calendarDays.map((day, index) => {
          const dayEvents = getEventsForDay(day);
          const isToday = day && new Date().toDateString() === new Date(year, month, day).toDateString();
          const isSelected = day && currentDate.getDate() === day;

          return (
            <div 
              key={index}
              onClick={() => day && onDateClick(new Date(year, month, day))}
              className={`min-h-[100px] bg-white dark:bg-slate-900 p-2 transition-all hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer flex flex-col gap-1 ${!day ? 'bg-slate-50 dark:bg-slate-950 pointer-events-none' : ''}`}
            >
              {day && (
                <>
                  <div className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1 ${isToday ? 'bg-blue-500 text-white' : isSelected ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                    {day}
                  </div>
                  <div className="flex flex-col gap-1 overflow-y-auto max-h-[80px] custom-scrollbar">
                    {dayEvents.slice(0, 4).map(event => {
                       const color = EVENT_COLORS[event.status] || EVENT_COLORS.mpw_confirmed;
                       return (
                         <div key={event.id} className={`text-[10px] truncate px-1.5 py-0.5 rounded ${color.bg} text-white`}>
                           {event.time} {event.name}
                         </div>
                       );
                    })}
                    {dayEvents.length > 4 && (
                        <div className="text-[9px] text-center text-slate-400 font-medium">
                            +{dayEvents.length - 4} more
                        </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MonthCalendarView;
