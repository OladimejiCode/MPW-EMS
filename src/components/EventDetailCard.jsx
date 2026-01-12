
import React from 'react';
import { motion } from 'framer-motion';
import { Edit, Trash2, Clock, MapPin, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { EVENT_COLORS } from '@/constants';

function EventDetailCard({ event, onEdit, onDelete }) {
  const { isAdmin } = useAuth();
  const config = EVENT_COLORS[event.status] || EVENT_COLORS.mpw_confirmed;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-slate-800/90 backdrop-blur-xl border border-slate-700/50 rounded-lg p-4 shadow-xl space-y-3"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white mb-2">{event.name}</h3>
          
          <div className="flex items-center gap-2 mb-2">
             <div className="w-3 h-3 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: config.hex }}></div>
             <span className="text-xs font-medium text-slate-200">{config.label}</span>
          </div>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Button
              onClick={() => onEdit(event)}
              variant="ghost"
              size="sm"
              className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
            >
              <Edit className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => onDelete(event.id)}
              variant="ghost"
              size="sm"
              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-2 text-sm text-slate-300">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          <span>{event.time} ({event.duration})</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-slate-400" />
          <span>{event.classroom}</span>
        </div>
      </div>

      {event.description && (
        <p className="text-sm text-slate-400 pt-2 border-t border-slate-700/50">
          {event.description}
        </p>
      )}
    </motion.div>
  );
}

export default EventDetailCard;
