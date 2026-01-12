
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Calendar, Clock, MapPin, FileText, Trash2, CheckSquare, Square, MessageSquare, Send, AlertTriangle, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { CLASSROOMS, EVENT_COLORS } from '@/constants';

function EventModal({ event, initialData, events = [], onClose, onSave, onDelete }) {
  const { isAdmin, currentUser, addNotification } = useAuth();
  
  // Basic Form Data
  const [formData, setFormData] = useState({
    name: '', date: '', time: '', endTime: '', duration: '1 hour',
    classroom: [], status: 'mpw_confirmed', description: '', comments: []
  });

  // UI States
  const [mode, setMode] = useState('duration'); 
  const [isMultiRoomOpen, setIsMultiRoomOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('details'); 
  const [newComment, setNewComment] = useState('');
  const [conflicts, setConflicts] = useState([]);
  const [showConflictWarning, setShowConflictWarning] = useState(false);

  // Recurrence States
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState('weekly'); 
  const [recurrenceEndDate, setRecurrenceEndDate] = useState('');
  const [selectedDays, setSelectedDays] = useState([]);

  useEffect(() => {
    if (event) {
      setFormData({
        ...event,
        classroom: Array.isArray(event.classroom) ? event.classroom : [event.classroom],
        comments: event.comments || []
      });
      if(event.endTime) setMode('endtime');
    } else if (initialData) {
      setFormData(prev => ({
        ...prev, ...initialData,
        classroom: initialData.classroom ? (Array.isArray(initialData.classroom) ? initialData.classroom : [initialData.classroom]) : [CLASSROOMS[0]],
        comments: []
      }));
    }
  }, [event, initialData]);

  // Conflict Detection
  const checkConflicts = (eventToCheck) => {
    // Simple overlap logic: (StartA < EndB) && (EndA > StartB)
    const getMinutes = (timeStr) => {
        const [h, m] = timeStr.split(':').map(Number);
        return h * 60 + m;
    };
    
    const start = getMinutes(eventToCheck.time);
    let duration = 60;
    if (eventToCheck.duration.includes('hour')) duration = parseFloat(eventToCheck.duration) * 60;
    else if (eventToCheck.duration.includes('min')) duration = parseInt(eventToCheck.duration);
    
    const end = start + duration;
    
    const conflictingEvents = events.filter(e => {
        if (e.id === eventToCheck.id) return false; // Don't check against self
        if (e.date !== eventToCheck.date) return false;
        
        // Check room overlap
        const eRooms = Array.isArray(e.classroom) ? e.classroom : [e.classroom];
        const checkRooms = Array.isArray(eventToCheck.classroom) ? eventToCheck.classroom : [eventToCheck.classroom];
        const hasRoomOverlap = eRooms.some(r => checkRooms.includes(r));
        if (!hasRoomOverlap) return false;

        // Check time overlap
        const eStart = getMinutes(e.time);
        let eDuration = 60;
        if (e.duration.includes('hour')) eDuration = parseFloat(e.duration) * 60;
        else if (e.duration.includes('min')) eDuration = parseInt(e.duration);
        const eEnd = eStart + eDuration;

        return (start < eEnd && end > eStart);
    });

    return conflictingEvents;
  };

  const generateRecurringEvents = (baseEvent) => {
    const events = [];
    const start = new Date(baseEvent.date);
    const end = new Date(recurrenceEndDate);
    let current = new Date(start);
    while (current <= end) {
      let shouldAdd = false;
      const dayOfWeek = current.getDay(); 
      if (recurrenceType === 'weekly' && selectedDays.includes(dayOfWeek)) shouldAdd = true;
      else if (recurrenceType === 'monthly' && current.getDate() === start.getDate()) shouldAdd = true;
      else if (recurrenceType === 'yearly' && current.getDate() === start.getDate() && current.getMonth() === start.getMonth()) shouldAdd = true;

      if (shouldAdd) {
        events.push({
          ...baseEvent, id: `${Date.now()}-${events.length}`, date: current.toISOString().split('T')[0]
        });
      }
      current.setDate(current.getDate() + 1);
    }
    return events;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const baseEvent = {
      ...formData,
      id: event?.id || Date.now().toString(),
      lastModified: new Date().toISOString()
    };
    
    // Check conflicts for single event save
    if (!isRecurring) {
        const foundConflicts = checkConflicts(baseEvent);
        if (foundConflicts.length > 0 && !showConflictWarning) {
            setConflicts(foundConflicts);
            setShowConflictWarning(true);
            return; // Stop save to show warning
        }
    }

    if (isRecurring && !event && recurrenceEndDate) {
        const recurringEvents = generateRecurringEvents(baseEvent);
        onSave(recurringEvents);
    } else {
        onSave(baseEvent);
    }
  };

  const handleAddComment = (e) => {
      e.preventDefault();
      if (!newComment.trim() || !currentUser) return;
      const comment = {
          id: Date.now().toString(),
          author: `${currentUser.firstName} ${currentUser.lastName}`.trim() || currentUser.email,
          text: newComment,
          timestamp: new Date().toISOString()
      };
      const updatedComments = [...formData.comments, comment];
      setFormData({ ...formData, comments: updatedComments });
      setNewComment('');
      if (event) {
         addNotification(`${currentUser.firstName} commented on "${formData.name}"`, 'comment');
         onSave({ ...formData, comments: updatedComments, id: event.id, lastModified: new Date().toISOString() });
      }
  };

  const toggleRoom = (room) => {
    setFormData(prev => {
      const current = prev.classroom;
      if (current.includes(room)) {
        if (current.length === 1) return prev; 
        return { ...prev, classroom: current.filter(r => r !== room) };
      } else {
        return { ...prev, classroom: [...current, room] };
      }
    });
  };
  
  const toggleDay = (dayIndex) => setSelectedDays(prev => prev.includes(dayIndex) ? prev.filter(d => d !== dayIndex) : [...prev, dayIndex]);
  const selectMonFri = () => setSelectedDays([1, 2, 3, 4, 5]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-md"></motion.div>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -20 }} className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <div className="flex gap-4">
            <button onClick={() => setActiveTab('details')} className={`text-sm font-bold pb-1 border-b-2 transition-colors ${activeTab === 'details' ? 'text-blue-600 dark:text-white border-blue-500' : 'text-slate-500 dark:text-slate-400 border-transparent'}`}>{event ? 'Edit Event' : 'New Event'}</button>
            {(event || formData.comments.length > 0) && (
                <button onClick={() => setActiveTab('comments')} className={`text-sm font-bold pb-1 border-b-2 transition-colors flex items-center gap-1 ${activeTab === 'comments' ? 'text-blue-600 dark:text-white border-blue-500' : 'text-slate-500 dark:text-slate-400 border-transparent'}`}>
                    Comments {formData.comments.length > 0 && <span className="bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{formData.comments.length}</span>}
                </button>
            )}
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4 text-slate-500 dark:text-slate-400" /></Button>
        </div>

        {activeTab === 'details' ? (
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
          {showConflictWarning && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 rounded-lg animate-in slide-in-from-top-2">
                  <h4 className="flex items-center gap-2 text-red-700 dark:text-red-400 font-bold text-sm mb-2">
                      <AlertTriangle className="w-4 h-4" /> Conflict Detected
                  </h4>
                  <ul className="text-xs text-red-600 dark:text-red-300 space-y-1 mb-3">
                      {conflicts.map(c => (
                          <li key={c.id}>• Overlaps with "{c.name}" in {Array.isArray(c.classroom) ? c.classroom.join(', ') : c.classroom} at {c.time}</li>
                      ))}
                  </ul>
                  <div className="flex gap-2">
                      <Button type="button" size="sm" variant="outline" onClick={() => setShowConflictWarning(false)} className="text-xs h-7">Cancel</Button>
                      <Button type="submit" size="sm" variant="destructive" className="text-xs h-7" onClick={() => setShowConflictWarning(false)}>Save Anyway</Button>
                  </div>
              </div>
          )}

          <div>
            <label className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 mb-1 block">Title</label>
            <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors" required disabled={!isAdmin && event} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
                 <label className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1"><Calendar className="w-3 h-3" /> Date</label>
                 {!event && isAdmin && (
                     <label className="flex items-center gap-2 text-xs text-blue-500 cursor-pointer"><input type="checkbox" checked={isRecurring} onChange={(e) => setIsRecurring(e.target.checked)} className="rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"/> Recurring Event?</label>
                 )}
            </div>
            <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" required disabled={!isAdmin && event}/>

            {isRecurring && !event && (
                <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex gap-2">
                        <select value={recurrenceType} onChange={(e) => setRecurrenceType(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded p-1.5 text-xs text-slate-900 dark:text-white"><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select>
                        <input type="date" value={recurrenceEndDate} onChange={(e) => setRecurrenceEndDate(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded p-1.5 text-xs text-slate-900 dark:text-white flex-1" required={isRecurring}/>
                    </div>
                    {recurrenceType === 'weekly' && (
                        <div className="space-y-2">
                            <div className="flex justify-between items-center"><span className="text-xs text-slate-500">Repeat on:</span><button type="button" onClick={selectMonFri} className="text-[10px] text-blue-500 hover:underline">Select Mon-Fri</button></div>
                            <div className="flex justify-between gap-1">{['S','M','T','W','T','F','S'].map((d, i) => (<button key={i} type="button" onClick={() => toggleDay(i)} className={`w-8 h-8 rounded text-xs font-bold flex items-center justify-center transition-colors ${selectedDays.includes(i) ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>{d}</button>))}</div>
                        </div>
                    )}
                </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div><label className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 mb-1 block flex items-center gap-1"><Clock className="w-3 h-3" /> Start Time</label><input type="time" value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})} className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" required disabled={!isAdmin && event}/></div>
             <div><div className="flex items-center gap-2 mb-1"><label className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400">Duration</label></div>
                 <select value={formData.duration} onChange={(e) => setFormData({...formData, duration: e.target.value})} className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={!isAdmin && event}>{[0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(hrs => (<option key={hrs} value={hrs === 1 ? '1 hour' : `${hrs} hours`}>{hrs} hour{hrs !== 1 ? 's' : ''}</option>))}</select>
             </div>
          </div>

          <div>
            <label className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 mb-1 block flex items-center gap-1"><MapPin className="w-3 h-3" /> Room(s)</label>
            <div className="relative">
              <div className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded p-2 text-sm text-slate-900 dark:text-white cursor-pointer min-h-[38px] flex flex-wrap gap-1" onClick={() => isAdmin && setIsMultiRoomOpen(!isMultiRoomOpen)}>
                {formData.classroom.length > 0 ? (formData.classroom.map(r => (<span key={r} className="bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 px-1.5 py-0.5 rounded text-xs border border-blue-200 dark:border-blue-800">{r}</span>))) : 'Select Rooms'}
              </div>
              {isMultiRoomOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto z-50 p-2 grid grid-cols-2 gap-1">
                  {CLASSROOMS.map(room => (<div key={room} className={`flex items-center gap-2 p-1.5 rounded cursor-pointer text-xs ${formData.classroom.includes(room) ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300' : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'}`} onClick={() => toggleRoom(room)}>{formData.classroom.includes(room) ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}{room}</div>))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 mb-1 block flex items-center gap-1">
                <Tag className="w-3 h-3" /> Event Reference
            </label>
            <div className="relative">
                 <select 
                    value={formData.status} 
                    onChange={(e) => setFormData({...formData, status: e.target.value})} 
                    className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none" 
                    disabled={!isAdmin && event}
                 >
                    {Object.entries(EVENT_COLORS).map(([key, config]) => (
                        <option key={key} value={key} className="flex items-center">
                           {config.label}
                        </option>
                    ))}
                 </select>
                 
                 {/* Visual Color Indicator on the select box */}
                 <div className="absolute right-8 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full pointer-events-none border border-black/10 shadow-sm" style={{ backgroundColor: EVENT_COLORS[formData.status]?.hex }}></div>
            </div>
          </div>

          <div><label className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 mb-1 block flex items-center gap-1"><FileText className="w-3 h-3" /> Description</label><textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows={3} className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Optional notes..." disabled={!isAdmin && event}/></div>

          {isAdmin ? (
            <div className="flex gap-3 pt-2">
              <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">{event ? 'Save Changes' : (isRecurring ? 'Create Recurring Events' : 'Create Event')}</Button>
              {event && (<Button type="button" variant="destructive" onClick={() => onDelete(event.id)} className="px-3"><Trash2 className="w-4 h-4" /></Button>)}
            </div>
          ) : (<div className="pt-2 text-center text-sm text-yellow-600 bg-yellow-50 p-2 rounded border border-yellow-200">View Only Mode</div>)}
        </form>
        ) : (
            <div className="flex flex-col h-full overflow-hidden">
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {formData.comments.length === 0 ? (<div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2"><MessageSquare className="w-8 h-8 opacity-20" /><span className="text-sm">No comments yet.</span></div>) : (formData.comments.map((comment) => (<div key={comment.id} className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-200 dark:border-slate-700"><div className="flex justify-between items-start mb-1.5"><span className="font-bold text-sm text-blue-600 dark:text-blue-400">{comment.author}</span><span className="text-[10px] text-slate-400">{new Date(comment.timestamp).toLocaleString()}</span></div><p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">{comment.text}</p></div>)))}
                </div>
                {isAdmin && (<div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800"><form onSubmit={handleAddComment} className="flex gap-2"><input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)} className="flex-1 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded p-2.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Write a comment..."/><Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4"><Send className="w-4 h-4 mr-2" />Post</Button></form></div>)}
            </div>
        )}
      </motion.div>
    </div>
  );
}

export default EventModal;
