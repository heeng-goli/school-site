import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';

export const Toast: React.FC = () => {
  const { toastMessage } = useSchool();
  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-full bg-[#5B0E42] text-[#F8F5FC] shadow-2xl border border-white/15 flex items-center gap-2.5 text-sm font-medium animate-bounce-once">
      <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" />
      <span>{toastMessage}</span>
    </div>
  );
};
