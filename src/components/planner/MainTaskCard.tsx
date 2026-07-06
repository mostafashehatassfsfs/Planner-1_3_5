import TaskRow from './TaskRow';

interface MainTaskCardProps {
  text: string;
  completed: boolean;
  onChangeText: (text: string) => void;
  onToggleComplete: () => void;
}

export default function MainTaskCard({
  text,
  completed,
  onChangeText,
  onToggleComplete,
}: MainTaskCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm ring-1 ring-slate-900/5 transition-all duration-300 hover:shadow-md hover:border-slate-300">
      <div className="flex items-center gap-2 mb-3">
        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-widest rounded print:text-gray-900 print:bg-transparent print:border print:border-slate-400">
          The Big One
        </span>
        <div className="flex-1 h-px bg-slate-100 print:hidden"></div>
      </div>
      <TaskRow
        id="main-task-input"
        text={text}
        completed={completed}
        onChangeText={onChangeText}
        onToggleComplete={onToggleComplete}
        placeholder="What is your single most important task today?"
        isLarge={true}
        checkboxSizeClass="w-7 h-7 rounded-md border-2"
        checkboxUncompletedClass="border-indigo-500 hover:bg-indigo-50/50 bg-white text-indigo-500"
        checkboxCompletedClass="border-indigo-500 bg-indigo-50 text-indigo-500"
        checkIconSizeClass="w-4.5 h-4.5"
      />
    </div>
  );
}
