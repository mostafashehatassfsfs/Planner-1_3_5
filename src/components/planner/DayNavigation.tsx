import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { addDaysToDateString } from '../../lib/date';

interface DayNavigationProps {
  currentDate: string;
  onDateChange: (date: string) => void;
  todayDate: string;
}

export default function DayNavigation({
  currentDate,
  onDateChange,
  todayDate,
}: DayNavigationProps) {
  const handlePrevDay = () => {
    onDateChange(addDaysToDateString(currentDate, -1));
  };

  const handleNextDay = () => {
    onDateChange(addDaysToDateString(currentDate, 1));
  };

  const handleGoToToday = () => {
    onDateChange(todayDate);
  };

  const isToday = currentDate === todayDate;

  return (
    <div className="flex items-center justify-between gap-2 border border-slate-200 bg-white p-1.5 rounded-xl print:hidden">
      {/* Left / Prev Button */}
      <button
        onClick={handlePrevDay}
        className="h-9 px-3 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 select-none"
        aria-label="Go to yesterday"
      >
        <ChevronLeft className="h-4 w-4 mr-1" />
        <span className="text-sm font-medium hidden sm:inline">Yesterday</span>
      </button>

      {/* Today Reset Button */}
      <button
        onClick={handleGoToToday}
        disabled={isToday}
        className={`h-9 px-4 flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-150 border focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 select-none ${
          isToday
            ? 'bg-slate-50 border-slate-150 text-slate-400 cursor-default'
            : 'bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-100/50 cursor-pointer'
        }`}
        aria-label="Go to today"
      >
        <CalendarDays className="h-3.5 w-3.5" />
        <span>Today</span>
      </button>

      {/* Right / Next Button */}
      <button
        onClick={handleNextDay}
        className="h-9 px-3 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 select-none"
        aria-label="Go to tomorrow"
      >
        <span className="text-sm font-medium hidden sm:inline mr-1">Tomorrow</span>
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
