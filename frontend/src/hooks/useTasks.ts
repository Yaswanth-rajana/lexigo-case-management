import { useState, useCallback } from 'react';
import api from '../api';
import type { Task, TaskFormData } from '../types';

export const useTasks = (showToast: (msg: string, type: 'success' | 'error') => void) => {
  const [tasks, setTasks] = useState<Record<string, Task[]>>({});
  const [loadingTasks, setLoadingTasks] = useState<Record<string, boolean>>({});
  const [taskSubmitting, setTaskSubmitting] = useState(false);
  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null);

  const fetchTasks = useCallback(async (caseId: string) => {
    try {
      setLoadingTasks(prev => ({ ...prev, [caseId]: true }));
      const response = await api.get(`/cases/${caseId}/tasks`);
      setTasks(prev => ({ ...prev, [caseId]: response.data }));
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoadingTasks(prev => ({ ...prev, [caseId]: false }));
    }
  }, []);

  const saveTask = async (caseId: string, formData: TaskFormData, editingTask?: Task | null) => {
    const sanitizedTitle = formData.title.trim();
    if (!sanitizedTitle) {
      showToast('Task title is required', 'error');
      return;
    }

    setTaskSubmitting(true);
    try {
      if (editingTask) {
        const response = await api.put(`/tasks/${editingTask._id}`, formData);
        setTasks(prev => ({
          ...prev,
          [caseId]: prev[caseId].map(t => t._id === editingTask._id ? response.data : t),
        }));
        showToast('Task updated', 'success');
      } else {
        const response = await api.post(`/cases/${caseId}/tasks`, formData);
        setTasks(prev => ({
          ...prev,
          [caseId]: [response.data, ...(prev[caseId] || [])],
        }));
        showToast('Task created', 'success');
      }
      return true;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error?.message || 'Failed to save task';
      showToast(errorMsg, 'error');
      return false;
    } finally {
      setTaskSubmitting(false);
    }
  };

  const toggleTaskStatus = async (task: Task) => {
    if (togglingTaskId === task._id) return;

    const newStatus = task.status === 'Pending' ? 'Completed' : 'Pending';
    const originalTasks = [...(tasks[task.caseId] || [])];

    setTogglingTaskId(task._id);
    setTasks(prev => ({
      ...prev,
      [task.caseId]: prev[task.caseId].map(t =>
        t._id === task._id ? { ...t, status: newStatus } : t
      ),
    }));

    try {
      await api.patch(`/tasks/${task._id}/status`, { status: newStatus });
      return true;
    } catch (err: any) {
      setTasks(prev => ({
        ...prev,
        [task.caseId]: originalTasks,
      }));
      const errorMsg = err.response?.data?.error?.message || 'Failed to update task status';
      showToast(errorMsg, 'error');
      return false;
    } finally {
      setTogglingTaskId(null);
    }
  };

  const deleteTask = async (task: Task, role: string) => {
    if (role === 'Intern' || !window.confirm('Delete this task?')) return;

    const originalTasks = [...(tasks[task.caseId] || [])];
    setTasks(prev => ({
      ...prev,
      [task.caseId]: prev[task.caseId].filter(t => t._id !== task._id),
    }));

    try {
      await api.delete(`/tasks/${task._id}`);
      showToast('Task deleted', 'success');
      return true;
    } catch (err: any) {
      setTasks(prev => ({
        ...prev,
        [task.caseId]: originalTasks,
      }));
      const errorMsg = err.response?.data?.error?.message || 'Failed to delete task';
      showToast(errorMsg, 'error');
      return false;
    }
  };

  const removeTasksForCase = (caseId: string) => {
    setTasks(prev => {
      const newTasks = { ...prev };
      delete newTasks[caseId];
      return newTasks;
    });
  };

  return {
    tasks,
    loadingTasks,
    taskSubmitting,
    togglingTaskId,
    fetchTasks,
    saveTask,
    toggleTaskStatus,
    deleteTask,
    removeTasksForCase,
  };
};
