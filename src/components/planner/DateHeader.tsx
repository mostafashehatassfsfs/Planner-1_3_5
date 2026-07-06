import { useEffect, useState } from 'react';
import { getISOWeekNumber, formatDisplayDate } from '../../lib/date';
import { Calendar } from 'lucide-react';

interface DateHeaderProps {
  dateStr: string;
}

export default function DateHeader({ dateStr }: DateHeaderProps) {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const [year, month, day] = dateStr.split('-').map(Number);
  const currentLocalDate = new Date(year, month - 1, day);
  const weekNumber = getISOWeekNumber(currentLocalDate);

  return (
    <div className="flex flex-col md:flex-row md:items-baseline justify-between border-b border-slate-200 pb-5 mb-6 print:pb-2 print:mb-4">
      <div>
        <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
          {formatDisplayDate(dateStr)}
        </h1>
        <div className="mt-1.5 flex items-center gap-2 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
          <span>Week {weekNumber}</span>
          <span className="text-slate-300 select-none print:hidden">•</span>
          <span className="font-mono text-slate-400 print:hidden" aria-label="Current local time">
            {time}
          </span>
        </div>
      </div>
    </div>
  );
}
