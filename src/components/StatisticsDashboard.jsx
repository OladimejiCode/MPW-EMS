
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Users, Calendar, MapPin, Activity } from 'lucide-react';
import { EVENT_COLORS } from '@/constants';
import UpcomingEventsWidget from '@/components/UpcomingEventsWidget';

function StatCard({ title, value, subtext, icon: Icon, color }) {
  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{value}</h3>
        {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
      </div>
      <div className={`p-2 rounded-lg ${color} bg-opacity-10`}>
        <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
      </div>
    </div>
  );
}

function StatisticsDashboard({ events }) {
  const stats = useMemo(() => {
    const totalEvents = events.length;
    
    // Status Breakdown
    const byStatus = events.reduce((acc, ev) => {
      acc[ev.status] = (acc[ev.status] || 0) + 1;
      return acc;
    }, {});

    // Top Rooms
    const roomCounts = {};
    events.forEach(ev => {
      const rooms = Array.isArray(ev.classroom) ? ev.classroom : [ev.classroom];
      rooms.forEach(r => {
        roomCounts[r] = (roomCounts[r] || 0) + 1;
      });
    });
    const topRooms = Object.entries(roomCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Upcoming (next 7 days)
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    const upcomingCount = events.filter(ev => {
        const d = new Date(ev.date);
        return d >= today && d <= nextWeek;
    }).length;

    return { totalEvents, byStatus, topRooms, upcomingCount };
  }, [events]);

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full bg-slate-50 dark:bg-slate-900/50 transition-colors">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
            title="Total Events" 
            value={stats.totalEvents} 
            icon={Calendar} 
            color="bg-blue-500" 
        />
        <StatCard 
            title="Upcoming (7 Days)" 
            value={stats.upcomingCount} 
            icon={Activity} 
            color="bg-green-500" 
        />
        <StatCard 
            title="Most Used Room" 
            value={stats.topRooms[0]?.[0] || 'N/A'} 
            subtext={`${stats.topRooms[0]?.[1] || 0} bookings`}
            icon={MapPin} 
            color="bg-purple-500" 
        />
        <StatCard 
            title="Active References" 
            value={Object.keys(stats.byStatus).length} 
            icon={BarChart} 
            color="bg-orange-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Event Reference Breakdown</h4>
            <div className="space-y-4">
                {Object.entries(stats.byStatus).map(([status, count]) => {
                    const config = EVENT_COLORS[status] || EVENT_COLORS.mpw_confirmed;
                    const percentage = Math.round((count / stats.totalEvents) * 100);
                    return (
                        <div key={status}>
                            <div className="flex justify-between text-xs mb-1">
                                <span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: config.hex }}></span>
                                    {config.label}
                                </span>
                                <span className="text-slate-500 font-bold">{count} ({percentage}%)</span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${percentage}%` }}
                                    className="h-full"
                                    style={{ backgroundColor: config.hex }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        {/* Top Rooms */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Top 5 Busiest Rooms</h4>
            <div className="space-y-4">
                {stats.topRooms.map(([room, count], index) => (
                    <div key={room} className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-bold text-sm text-slate-600 dark:text-slate-300">
                            {index + 1}
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between items-center">
                                <span className="font-medium text-slate-900 dark:text-white">{room}</span>
                                <span className="text-sm font-bold text-blue-500">{count}</span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 mt-1.5 overflow-hidden">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(count / (stats.topRooms[0][1] || 1)) * 100}%` }}
                                    className="h-full bg-blue-500"
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Replaced hardcoded list with new reusable widget */}
      <UpcomingEventsWidget events={events} />
    </div>
  );
}

export default StatisticsDashboard;
