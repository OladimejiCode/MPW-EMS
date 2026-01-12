
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EVENT_COLORS } from '@/constants';
import { Clock, MapPin, FileText, MessageSquare, Info } from 'lucide-react';

function EventBlock({ event, onClick, totalSlots }) {
  const [isHovered, setIsHovered] = useState(false);

  // Calculate width and position based on time
  const startHour = parseInt(event.time.split(':')[0]);
  const startMin = parseInt(event.time.split(':')[1]);
  
  const gridStartHour = 7;
  const colIndex = startHour - gridStartHour + (startMin / 60);
  
  // Calculate duration in hours
  let durationHours = 1; // default
  if (event.duration) {
    if (event.duration.includes('min')) {
      durationHours = parseInt(event.duration) / 60;
    } else if (event.duration.includes('hour')) {
      durationHours = parseFloat(event.duration);
    }
  }

  // Positioning style
  const style = {
    left: `${(colIndex / 18) * 100}%`,
    width: `${(durationHours / 18) * 100}%`,
  };

  const statusConfig = EVENT_COLORS[event.status] || EVENT_COLORS.mpw_confirmed;
  const commentCount = event.comments?.length || 0;

  return (
    <>
      <motion.div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          onClick(event);
        }}
        className={`absolute top-[1px] bottom-[1px] m-0 rounded-[1px] px-1 py-0.5 text-[10px] font-semibold shadow-sm cursor-pointer overflow-hidden border ${statusConfig.bg} ${statusConfig.border} ${statusConfig.text} flex flex-col justify-center z-10 hover:z-20`}
        style={style}
      >
        <div className="flex items-center justify-between w-full overflow-hidden gap-1">
            <div className="flex items-center gap-1 min-w-0">
               {/* Small color dot indicator even inside the block for quick visual confirmation if text color is similar */}
               <div className="w-1.5 h-1.5 rounded-full bg-white/30 shrink-0"></div>
               <span className="truncate leading-tight whitespace-nowrap">{event.name}</span>
            </div>
        </div>
      </motion.div>

      {/* Hover Card */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 5 }}
            className="absolute z-50 w-72 p-3 bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-lg shadow-2xl text-white pointer-events-none"
            style={{ 
              left: `calc(${style.left} + ${parseFloat(style.width) > 50 ? '0%' : '50%'})`, 
              top: '100%',
              marginLeft: parseFloat(style.width) > 50 ? '0' : '-9rem'
            }}
          >
            <div className={`text-xs font-bold uppercase mb-2 px-2 py-1 rounded flex items-center gap-2 ${statusConfig.bg} text-white border border-white/10`}>
              <Info className="w-3 h-3" />
              {statusConfig.label}
            </div>

            <h4 className="font-bold text-sm mb-2 text-white">{event.name}</h4>
            
            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{event.time} ({event.duration})</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>
                   {Array.isArray(event.classroom) ? event.classroom.join(', ') : event.classroom}
                </span>
              </div>
              {event.description && (
                <div className="flex items-start gap-2 mt-2 pt-2 border-t border-slate-700">
                  <FileText className="w-3.5 h-3.5 text-slate-400 mt-0.5" />
                  <span className="italic leading-relaxed text-slate-400">{event.description}</span>
                </div>
              )}
              {commentCount > 0 && (
                 <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-700 text-blue-300 font-medium">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{commentCount} Comment{commentCount > 1 ? 's' : ''}</span>
                 </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default EventBlock;
