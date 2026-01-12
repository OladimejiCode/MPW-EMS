
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, AlertTriangle, Calendar, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';

function DeleteEventsModal({ onClose }) {
  const [deleteType, setDeleteType] = useState('day'); // all, year, month, week, day
  const [password, setPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Selection States
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedWeekStart, setSelectedWeekStart] = useState(new Date().toISOString().split('T')[0]);

  const { 
    deleteAllEvents, 
    deleteEventsByYear, 
    deleteEventsByMonth, 
    deleteEventsByWeek, 
    deleteEventsByDay 
  } = useAuth();
  
  const { toast } = useToast();

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 2 + i);
  const months = [
    { value: 1, label: 'January' }, { value: 2, label: 'February' }, { value: 3, label: 'March' },
    { value: 4, label: 'April' }, { value: 5, label: 'May' }, { value: 6, label: 'June' },
    { value: 7, label: 'July' }, { value: 8, label: 'August' }, { value: 9, label: 'September' },
    { value: 10, label: 'October' }, { value: 11, label: 'November' }, { value: 12, label: 'December' }
  ];

  const handleDelete = async () => {
    if (!password) {
      toast({ title: "Validation Error", description: "Password is required to confirm deletion.", variant: "destructive" });
      return;
    }

    if (!window.confirm("CRITICAL WARNING: This action cannot be undone. Are you absolutely sure?")) {
      return;
    }

    setIsProcessing(true);
    
    // Simulate slight delay for UX
    await new Promise(r => setTimeout(r, 600));

    let result;
    
    try {
      switch (deleteType) {
        case 'all':
          result = deleteAllEvents(password);
          break;
        case 'year':
          result = deleteEventsByYear(selectedYear, password);
          break;
        case 'month':
          result = deleteEventsByMonth(selectedYear, selectedMonth, password);
          break;
        case 'week':
            const startDate = new Date(selectedWeekStart);
            const endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + 6);
            result = deleteEventsByWeek(startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0], password);
          break;
        case 'day':
          result = deleteEventsByDay(selectedDate, password);
          break;
        default:
          result = { success: false, error: 'Invalid selection' };
      }

      if (result.success) {
        toast({ 
            title: "Deletion Successful", 
            description: result.count > 0 
                ? `Successfully removed ${result.count} event(s).` 
                : "Operation complete. No matching events found to delete." 
        });
        onClose();
      } else {
        toast({ title: "Deletion Failed", description: result.error, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error", description: "An unexpected error occurred.", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 w-full max-w-md rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-red-50 dark:bg-red-900/20">
          <h2 className="text-lg font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
            <Trash2 className="w-5 h-5" />
            Delete Events
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-slate-500 hover:text-slate-900">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Deletion Scope Selector */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Deletion Scope</label>
            <div className="grid grid-cols-2 gap-2">
                {['day', 'week', 'month', 'year', 'all'].map(type => (
                    <button
                        key={type}
                        onClick={() => setDeleteType(type)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                            deleteType === type 
                            ? 'bg-red-600 text-white border-red-600 shadow-md' 
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-red-300'
                        }`}
                    >
                        {type === 'all' ? 'Entire Database' : `Specific ${type.charAt(0).toUpperCase() + type.slice(1)}`}
                    </button>
                ))}
            </div>
          </div>

          {/* Conditional Inputs based on scope */}
          <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
             {deleteType === 'all' && (
                 <div className="text-red-500 text-sm flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                    <p>Warning: This will wipe ALL events from the system. This cannot be undone.</p>
                 </div>
             )}

             {(deleteType === 'year' || deleteType === 'month') && (
                 <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-500">Select Year</label>
                    <select 
                        value={selectedYear} 
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    >
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                 </div>
             )}

             {deleteType === 'month' && (
                 <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-500">Select Month</label>
                    <select 
                        value={selectedMonth} 
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    >
                        {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>
                 </div>
             )}

             {deleteType === 'week' && (
                 <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-500">Select Week (Pick Start Date)</label>
                    <input 
                        type="date" 
                        value={selectedWeekStart} 
                        onChange={(e) => setSelectedWeekStart(e.target.value)}
                        className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    />
                    <p className="text-xs text-slate-400">
                        Deletes 7 days starting from {selectedWeekStart}
                    </p>
                 </div>
             )}

            {deleteType === 'day' && (
                 <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-500">Select Date</label>
                    <input 
                        type="date" 
                        value={selectedDate} 
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    />
                 </div>
             )}
          </div>

          {/* Password Confirmation */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Confirm Admin Password</label>
            <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                placeholder="Enter your password"
            />
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button 
            variant="destructive" 
            onClick={handleDelete}
            disabled={!password || isProcessing}
            className="bg-red-600 hover:bg-red-700 text-white min-w-[100px]"
          >
            {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
                'Delete Events'
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export default DeleteEventsModal;
