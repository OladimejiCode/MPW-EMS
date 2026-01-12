export const EVENT_COLORS = {
  mpw_confirmed: {
    bg: 'bg-[#003DA5]',
    border: 'border-[#00286e]',
    text: 'text-white',
    hex: '#003DA5',
    label: 'MPW Confirmed Event'
  },
  mpw_provisional: {
    bg: 'bg-[#4A90E2]',
    border: 'border-[#2d70bd]',
    text: 'text-white',
    hex: '#4A90E2',
    label: 'MPW Provisional / On Hold Event'
  },
  cancelled: {
    bg: 'bg-[#000000]',
    border: 'border-gray-800',
    text: 'text-white',
    hex: '#000000',
    label: 'Out of Order / Cancelled'
  },
  ext_confirmed: {
    bg: 'bg-[#22C55E]',
    border: 'border-[#15803d]',
    text: 'text-white',
    hex: '#22C55E',
    label: 'External Confirmed with requirements'
  },
  ext_pending: {
    bg: 'bg-[#FBBF24]',
    border: 'border-[#b45309]',
    text: 'text-black',
    hex: '#FBBF24',
    label: 'External Confirmed pending requirements'
  },
  ext_provisional: {
    bg: 'bg-[#EF4444]',
    border: 'border-[#b91c1c]',
    text: 'text-white',
    hex: '#EF4444',
    label: 'External Provisional / On Hold'
  },
  classes: {
    bg: 'bg-[#9CA3AF]',
    border: 'border-[#6b7280]',
    text: 'text-white',
    hex: '#9CA3AF',
    label: 'Classes'
  }
};

export const CLASSROOMS = [
  'LG01', 'LG02', 'LG03', 'LG04', 'LG05', 'LG06', 'LG07', 'LG08', 'LG09', 'LG10', 'LG11', 'LG12',
  '001', '002', 'Event Hall',
  '201', '202', '203', '204', '205', '206', '207', '208', '209', '210'
];

export const TIME_SLOTS = Array.from({ length: 18 }, (_, i) => {
  const hour = i + 7; // Start at 7:00
  return `${hour.toString().padStart(2, '0')}:00`;
});