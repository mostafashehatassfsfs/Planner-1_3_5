import React from 'react';
import TaskRow from './TaskRow';
import { Task } from '../../types';

interface TaskGroupProps {
  idPrefix: string;
  title: string;
  badgeText: string;
  badgeClass: string;
  tasks: Task[];
  onTaskChange: (index: number, text: string) => void;
  onTaskToggleComplete: (index: number) => void;
  placeholderText: string;
}

export default function TaskGroup({
  idPrefix,
  title,
  badgeText,
  badgeClass,
  tasks,
  onTaskChange,
  onTaskToggleComplete,
  placeholderText,
}: TaskGroupProps) {
  const isImportant = idPrefix === 'important-task';

  const checkboxSizeClass = isImportant ? 'w-5 h-5 rounded' : 'w-4 h-4 rounded';
  const checkboxUncompletedClass = isImportant
    ? 'border-slate-300 hover:border-amber-400 bg-white text-amber-500'
    : 'border-slate-300 hover:border-emerald-400 bg-white text-emerald-500';
  const checkboxCompletedClass = isImportant
    ? 'border-amber-500 bg-amber-50 text-amber-600'
    : 'border-emerald-500 bg-emerald-50 text-emerald-600';
  const checkIconSizeClass = isImportant ? 'w-3 h-3' : 'w-2.5 h-2.5';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-full transition-all duration-300 hover:shadow-md hover:border-slate-300">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
        <h2 className="text-sm font-semibold text-slate-800 tracking-tight flex items-center gap-2">
          {title}
        </h2>
        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest rounded border ${badgeClass} print:text-gray-900 print:bg-transparent print:border-slate-400`}>
          {badgeText}
        </span>
      </div>
      <div className="space-y-1">
        {tasks.map((task, index) => (
          <TaskRow
            key={index}
            id={`${idPrefix}-${index}`}
            text={task.text}
            completed={task.completed}
            onChangeText={(newText) => onTaskChange(index, newText)}
            onToggleComplete={() => onTaskToggleComplete(index)}
            placeholder={`${placeholderText} ${index + 1}...`}
            numberPrefix={`${index + 1}`}
            checkboxSizeClass={checkboxSizeClass}
            checkboxUncompletedClass={checkboxUncompletedClass}
            checkboxCompletedClass={checkboxCompletedClass}
            checkIconSizeClass={checkIconSizeClass}
          />
        ))}
      </div>
    </div>
  );
}
