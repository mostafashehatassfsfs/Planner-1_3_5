import React, { useRef } from 'react';

interface TaskRowProps {
  key?: React.Key;
  id?: string;
  text: string;
  completed: boolean;
  onChangeText: (text: string) => void;
  onToggleComplete: () => void;
  placeholder?: string;
  numberPrefix?: string;
  isLarge?: boolean;
  checkboxSizeClass?: string;
  checkboxUncompletedClass?: string;
  checkboxCompletedClass?: string;
  checkIconSizeClass?: string;
}

export default function TaskRow({
  id,
  text,
  completed,
  onChangeText,
  onToggleComplete,
  placeholder = 'Add a task...',
  numberPrefix,
  isLarge = false,
  checkboxSizeClass = 'w-5 h-5 rounded',
  checkboxUncompletedClass = 'border-slate-300 hover:border-slate-400 bg-white',
  checkboxCompletedClass = 'border-slate-900 bg-slate-900 text-white',
  checkIconSizeClass = 'w-3.5 h-3.5',
}: TaskRowProps): React.JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      inputRef.current?.blur();
    }
  };

  return (
    <div
      className={`flex items-center gap-3.5 group/row py-1.5 border-b border-slate-50 last:border-0`}
    >
      {/* Custom Accessible Checkbox */}
      <button
        type="button"
        onClick={onToggleComplete}
        className={`flex-shrink-0 flex items-center justify-center transition-all duration-200 border focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer ${checkboxSizeClass} ${
          completed
            ? checkboxCompletedClass
            : checkboxUncompletedClass
        }`}
        aria-label={completed ? 'Mark task as incomplete' : 'Mark task as complete'}
      >
        {completed && (
          <svg
            className={checkIconSizeClass}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="3.5"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {/* Number Prefix */}
      {numberPrefix && (
        <span className="text-xs font-mono font-medium text-slate-400 select-none flex-shrink-0 w-4">
          {numberPrefix}
        </span>
      )}

      {/* Text Input */}
      <input
        id={id}
        ref={inputRef}
        type="text"
        value={text}
        onChange={(e) => onChangeText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={`w-full bg-transparent border-0 p-0 focus:ring-0 focus:outline-none transition-all duration-200 placeholder:text-slate-300 ${
          isLarge ? 'text-base md:text-2xl font-medium' : 'text-sm md:text-base text-slate-700'
        } ${
          completed
            ? 'line-through text-slate-400 opacity-60'
            : 'text-slate-800'
        }`}
      />
    </div>
  );
}
