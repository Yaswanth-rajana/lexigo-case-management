import React, { useState } from 'react';
import type { Case, Task } from '../types';
import TaskItem from './TaskItem';

interface CaseCardProps {
  caseItem: Case;
  tasks: Task[];
  loadingTasks: boolean;
  onEdit: (caseItem: Case) => void;
  onDelete: (id: string) => void;
  onAddTask: (caseId: string) => void;
  onToggleTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  isDeleting: boolean;
  togglingTaskId: string | null;
  role: 'Admin' | 'Intern';
}

const CaseCard: React.FC<CaseCardProps> = ({
  caseItem,
  tasks,
  loadingTasks,
  onEdit,
  onDelete,
  onAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  isDeleting,
  togglingTaskId,
  role,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div 
      className={`bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl p-5 shadow-lg border border-gray-700/50 flex flex-col gap-3 transition-all duration-300 hover:border-gray-500 hover:shadow-2xl animate-in slide-in-from-bottom-2 ${
        isDeleting ? 'opacity-50 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/30 font-mono">
              {caseItem.stage}
            </span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-none">
              {caseItem.courtName}
            </span>
          </div>
          
          <h3 className="text-xl font-bold text-white tracking-tight leading-tight">
            {caseItem.caseTitle}
          </h3>
          
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-400 font-medium">
            <p className="flex items-center gap-1.5"><span className="text-gray-500 text-xs font-bold uppercase tracking-widest opacity-70">Client:</span>{caseItem.clientName}</p>
            <p className="flex items-center gap-1.5"><span className="text-gray-500 text-xs font-bold uppercase tracking-widest opacity-70">Next Hearing:</span>{new Date(caseItem.nextHearingDate).toLocaleDateString()}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => onEdit(caseItem)}
            className="p-2.5 bg-gray-700 hover:bg-gray-600 rounded-xl text-gray-200 transition-all active:scale-95 shadow-sm border border-gray-600"
            aria-label="Edit Case"
          >
            <svg className="w-4 h-4 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          
          {role !== 'Intern' && (
            <button
              onClick={() => onDelete(caseItem._id)}
              className="p-2.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded-xl transition-all active:scale-95 shadow-sm border border-red-500/20"
              aria-label="Delete Case"
            >
              <svg className="w-4 h-4 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {caseItem.notes && (
        <p className="text-xs text-gray-400 p-4 bg-slate-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl leading-relaxed italic">
          "{caseItem.notes}"
        </p>
      )}

      {/* Task List Toggle */}
      <div className="mt-2 border-t border-gray-700/50 pt-4">
        <button 
          onClick={() => setExpanded(!expanded)}
          className="w-full text-xs font-black uppercase tracking-[0.2em] text-gray-500 hover:text-gray-300 transition-all flex items-center justify-between group active:scale-[0.99]"
        >
          <div className="flex items-center gap-3">
             <span className="bg-slate-900 border border-gray-700 group-hover:border-gray-500 px-3 py-1.5 rounded-xl transition-all">
               QUEUE: <span className="text-gray-300 font-bold">{tasks.length}</span>
             </span>
          </div>
          <svg className={`w-5 h-5 transition-transform duration-300 group-hover:text-gray-300 opacity-70 ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {expanded && (
          <div className="mt-5 space-y-4 animate-in slide-in-from-top-2 duration-300 border-l-2 border-gray-800 ml-2 pl-4">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-[10px] font-black tracking-[0.2em] uppercase text-gray-500">Case Mandate</h4>
              <button
                onClick={() => onAddTask(caseItem._id)}
                className="text-[10px] bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white font-bold uppercase tracking-widest px-4 py-2 rounded-xl border border-blue-500/30 transition-all shadow-sm active:scale-95"
              >
                + DELEGATE
              </button>
            </div>

            {loadingTasks ? (
              <div className="flex items-center justify-center py-6 text-gray-500">
                <svg className="animate-spin h-5 w-5 mr-3 opacity-50" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-10 px-4 bg-slate-900/30 rounded-2xl border border-dashed border-gray-800 flex flex-col items-center">
                <p className="text-[11px] text-gray-600 font-bold uppercase tracking-widest">Active queue is null</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {tasks.map(task => (
                  <TaskItem 
                    key={task._id} 
                    task={task} 
                    onToggle={onToggleTask}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                    isToggling={togglingTaskId === task._id}
                    role={role}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseCard;
