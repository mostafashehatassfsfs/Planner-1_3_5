import { useEffect, useRef } from 'react';

interface NotesAreaProps {
  value: string;
  onChange: (val: string) => void;
}

export default function NotesArea({ value, onChange }: NotesAreaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize the textarea height based on content
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.max(120, textarea.scrollHeight)}px`;
    }
  }, [value]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm min-h-[160px] flex flex-col transition-all duration-300 hover:shadow-md hover:border-slate-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-widest rounded">
            Notes & Scratchpad
          </span>
          <span className="text-[10px] text-slate-400 font-medium italic print:hidden">
            Auto-saves instantly
          </span>
        </div>
      </div>
      <textarea
        id="notes"
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Anything else on your mind today? Write notes, brain dumps, or scratchpad items here..."
        className="w-full flex-1 bg-transparent border-0 p-0 text-sm md:text-base text-slate-700 placeholder:text-slate-300 focus:ring-0 focus:outline-none resize-none leading-relaxed transition-all duration-200"
      />
    </div>
  );
}
