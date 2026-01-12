
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { EVENT_COLORS } from '@/constants';

function UpcomingEventsWidget({ events }) {
  const upcomingList = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    return events
      .filter(ev => {
        // Exclude classes
        if (ev.status === 'classes') return false;
        
        const evDate = new Date(ev.date);
        return evDate >= now;
      })
      .sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateA - dateB;
      })
      .slice(0, 5);
  }, [events]);

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-500" />
          Upcoming Events (Non-Classes)
        </h4>
        <span className="text-xs text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-full">Top 5</span>
      </div>

      <div className="space-y-3">
        {upcomingList.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-dashed border-slate-200 dark:border-slate-700">
            No upcoming events found.
          </div>
        ) : (
          upcomingList.map((event) => {
            const config = EVENT_COLORS[event.status] || EVENT_COLORS.mpw_confirmed;
            const eventDate = new Date(event.date);

            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors gap-3"
              >
                <div className="flex items-start gap-3 w-full">
                  <div className="flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-700 rounded p-2 min-w-[3.5rem] shrink-0">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      {eventDate.toLocaleString('default', { month: 'short' })}
                    </span>
                    <span className="text-lg font-bold text-slate-900 dark:text-white leading-none">
                      {eventDate.getDate()}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h5 className="font-bold text-sm text-slate-900 dark:text-white truncate max-w-full">
                        {event.name}
                      </h5>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-medium border ${config.bg} ${config.border} bg-opacity-20 text-opacity-100 dark:text-white whitespace-nowrap`}
                        style={{ borderColor: config.hex, color: config.hex }}
                      >
                        {config.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {event.time} ({event.duration})
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {Array.isArray(event.classroom) ? event.classroom.join(', ') : event.classroom}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-400 sm:text-right pl-14 sm:pl-0 shrink-0">
                  <span className="block text-[10px] uppercase tracking-wider mb-0.5">Admin</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {event.comments && event.comments.length > 0
                      ? event.comments[0].author
                      : 'System Admin'}
                  </span>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default UpcomingEventsWidget;
