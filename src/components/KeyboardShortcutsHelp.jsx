
import React from 'react';
import { motion } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';
import { Button } from '@/components/ui/button';

function KeyboardShortcutsHelp({ onClose }) {
  const shortcuts = [
    { key: 'N', desc: 'Create a new event' },
    { key: 'S', desc: 'Focus search bar' },
    { key: 'Esc', desc: 'Close modals' },
    { key: '← / →', desc: 'Navigate between dates' },
    { key: '?', desc: 'Show this help modal' },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200 dark:border-slate-800"
      >
        <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-blue-500" />
            Keyboard Shortcuts
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="p-4 space-y-2">
           {shortcuts.map((s, i) => (
             <div key={i} className="flex justify-between items-center p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800">
               <span className="text-sm text-slate-600 dark:text-slate-300">{s.desc}</span>
               <span className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded text-xs font-mono font-bold text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600">
                 {s.key}
               </span>
             </div>
           ))}
        </div>
        <div className="p-4 bg-slate-50 dark:bg-slate-950 text-xs text-center text-slate-500">
            Press '?' anytime to see this list.
        </div>
      </motion.div>
    </div>
  );
}

export default KeyboardShortcutsHelp;
