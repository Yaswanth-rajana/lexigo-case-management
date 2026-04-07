import React, { useState, useEffect } from 'react';
import type { Task, TaskFormData } from '../types';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: TaskFormData) => void;
  editingTask: Task | null;
  isSubmitting: boolean;
}

const TaskForm: React.FC<TaskFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingTask,
  isSubmitting,
}) => {
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    dueDate: '',
    ownerName: '',
    priority: 'Medium',
    status: 'Pending',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title,
        dueDate: editingTask.dueDate.split('T')[0],
        ownerName: editingTask.ownerName,
        priority: editingTask.priority,
        status: editingTask.status,
      });
    } else {
      setFormData({
        title: '',
        dueDate: '',
        ownerName: '',
        priority: 'Medium',
        status: 'Pending',
      });
    }
  }, [editingTask, isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Required';
    if (!formData.dueDate) newErrors.dueDate = 'Required';
    if (!formData.ownerName.trim()) newErrors.ownerName = 'Required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[110] animate-in fade-in duration-200">
      <div className="bg-slate-800 p-8 rounded-xl max-w-sm w-full shadow-2xl border border-gray-700/50">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              {editingTask ? 'Reconfigure Action' : 'Delegate Action'}
            </h2>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mt-1">Allocation Terminal</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 text-gray-500 hover:text-white transition-all bg-gray-700/30 hover:bg-gray-700 rounded-lg"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Objective Summary *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className={`w-full bg-slate-900 border ${errors.title ? 'border-red-500' : 'border-gray-700'} rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 ${errors.title ? 'focus:ring-red-500' : 'focus:ring-blue-500'} transition-all text-white shadow-inner`}
              placeholder="e.g. Mandatory Review..."
              disabled={isSubmitting}
            />
            {errors.title && <span className="text-[9px] font-black uppercase tracking-widest text-red-500 ml-1">{errors.title}</span>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Deadline Date *</label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
              className={`w-full bg-slate-900 border ${errors.dueDate ? 'border-red-500' : 'border-gray-700'} rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 ${errors.dueDate ? 'focus:ring-red-500' : 'focus:ring-blue-500'} transition-all text-white`}
              disabled={isSubmitting}
            />
            {errors.dueDate && <span className="text-[9px] font-black uppercase tracking-widest text-red-500 ml-1">{errors.dueDate}</span>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Designated Owner *</label>
            <input
              type="text"
              value={formData.ownerName}
              onChange={(e) => setFormData({...formData, ownerName: e.target.value})}
              className={`w-full bg-slate-900 border ${errors.ownerName ? 'border-red-500' : 'border-gray-700'} rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 ${errors.ownerName ? 'focus:ring-red-500' : 'focus:ring-blue-500'} transition-all text-white shadow-inner`}
              placeholder="Full Legal Name"
              disabled={isSubmitting}
            />
            {errors.ownerName && <span className="text-[9px] font-black uppercase tracking-widest text-red-500 ml-1">{errors.ownerName}</span>}
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Priority Hierarchy</label>
            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-900 border border-gray-700 rounded-xl">
              {(['Low', 'Medium', 'High'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFormData({...formData, priority: p})}
                  className={`py-2 text-[9px] font-black uppercase tracking-widest rounded-lg border transition-all active:scale-95 ${
                    formData.priority === p 
                      ? 'bg-blue-600 text-white border-blue-600 shadow-lg'
                      : 'bg-transparent text-gray-500 border-transparent hover:text-gray-300'
                  }`}
                  disabled={isSubmitting}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-[0.2em] text-[10px] py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95"
            >
              {isSubmitting ? '...' : (editingTask ? 'Apply' : 'Delegate')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-4 bg-gray-700 hover:bg-gray-600 text-gray-300 font-black uppercase tracking-[0.2em] text-[10px] rounded-xl transition-all active:scale-95"
              disabled={isSubmitting}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
