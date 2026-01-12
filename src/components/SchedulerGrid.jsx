
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import EventBlock from '@/components/EventBlock';
import { CLASSROOMS, TIME_SLOTS } from '@/constants';

function SchedulerGrid({ currentDate, events, onEventClick, onSlotRangeSelect }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const [dragStart, setDragStart] = useState(null); 
  const [dragEnd, setDragEnd] = useState(null); 
  const [isDragging, setIsDragging] = useState(false);
  
  const getEventsForRoom = (room) => {
    if (!currentDate) return [];
    const dateStr = currentDate.toISOString().split('T')[0];
    return events.filter(e => {
      const isDateMatch = e.date === dateStr;
      const isRoomMatch = Array.isArray(e.classroom) 
        ? e.classroom.includes(room) 
        : e.classroom === room;
      return isDateMatch && isRoomMatch;
    });
  };

  const handleMouseDown = (room, timeIndex) => {
    if (!isAdmin || !isAuthenticated) return;
    setIsDragging(true);
    setDragStart({ room, timeIndex });
    setDragEnd({ room, timeIndex });
  };

  const handleMouseEnter = (room, timeIndex) => {
    if (!isDragging || !dragStart) return;
    if (room !== dragStart.room) return; 
    setDragEnd({ room, timeIndex });
  };

  const handleMouseUp = () => {
    if (!isDragging || !dragStart || !dragEnd) {
      setIsDragging(false);
      setDragStart(null);
      setDragEnd(null);
      return;
    }

    const startIdx = Math.min(dragStart.timeIndex, dragEnd.timeIndex);
    const endIdx = Math.max(dragStart.timeIndex, dragEnd.timeIndex);
    const startTimeStr = TIME_SLOTS[startIdx];
    const slotCount = endIdx - startIdx + 1;
    const durationHours = slotCount; 
    
    const selectionData = {
      room: dragStart.room,
      startTime: startTimeStr,
      duration: `${durationHours} hour${durationHours > 1 ? 's' : ''}`
    };

    onSlotRangeSelect(selectionData);

    setIsDragging(false);
    setDragStart(null);
    setDragEnd(null);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <div 
        className="flex-1 overflow-auto bg-white text-slate-900 select-none relative scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent"
        onMouseUp={handleMouseUp} 
        onMouseLeave={() => {
          if(isDragging) {
              setIsDragging(false);
              setDragStart(null);
              setDragEnd(null);
          }
        }}
      >
        <div className="min-w-[800px] relative pb-8">
          
          {/* Header Row - Condensed */}
          <div className="flex border-b border-slate-300 sticky top-0 z-20 bg-white shadow-sm h-6">
            <div className="w-14 shrink-0 border-r border-slate-300 bg-slate-100 flex items-center justify-center font-bold text-[9px] text-slate-600">
              Room
            </div>
            <div className="flex-1 flex relative">
              {TIME_SLOTS.map((time) => (
                <div 
                  key={time} 
                  className="flex-1 border-r border-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-500 bg-slate-50"
                >
                  {time}
                </div>
              ))}
            </div>
          </div>

          {/* Room Rows - Very Compact Layout (h-7 = 28px height) */}
          <div className="bg-white">
            {CLASSROOMS.map((room) => {
              const roomEvents = getEventsForRoom(room);

              return (
                <div 
                  key={room} 
                  className="flex border-b border-slate-200 h-7 hover:bg-slate-50 transition-colors"
                >
                  {/* Room Label */}
                  <div className="w-14 shrink-0 border-r border-slate-300 flex items-center justify-center font-bold text-[9px] bg-slate-100 sticky left-0 z-10 text-slate-700 leading-tight px-0.5 text-center whitespace-normal break-words">
                    {room}
                  </div>

                  {/* Time Slots Area */}
                  <div className="flex-1 flex relative">
                    {TIME_SLOTS.map((time, colIndex) => {
                      const isSelected = isDragging && dragStart && dragStart.room === room && 
                        colIndex >= Math.min(dragStart.timeIndex, dragEnd?.timeIndex) &&
                        colIndex <= Math.max(dragStart.timeIndex, dragEnd?.timeIndex);

                      return (
                        <div
                          key={`${room}-${time}`}
                          className={`flex-1 border-r border-slate-100 relative group cursor-pointer ${isSelected ? 'bg-blue-100' : ''}`}
                          onMouseDown={() => handleMouseDown(room, colIndex)}
                          onMouseEnter={() => handleMouseEnter(room, colIndex)}
                        >
                          {!isDragging && isAdmin && (
                            <div className="absolute inset-0 bg-blue-50 opacity-0 group-hover:opacity-50 transition-opacity pointer-events-none" />
                          )}
                        </div>
                      );
                    })}

                    {/* Events Overlay */}
                    {roomEvents.map(event => (
                      <EventBlock 
                        key={event.id} 
                        event={event} 
                        onClick={onEventClick}
                        totalSlots={18}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SchedulerGrid;
