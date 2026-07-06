import { motion } from 'motion/react';

interface ProgressBarProps {
  completedCount: number;
  total?: number;
}

export default function ProgressBar({ completedCount, total = 9 }: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (completedCount / total) * 100));

  return (
    <div className="mb-6 print:hidden">
      <div className="flex justify-between items-baseline mb-2">
        <span className="text-xs font-bold tracking-widest uppercase text-slate-400">
          Daily Progress
        </span>
        <span className="text-xs font-medium text-slate-500">
          {completedCount} / {total} Completed
        </span>
      </div>
      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-indigo-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        />
      </div>
    </div>
  );
}
