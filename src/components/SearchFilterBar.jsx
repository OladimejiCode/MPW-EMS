
import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EVENT_COLORS } from '@/constants';

function SearchFilterBar({ filters, setFilters, onClear }) {
  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm transition-colors duration-300">
      <div className="flex-1 w-full flex gap-3 items-center">
        <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <input 
                type="text"
                name="search"
                value={filters.search}
                onChange={handleChange}
                placeholder="Search events, rooms, or admins..."
                className="w-full pl-9 pr-3 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors"
            />
        </div>
        
        <div className="flex items-center gap-2">
            <select
                name="status"
                value={filters.status}
                onChange={handleChange}
                className="py-2 px-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors max-w-[250px] truncate"
            >
                <option value="all">All References</option>
                {Object.entries(EVENT_COLORS).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                ))}
            </select>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full md:w-auto">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Date Range:</span>
        <input 
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleChange}
            className="py-2 px-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors"
        />
        <span className="text-slate-400">-</span>
        <input 
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleChange}
            className="py-2 px-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors"
        />
        
        {(filters.search || filters.status !== 'all' || filters.startDate || filters.endDate) && (
             <Button 
                variant="ghost" 
                size="sm" 
                onClick={onClear}
                className="text-slate-500 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ml-2"
            >
                <X className="w-4 h-4 mr-1" /> Clear
             </Button>
        )}
      </div>
    </div>
  );
}

export default SearchFilterBar;
