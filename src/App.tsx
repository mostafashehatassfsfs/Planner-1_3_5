import { useState, useEffect } from 'react';
import { formatDateToYYYYMMDD } from './lib/date';
import usePlan from './hooks/usePlan';

// Custom components
import DateHeader from './components/planner/DateHeader';
import ProgressBar from './components/planner/ProgressBar';
import MainTaskCard from './components/planner/MainTaskCard';
import TaskGroup from './components/planner/TaskGroup';
import NotesArea from './components/planner/NotesArea';
import DayNavigation from './components/planner/DayNavigation';
import PrintButton from './components/planner/PrintButton';
import CelebrationBanner from './components/planner/CelebrationBanner';

// Icons
import { CheckCircle2, Download, CloudLightning, Wifi, ShieldCheck } from 'lucide-react';

export default function App() {
  // Today's date initialized dynamically based on browser's local timezone
  const [todayDate, setTodayDate] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  
  // PWA installation states
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  // Set today's date on mount and register PWA install prompt handler
  useEffect(() => {
    const today = formatDateToYYYYMMDD(new Date());
    setTodayDate(today);
    setCurrentDate(today);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`PWA install prompt outcome: ${outcome}`);
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  // Fetch plan and handle local mutated states
  const {
    plan,
    loading,
    saveStatus,
    updateMainTaskText,
    toggleMainTaskComplete,
    updateImportantTaskText,
    toggleImportantTaskComplete,
    updateSmallTaskText,
    toggleSmallTaskComplete,
    updateNotes,
  } = usePlan('local-user', currentDate);

  // Autofocus empty input rule
  useEffect(() => {
    if (!plan || currentDate !== todayDate) return;

    const focusTimer = setTimeout(() => {
      // Check Main Task
      if (plan.mainTask.text.trim() === '') {
        document.getElementById('main-task-input')?.focus();
        return;
      }
      // Check Important Tasks
      for (let i = 0; i < plan.importantTasks.length; i++) {
        if (plan.importantTasks[i].text.trim() === '') {
          document.getElementById(`important-task-${i}`)?.focus();
          return;
        }
      }
      // Check Small Tasks
      for (let i = 0; i < plan.smallTasks.length; i++) {
        if (plan.smallTasks[i].text.trim() === '') {
          document.getElementById(`small-task-${i}`)?.focus();
          return;
        }
      }
    }, 150);

    return () => clearTimeout(focusTimer);
  }, [plan?.date, currentDate, todayDate]);

  // Calculate task statistics
  let completedCount = 0;
  if (plan) {
    if (plan.mainTask.completed) completedCount++;
    plan.importantTasks.forEach((t) => {
      if (t.completed) completedCount++;
    });
    plan.smallTasks.forEach((t) => {
      if (t.completed) completedCount++;
    });
  }

  const isCelebrationVisible = completedCount === 9;

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#1A1A1A] font-sans antialiased pb-12 print:bg-white print:pb-0">
      {/* Top Application Bar */}
      <nav className="h-16 px-4 md:px-8 border-b border-slate-200 sticky top-0 z-40 print:hidden bg-white shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 bg-slate-900 rounded-lg flex items-center justify-center text-white font-serif text-sm font-bold shadow-sm">
            1
          </span>
          <span className="font-semibold text-sm tracking-tight text-slate-900">
            1-3-5 Planner
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Offline/PWA Indicator */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">
            <Wifi className="h-3 w-3" />
            <span>Offline Ready</span>
          </div>

          {/* PWA Install Button */}
          {isInstallable && (
            <button
              onClick={handleInstallClick}
              className="h-8 px-3 flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all duration-150 text-xs font-semibold select-none shadow-sm shadow-indigo-500/10 cursor-pointer"
              aria-label="Install App"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Install App</span>
            </button>
          )}
        </div>
      </nav>

      {/* Main Container */}
      <main className="w-full max-w-5xl mx-auto px-4 md:px-8 mt-6 print:mt-0">
        <DateHeader dateStr={currentDate} />

        {/* Day navigation and Printing tools */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 print:hidden">
          <div className="flex-1">
            <DayNavigation
              currentDate={currentDate}
              onDateChange={setCurrentDate}
              todayDate={todayDate}
            />
          </div>
          <div className="flex-shrink-0 self-start sm:self-auto mb-6 sm:mb-0">
            <PrintButton plan={plan} dateStr={currentDate} />
          </div>
        </div>

        {/* Loading details */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 shadow-sm ring-1 ring-slate-900/5 flex flex-col items-center justify-center">
            <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs font-mono font-medium text-slate-400">Loading plan...</p>
          </div>
        ) : plan ? (
          <div className="grid grid-cols-12 gap-6 items-start">
            <div className="col-span-12">
              <ProgressBar completedCount={completedCount} />
            </div>

            <div className="col-span-12">
              <CelebrationBanner isVisible={isCelebrationVisible} />
            </div>

            {/* 1 Big Task Card */}
            <div className="col-span-12">
              <MainTaskCard
                text={plan.mainTask.text}
                completed={plan.mainTask.completed}
                onChangeText={updateMainTaskText}
                onToggleComplete={toggleMainTaskComplete}
              />
            </div>

            {/* 3 Important Tasks Group */}
            <div className="col-span-12 md:col-span-5 h-full">
              <TaskGroup
                idPrefix="important-task"
                title="Important Milestones"
                badgeText="3 Important"
                badgeClass="text-amber-600 bg-amber-50 border-amber-100"
                tasks={plan.importantTasks}
                onTaskChange={updateImportantTaskText}
                onTaskToggleComplete={toggleImportantTaskComplete}
                placeholderText="Milestone"
              />
            </div>

            {/* 5 Small Tasks Group */}
            <div className="col-span-12 md:col-span-7">
              <TaskGroup
                idPrefix="small-task"
                title="Minor Tasks & Admin"
                badgeText="5 Small"
                badgeClass="text-emerald-600 bg-emerald-50/80 border-emerald-100"
                tasks={plan.smallTasks}
                onTaskChange={updateSmallTaskText}
                onTaskToggleComplete={toggleSmallTaskComplete}
                placeholderText="Task"
              />
            </div>

            {/* Scratchpad Section */}
            <div className="col-span-12">
              <NotesArea value={plan.notes} onChange={updateNotes} />
            </div>

            {/* Footer and Auto-save indicator */}
            <footer className="col-span-12 mt-8 flex justify-between items-center text-slate-400 print:hidden border-t border-slate-200 pt-5">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-400">1-3-5 Planner Blueprint</span>
              </div>
              <div className="flex items-center">
                {saveStatus === 'saving' && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-500 font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    <span>Saving...</span>
                  </div>
                )}
                {saveStatus === 'saved' && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-500 font-semibold">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    <span>Saved locally</span>
                  </div>
                )}
                {saveStatus === 'error' && (
                  <div className="flex items-center gap-1.5 text-xs text-rose-500 font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    <span>Save error - Retrying</span>
                  </div>
                )}
              </div>
            </footer>
          </div>
        ) : null}
      </main>
    </div>
  );
}
