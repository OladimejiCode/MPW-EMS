
import React from 'react';
import { EVENT_COLORS } from '@/constants';

function ReferencesSection() {
  return (
    <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-2 z-30 shadow-sm transition-colors duration-300">
      <div className="flex flex-col gap-1.5">
        <span className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px] w-full text-center sm:text-left">
            Event Reference Guide
        </span>
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2">
            {Object.entries(EVENT_COLORS).map(([key, config]) => (
            <div key={key} className="flex items-center gap-1.5 group">
                <div 
                    className="w-3 h-3 rounded-sm shadow-sm border border-black/10 dark:border-white/20 shrink-0" 
                    style={{ backgroundColor: config.hex }}
                ></div>
                <div className="flex items-baseline gap-1.5 leading-none">
                    <span className="text-slate-700 dark:text-slate-300 font-medium text-[11px] group-hover:text-slate-900 dark:group-hover:text-white transition-colors whitespace-nowrap">
                        {config.label}
                    </span>
                </div>
            </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default ReferencesSection;
