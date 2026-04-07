import React, { useState, useEffect } from 'react';
import api from './api';
import type { Case, CaseFormData, Task, TaskFormData, DashboardMetrics } from './types';

function App() {
  // Case state
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCase, setEditingCase] = useState<Case | null>(null);
  
  // Case form state
  const [formData, setFormData] = useState<CaseFormData>({
    caseTitle: '',
    clientName: '',
    courtName: '',
    caseType: '',
    nextHearingDate: '',
    stage: 'Filing',
    notes: '',
  });
  
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Task state
  const [tasks, setTasks] = useState<Record<string, Task[]>>({});
  const [loadingTasks, setLoadingTasks] = useState<Record<string, boolean>>({});
  const [showTaskForm, setShowTaskForm] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskSubmitting, setTaskSubmitting] = useState(false);
  const [taskFormData, setTaskFormData] = useState<TaskFormData>({
    title: '',
    dueDate: '',
    ownerName: '',
    priority: 'Medium',
    status: 'Pending',
  });
  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Dashboard state
  const [dashboard, setDashboard] = useState<DashboardMetrics>({
    totalCases: 0,
    hearingsNext7Days: 0,
    pendingTasks: 0,
    completedTasks: 0
  });
  const [dashboardLoading, setDashboardLoading] = useState(true);

  // Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [selectedStage, setSelectedStage] = useState('All');
  const [dateFilter, setDateFilter] = useState('All Dates');

  // Debounce search term
  useEffect(() => {
    const delay = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => clearTimeout(delay);
  }, [searchTerm]);

  // Fetch cases on load
  useEffect(() => {
    fetchCases();
    fetchDashboard();
  }, []);

  // Toast Auto-dismiss effect
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    setToast({ message, type });
  };

  const fetchDashboard = async () => {
    try {
      setDashboardLoading(true);
      const response = await api.get('/dashboard/summary');
      setDashboard(response.data);
    } catch (err: any) {
      console.error('Dashboard Error:', err); // ✅ OPTIONAL: Log errors
      if (!err.response) {
        showToast('Unable to connect to server');
      } else {
        showToast(err.response?.data?.error?.message || 'Failed to load dashboard metrics');
      }
    } finally {
      setDashboardLoading(false);
    }
  };

  const refreshDashboard = async () => {
    try {
      const response = await api.get('/dashboard/summary');
      setDashboard(response.data);
    } catch (error) {
      console.error('Failed to refresh dashboard:', error);
    }
  };

  const fetchCases = async () => {
    try {
      setLoading(true);
      const response = await api.get('/cases');
      setCases(response.data);
      // Fetch tasks for each case
      response.data.forEach((caseItem: Case) => {
        fetchTasks(caseItem._id);
      });
    } catch (err: any) {
      console.error('Fetch Cases Error:', err); // ✅ OPTIONAL: Log errors
      if (!err.response) {
        showToast('Unable to connect to server');
      } else {
        showToast(err.response?.data?.error?.message || 'Failed to load cases');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async (caseId: string) => {
    try {
      setLoadingTasks(prev => ({ ...prev, [caseId]: true }));
      const response = await api.get(`/cases/${caseId}/tasks`);
      setTasks(prev => ({ ...prev, [caseId]: response.data }));
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoadingTasks(prev => ({ ...prev, [caseId]: false }));
    }
  };

  // Case validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    const titleTrimmed = formData.caseTitle.trim();
    if (!titleTrimmed) {
      errors.caseTitle = 'Case title is required';
    } else if (titleTrimmed.length < 3) {
      errors.caseTitle = 'Title must be at least 3 characters';
    }
    
    if (!formData.clientName.trim()) errors.clientName = 'Client name is required';
    if (!formData.courtName.trim()) errors.courtName = 'Court name is required';
    if (!formData.caseType.trim()) errors.caseType = 'Case type is required';
    if (!formData.nextHearingDate) errors.nextHearingDate = 'Next hearing date is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Case submit (Pessimistic)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    try {
      if (editingCase) {
        const response = await api.put(`/cases/${editingCase._id}`, formData);
        setCases(cases.map(c => c._id === editingCase._id ? response.data : c));
      } else {
        const response = await api.post('/cases', formData);
        setCases([response.data, ...cases]);
        fetchTasks(response.data._id); // Fetch tasks for new case
      }
      await refreshDashboard();
      showToast(editingCase ? 'Case updated successfully' : 'Case created successfully', 'success');
      resetForm();
    } catch (err: any) {
      console.error('Save Case Error:', err); // ✅ OPTIONAL: Log errors
      if (!err.response) {
        showToast('Unable to connect to server');
      } else {
        showToast(err.response?.data?.error?.message || 'Failed to save case');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Case delete (Optimistic with rollback)
  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this case? This will also delete all tasks.')) return;
    
    const originalCases = [...cases];
    setCases(cases.filter(c => c._id !== id));
    setDeletingId(id);
    
    try {
      await api.delete(`/cases/${id}`);
      // Remove tasks from state
      setTasks(prev => {
        const newTasks = { ...prev };
        delete newTasks[id];
        return newTasks;
      });
      await refreshDashboard();
      showToast('Case deleted successfully', 'success');
    } catch (err: any) {
      console.error('Delete Case Error:', err); // ✅ OPTIONAL: Log errors
      setCases(originalCases);
      if (!err.response) {
        showToast('Unable to connect to server');
      } else {
        showToast(err.response?.data?.error?.message || 'Failed to delete case');
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (caseItem: Case) => {
    setEditingCase(caseItem);
    setFormData({
      caseTitle: caseItem.caseTitle,
      clientName: caseItem.clientName,
      courtName: caseItem.courtName,
      caseType: caseItem.caseType,
      nextHearingDate: caseItem.nextHearingDate.split('T')[0],
      stage: caseItem.stage,
      notes: caseItem.notes || '',
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      caseTitle: '',
      clientName: '',
      courtName: '',
      caseType: '',
      nextHearingDate: '',
      stage: 'Filing',
      notes: '',
    });
    setEditingCase(null);
    setShowForm(false);
    setFormErrors({});
  };

  // Task validation
  const validateTaskForm = (): boolean => {
    if (!taskFormData.title.trim()) {
      alert('Task title is required');
      return false;
    }
    if (!taskFormData.dueDate) {
      alert('Due date is required');
      return false;
    }
    if (!taskFormData.ownerName.trim()) {
      alert('Owner name is required');
      return false;
    }
    return true;
  };

  // Task submit (Pessimistic)
  const handleTaskSubmit = async (caseId: string) => {
    if (!validateTaskForm()) return;
    
    setTaskSubmitting(true);
    try {
      if (editingTask) {
        const response = await api.put(`/tasks/${editingTask._id}`, taskFormData);
        setTasks(prev => ({
          ...prev,
          [caseId]: prev[caseId].map(t => t._id === editingTask._id ? response.data : t)
        }));
      } else {
        const response = await api.post(`/cases/${caseId}/tasks`, taskFormData);
        setTasks(prev => ({
          ...prev,
          [caseId]: [response.data, ...(prev[caseId] || [])]
        }));
      }
      await refreshDashboard();
      showToast(editingTask ? 'Task updated' : 'Task created', 'success');
      resetTaskForm();
      setShowTaskForm(null);
    } catch (err: any) {
      console.error('Save Task Error:', err); // ✅ OPTIONAL: Log errors
      if (!err.response) {
        showToast('Unable to connect to server');
      } else {
        showToast(err.response?.data?.error?.message || 'Failed to save task');
      }
    } finally {
      setTaskSubmitting(false);
    }
  };

  // Task toggle status (Optimistic with rollback)
  const handleToggleTask = async (task: Task) => {
    // ✅ IMPROVEMENT: Prevent double clicks
    if (togglingTaskId === task._id) return;
    
    const newStatus = task.status === 'Pending' ? 'Completed' : 'Pending';
    const originalTasks = [...(tasks[task.caseId] || [])];
    
    // Optimistic update
    setTogglingTaskId(task._id);  // Disable checkbox
    setTasks(prev => ({
      ...prev,
      [task.caseId]: prev[task.caseId].map(t =>
        t._id === task._id ? { ...t, status: newStatus } : t
      )
    }));
    
    try {
      await api.patch(`/tasks/${task._id}/status`, { status: newStatus });
      await refreshDashboard();
    } catch (err: any) {
      console.error('Toggle Task Error:', err); // ✅ OPTIONAL: Log errors
      // Rollback on failure
      setTasks(prev => ({
        ...prev,
        [task.caseId]: originalTasks
      }));
      if (!err.response) {
        showToast('Unable to connect to server');
      } else {
        showToast(err.response?.data?.error?.message || 'Failed to update task status');
      }
    } finally {
      setTogglingTaskId(null);  // Re-enable checkbox
    }
  };

  // Task delete (Optimistic with rollback)
  const handleDeleteTask = async (task: Task) => {
    if (!window.confirm('Delete this task?')) return;
    
    const originalTasks = [...(tasks[task.caseId] || [])];
    
    // Optimistic update
    setTasks(prev => ({
      ...prev,
      [task.caseId]: prev[task.caseId].filter(t => t._id !== task._id)
    }));
    
    try {
      await api.delete(`/tasks/${task._id}`);
      await refreshDashboard();
      showToast('Task deleted', 'success');
    } catch (err: any) {
      console.error('Delete Task Error:', err); // ✅ OPTIONAL: Log errors
      // Rollback on failure
      setTasks(prev => ({
        ...prev,
        [task.caseId]: originalTasks
      }));
      if (!err.response) {
        showToast('Unable to connect to server');
      } else {
        showToast(err.response?.data?.error?.message || 'Failed to delete task');
      }
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskFormData({
      title: task.title,
      dueDate: task.dueDate.split('T')[0],
      ownerName: task.ownerName,
      priority: task.priority,
      status: task.status,
    });
    setShowTaskForm(task.caseId);
  };

  const resetTaskForm = () => {
    setTaskFormData({
      title: '',
      dueDate: '',
      ownerName: '',
      priority: 'Medium',
      status: 'Pending',
    });
    setEditingTask(null);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedStage('All');
    setDateFilter('All Dates');
  };

  const filteredCases = cases.filter(caseItem => {
    // Trim and case-insensitive match with safety
    const term = debouncedSearchTerm.trim().toLowerCase();

    // Search match: caseTitle or clientName
    const matchesSearch = 
      caseItem.caseTitle?.toLowerCase().includes(term) ||
      caseItem.clientName?.toLowerCase().includes(term);
    
    // Stage match
    const matchesStage = selectedStage === 'All' || caseItem.stage === selectedStage;
    
    // Date match: Only "Next 7 Days" logic for now
    let matchesDate = true;
    if (dateFilter === 'Next 7 Days') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const next7Days = new Date();
      next7Days.setDate(today.getDate() + 7);
      next7Days.setHours(23, 59, 59, 999);
      
      const hearingDate = new Date(caseItem.nextHearingDate);
      matchesDate = hearingDate >= today && hearingDate <= next7Days;
    }
    
    return matchesSearch && matchesStage && matchesDate;
  });

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'High': return 'text-red-600';
      case 'Medium': return 'text-yellow-600';
      case 'Low': return 'text-green-600';
      default: return '';
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading cases...</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Lexigo Case Management</h1>
      <p className="text-gray-500 mb-6">Phase 5: UX & Stability Improvements</p>

      {/* Global Toast Message */}
      {toast && (
        <div 
          className={`fixed top-6 right-6 z-[60] p-4 rounded shadow-xl flex items-center justify-between min-w-[300px] border animate-in fade-in slide-in-from-right-10 duration-300 ${
            toast.type === 'error' ? 'bg-red-50 border-red-500 text-red-700' : 'bg-green-50 border-green-500 text-green-700'
          }`}
        >
          <div className="flex items-center">
            {toast.type === 'error' ? (
              <svg className="h-5 w-5 text-red-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="h-5 w-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            )}
            <p className="font-medium text-sm">{toast.message}</p>
          </div>
          <button onClick={() => setToast(null)} className="ml-4 opacity-50 hover:opacity-100">
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      )}
      
      {/* Dashboard Summary */}
      {dashboardLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-50 border border-gray-100 rounded-lg p-4 animate-pulse h-24 flex flex-col justify-center">
              <div className="h-3 bg-gray-200 rounded w-2/3 mb-3"></div>
              <div className="h-6 bg-gray-300 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      ) : dashboard.totalCases === 0 ? (
        <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-8 mb-8 text-center text-gray-500">
          <p className="text-lg font-medium text-gray-600 mb-1">No cases yet</p>
          <p className="text-sm">Create one to see dashboard insights</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-sm text-blue-600 font-medium">Total Active Cases</div>
            <div className="text-3xl font-bold text-blue-800">
              {dashboard.totalCases}
            </div>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="text-sm text-green-600 font-medium">Hearings Next 7 Days</div>
            <div className="text-3xl font-bold text-green-800">
              {dashboard.hearingsNext7Days}
            </div>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="text-sm text-yellow-600 font-medium">Pending Tasks</div>
            <div className="text-3xl font-bold text-yellow-800">
              {dashboard.pendingTasks}
            </div>
          </div>
          
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="text-sm text-purple-600 font-medium">Completed Tasks</div>
            <div className="text-3xl font-bold text-purple-800">
              {dashboard.completedTasks}
            </div>
          </div>
        </div>
      )}
      
      <button
        onClick={() => setShowForm(true)}
        className="bg-blue-600 text-white px-4 py-2 rounded mb-6 hover:bg-blue-700"
      >
        + New Case
      </button>

      {/* Case Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingCase ? 'Edit Case' : 'New Case'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">Case Title *</label>
                <input
                  type="text"
                  value={formData.caseTitle}
                  onChange={(e) => setFormData({...formData, caseTitle: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  disabled={isSubmitting}
                />
                {formErrors.caseTitle && <p className="text-red-500 text-sm mt-1">{formErrors.caseTitle}</p>}
              </div>
              
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">Client Name *</label>
                <input
                  type="text"
                  value={formData.clientName}
                  onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  disabled={isSubmitting}
                />
                {formErrors.clientName && <p className="text-red-500 text-sm mt-1">{formErrors.clientName}</p>}
              </div>
              
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">Court Name *</label>
                <input
                  type="text"
                  value={formData.courtName}
                  onChange={(e) => setFormData({...formData, courtName: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  disabled={isSubmitting}
                />
                {formErrors.courtName && <p className="text-red-500 text-sm mt-1">{formErrors.courtName}</p>}
              </div>
              
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">Case Type *</label>
                <input
                  type="text"
                  value={formData.caseType}
                  onChange={(e) => setFormData({...formData, caseType: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  disabled={isSubmitting}
                />
                {formErrors.caseType && <p className="text-red-500 text-sm mt-1">{formErrors.caseType}</p>}
              </div>
              
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">Next Hearing Date *</label>
                <input
                  type="date"
                  value={formData.nextHearingDate}
                  onChange={(e) => setFormData({...formData, nextHearingDate: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  disabled={isSubmitting}
                />
                {formErrors.nextHearingDate && <p className="text-red-500 text-sm mt-1">{formErrors.nextHearingDate}</p>}
              </div>
              
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">Stage *</label>
                <select
                  value={formData.stage}
                  onChange={(e) => setFormData({...formData, stage: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  disabled={isSubmitting}
                >
                  <option value="Filing">Filing</option>
                  <option value="Evidence">Evidence</option>
                  <option value="Arguments">Arguments</option>
                  <option value="Order Reserved">Order Reserved</option>
                </select>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Notes (optional, max 500 chars)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value.slice(0, 500)})}
                  className="w-full border rounded px-3 py-2"
                  rows={3}
                  disabled={isSubmitting}
                />
                <p className="text-gray-500 text-xs">{formData.notes.length}/500</p>
              </div>
              
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : (editingCase ? 'Update' : 'Create')}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Form Modal */}
      {showTaskForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">
              {editingTask ? 'Edit Task' : 'New Task'}
            </h2>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">Task Title *</label>
              <input
                type="text"
                value={taskFormData.title}
                onChange={(e) => setTaskFormData({...taskFormData, title: e.target.value})}
                className="w-full border rounded px-3 py-2"
                disabled={taskSubmitting}
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">Due Date *</label>
              <input
                type="date"
                value={taskFormData.dueDate}
                onChange={(e) => setTaskFormData({...taskFormData, dueDate: e.target.value})}
                className="w-full border rounded px-3 py-2"
                disabled={taskSubmitting}
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">Owner Name *</label>
              <input
                type="text"
                value={taskFormData.ownerName}
                onChange={(e) => setTaskFormData({...taskFormData, ownerName: e.target.value})}
                className="w-full border rounded px-3 py-2"
                disabled={taskSubmitting}
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">Priority</label>
              <select
                value={taskFormData.priority}
                onChange={(e) => setTaskFormData({...taskFormData, priority: e.target.value})}
                className="w-full border rounded px-3 py-2"
                disabled={taskSubmitting}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleTaskSubmit(showTaskForm)}
                disabled={taskSubmitting}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {taskSubmitting ? 'Saving...' : (editingTask ? 'Update' : 'Create')}
              </button>
              <button
                onClick={() => {
                  setShowTaskForm(null);
                  resetTaskForm();
                }}
                className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-sm font-medium mb-1">Search Cases</label>
          <input
            type="text"
            placeholder="Search title, client..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border rounded px-3 py-2"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Stage</label>
          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="All">All Stages</option>
            <option value="Filing">Filing</option>
            <option value="Evidence">Evidence</option>
            <option value="Arguments">Arguments</option>
            <option value="Order Reserved">Order Reserved</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Date Range</label>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="All Dates">All Dates</option>
            <option value="Next 7 Days">Next 7 Days</option>
          </select>
        </div>
        
        <button
          onClick={clearFilters}
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300 transition-colors"
        >
          Clear Filters
        </button>
      </div>

      {/* Cases List with Tasks */}
      <div className="space-y-6">
        {cases.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No cases yet. Click "New Case" to get started.</p>
        ) : filteredCases.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No cases match your filters.</p>
        ) : null}
        
        {filteredCases.map((caseItem) => (
          <div key={caseItem._id} className="border rounded-lg p-4 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold">{caseItem.caseTitle}</h3>
                <p className="text-gray-600">Client: {caseItem.clientName}</p>
                <p className="text-gray-600">Court: {caseItem.courtName}</p>
                <p className="text-gray-600">Next Hearing: {new Date(caseItem.nextHearingDate).toLocaleDateString()}</p>
                <p className="text-gray-600">Stage: {caseItem.stage}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(caseItem)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                  disabled={deletingId === caseItem._id}
                >
                  Edit Case
                </button>
                <button
                  onClick={() => handleDelete(caseItem._id)}
                  disabled={deletingId === caseItem._id}
                  className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                >
                  {deletingId === caseItem._id ? 'Deleting...' : 'Delete Case'}
                </button>
              </div>
            </div>

            {/* Tasks Section */}
            <div className="mt-4 border-t pt-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold text-lg">Hearing Tasks</h4>
                <button
                  onClick={() => {
                    resetTaskForm();
                    setShowTaskForm(caseItem._id);
                  }}
                  className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                >
                  + Add Task
                </button>
              </div>

              {loadingTasks[caseItem._id] && (
                <p className="text-gray-500 text-sm">Loading tasks...</p>
              )}

              {!loadingTasks[caseItem._id] && (!tasks[caseItem._id] || tasks[caseItem._id].length === 0) && (
                <p className="text-gray-500 text-sm">No tasks yet. Click "Add Task" to create one.</p>
              )}

              <div className="space-y-2">
                {tasks[caseItem._id]?.map((task) => (
                  <div key={task._id} className="border rounded p-3 flex justify-between items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={task.status === 'Completed'}
                          onChange={() => handleToggleTask(task)}
                          disabled={togglingTaskId === task._id}
                          className="w-4 h-4 cursor-pointer disabled:opacity-50"
                        />
                        <span className={task.status === 'Completed' ? 'line-through text-gray-500' : 'font-medium'}>
                          {task.title}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 ml-6">
                        Due: {new Date(task.dueDate).toLocaleDateString()} | Owner: {task.ownerName}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEditTask(task)}
                        className="text-yellow-600 hover:text-yellow-800 text-sm px-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task)}
                        className="text-red-600 hover:text-red-800 text-sm px-2"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;