import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface CelebrationBannerProps {
  isVisible: boolean;
}

export default function CelebrationBanner({ isVisible }: CelebrationBannerProps) {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="mb-6 border border-emerald-100 bg-emerald-50/60 p-4 rounded-xl flex items-center justify-center gap-3 print:hidden shadow-sm"
    >
      <Sparkles className="h-5 w-5 text-emerald-600 flex-shrink-0 animate-pulse" />
      <span className="text-sm font-medium text-emerald-800 tracking-tight text-center">
        9 of 9 slots complete. You cleared today&apos;s 1-3-5 blueprint!
      </span>
    </motion.div>
  );
}
