
import React from 'react';
import { motion } from 'framer-motion';

function MPWLogo() {
  return (
    <motion.div 
      className="flex items-center gap-2"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="relative h-10 flex items-center">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-600 to-slate-800 rounded-lg blur-sm opacity-50"></div>
        <div className="relative bg-gradient-to-br from-slate-700 to-slate-900 px-4 py-2 rounded-lg border border-slate-600/50">
          <span className="text-2xl font-bold tracking-wider text-white">MPW</span>
        </div>
      </div>
      <div className="hidden md:flex flex-col">
        <span className="text-xs text-slate-400 leading-tight">Mander Portman</span>
        <span className="text-xs text-slate-400 leading-tight">Woodward</span>
      </div>
    </motion.div>
  );
}

export default MPWLogo;
