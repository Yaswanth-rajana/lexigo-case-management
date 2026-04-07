import React from 'react';
import type { Task } from '../types';

interface TaskItemProps {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  isToggling: boolean;
  role: 'Admin' | 'Intern';
}

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onEdit,
  onDelete,
  isToggling,
  role,
}) => {
  const isCompleted = task.status === 'Completed';

  const getPriorityStyle = (priority: string) => {
    switch(priority) {
      case 'High': return 'text-red-500 bg-red-600/10 border-red-500/20';
      case 'Medium': return 'text-yellow-500 bg-yellow-600/10 border-yellow-500/20';
      case 'Low': return 'text-green-500 bg-green-600/10 border-green-500/20';
      default: return 'text-gray-500 bg-gray-600/10 border-gray-500/20';
    }
  };

  return (
    <div className={`p-4 bg-slate-900 border border-gray-700/30 rounded-xl flex items-center justify-between gap-6 transition-all group ${isCompleted ? 'opacity-40 grayscale-[0.8]' : 'hover:border-gray-600 shadow-sm'}`}>
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="relative">
          <input
            type="checkbox"
            checked={isCompleted}
            onChange={() => onToggle(task)}
            disabled={isToggling}
            className={`w-5 h-5 rounded-md border-gray-600 bg-slate-800 text-blue-600 focus:ring-blue-500/50 focus:ring-offset-0 transition-all active:scale-90 ${isToggling ? 'opacity-50 cursor-wait' : 'cursor-pointer hover:border-gray-400'}`}
            aria-label={`Mark task ${task.title} as ${isCompleted ? 'pending' : 'completed'}`}
          />
          {isToggling && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <svg className="animate-spin h-3.5 w-3.5 text-blue-500" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className={`text-sm font-bold tracking-tight transition-all ${isCompleted ? 'text-green-500/80 line-through decoration-green-500/40 decoration-2' : 'text-gray-100 group-hover:text-white'}`}>
            {task.title}
          </h4>
          <div className="flex items-center flex-wrap gap-x-6 gap-y-1 mt-2">
             <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full border ${getPriorityStyle(task.priority)}`}>
               {task.priority}
             </span>
             <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-1.5 shrink-0">
               <svg className="w-3.5 h-3.5 text-gray-700 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.206" />
               </svg>
               {task.ownerName}
             </span>
             <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-1.5 shrink-0">
               <svg className="w-3.5 h-3.5 text-gray-700 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
               </svg>
               {new Date(task.dueDate).toLocaleDateString()}
             </span>
          </div>
        </div>
      </div>

      {/* Action Hub */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onEdit(task)}
          className="p-2 text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 rounded-xl transition-all active:scale-90"
          aria-label="Edit Task"
        >
          <svg className="w-4 h-4 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        {role !== 'Intern' && (
          <button
            onClick={() => onDelete(task)}
            className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all active:scale-90"
            aria-label="Delete Task"
          >
            <svg className="w-4 h-4 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskItem;
