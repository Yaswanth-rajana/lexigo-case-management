import { useState, useEffect, useCallback, useMemo } from 'react';

// Hooks
import { useCases } from './hooks/useCases';
import { useTasks } from './hooks/useTasks';
import { useDashboard } from './hooks/useDashboard';

// Components
import Toast from './components/Toast';
import DashboardCards from './components/DashboardCards';
import FilterBar from './components/FilterBar';
import CaseCard from './components/CaseCard';
import CaseForm from './components/CaseForm';
import TaskForm from './components/TaskForm';

// Types
import type { Case, CaseFormData, Task, TaskFormData } from './types';

function App() {
  // Global App State
  const [role, setRole] = useState<'Admin' | 'Intern'>('Admin');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Toast Helper
  const showToast = useCallback((message: string, type: 'success' | 'error' = 'error') => {
    setToast({ message, type });
  }, []);

  // Initialize Hooks
  const { 
    cases, 
    loading: casesLoading, 
    isSubmitting: caseSubmitting, 
    deletingId, 
    fetchCases, 
    saveCase, 
    deleteCase 
  } = useCases(showToast);

  const { 
    tasks, 
    loadingTasks, 
    taskSubmitting, 
    togglingTaskId, 
    fetchTasks, 
    saveTask, 
    toggleTaskStatus, 
    deleteTask: deleteTaskItem,
    removeTasksForCase
  } = useTasks(showToast);

  const { 
    dashboard, 
    dashboardLoading, 
    fetchDashboard, 
    refreshDashboard 
  } = useDashboard(showToast);

  // Form & Filter State
  const [showCaseForm, setShowCaseForm] = useState(false);
  const [editingCase, setEditingCase] = useState<Case | null>(null);
  const [showTaskForm, setShowTaskForm] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [selectedStage, setSelectedStage] = useState('All');
  const [dateFilter, setDateFilter] = useState('All Dates');

  // Initialization
  useEffect(() => {
    const init = async () => {
      const fetchedCases = await fetchCases();
      fetchDashboard();
      if (fetchedCases) {
        fetchedCases.forEach((c: Case) => fetchTasks(c._id));
      }
    };
    init();
  }, [fetchCases, fetchDashboard, fetchTasks]);

  // Debounce logic
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchTerm(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Toast auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Handlers
  const handleCaseSubmit = async (formData: CaseFormData) => {
    const result = await saveCase(formData, editingCase);
    if (result || editingCase) {
      setShowCaseForm(false);
      setEditingCase(null);
      refreshDashboard();
      if (result?._id) fetchTasks(result._id);
    }
  };

  const handleCaseDelete = async (id: string) => {
    await deleteCase(id, role);
    removeTasksForCase(id);
    refreshDashboard();
  };

  const handleTaskSubmit = async (formData: TaskFormData) => {
    if (!showTaskForm) return;
    const success = await saveTask(showTaskForm, formData, editingTask);
    if (success) {
      setShowTaskForm(null);
      setEditingTask(null);
      refreshDashboard();
    }
  };

  const handleToggleTaskStatus = async (task: Task) => {
    const success = await toggleTaskStatus(task);
    if (success) refreshDashboard();
  };

  const handleDeleteTask = async (task: Task) => {
    const success = await deleteTaskItem(task, role);
    if (success) refreshDashboard();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedStage('All');
    setDateFilter('All Dates');
  };

  // Filter Logic
  const filteredCases = useMemo(() => {
    return cases.filter(caseItem => {
      const term = debouncedSearchTerm.trim().toLowerCase();
      const matchesSearch = 
        caseItem.caseTitle?.toLowerCase().includes(term) ||
        caseItem.clientName?.toLowerCase().includes(term);
      const matchesStage = selectedStage === 'All' || caseItem.stage === selectedStage;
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
  }, [cases, debouncedSearchTerm, selectedStage, dateFilter]);

  if (casesLoading && cases.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white selection:bg-blue-500/20">
        <p className="animate-pulse text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">Initializing Terminal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white selection:bg-blue-500/30 animate-in fade-in duration-700">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
        {/* HEADER Section */}
        <header className="sticky top-0 z-50 bg-slate-900/50 backdrop-blur-md flex justify-between items-center pb-6 border-b border-gray-800 -mx-4 px-4 pt-2">
          <div className="hover:scale-[1.02] transition-transform cursor-default">
            <h1 className="text-3xl font-black tracking-tight text-white italic">Lexigo</h1>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.3em] mt-1">Legal Case Management Protocol</p>
          </div>
          <div className="bg-slate-800 rounded-xl p-1 flex gap-1 border border-gray-700 shadow-xl shadow-black/20">
            {(['Admin', 'Intern'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all duration-200 active:scale-95 ${
                  role === r
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                    : 'text-gray-500 hover:text-gray-300 hover:bg-slate-700/50'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </header>

        {/* DASHBOARD Section */}
        <section className="pb-4 border-b border-gray-800/50">
          <div className="flex items-center gap-2 mb-6 ml-1">
             <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50"></span>
             <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-400">Practice Overview</h2>
          </div>
          <DashboardCards metrics={dashboard} loading={dashboardLoading} />
        </section>

        {/* ACTION BAR Section */}
        <section>
          <FilterBar 
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedStage={selectedStage}
            setSelectedStage={setSelectedStage}
            dateFilter={dateFilter}
            setDateFilter={setDateFilter}
            clearFilters={clearFilters}
            onNewCase={() => setShowCaseForm(true)}
          />
        </section>

        {/* CASE LIST Section */}
        <section>
          <div className="flex items-center justify-between mb-8 ml-1">
            <div className="flex items-center gap-2">
               <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50"></span>
               <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-400">Case Directory</h2>
            </div>
            <span className="text-[10px] font-black text-gray-500 bg-slate-800 px-3 py-1.5 rounded-xl border border-gray-700 shadow-md">
              RECORDS: {filteredCases.length}
            </span>
          </div>
          
          <div className="grid gap-6">
            {cases.length === 0 ? (
              <div className="bg-gradient-to-b from-slate-800 to-slate-900 py-24 rounded-[32px] text-center border-2 border-dashed border-gray-800 shadow-2xl flex flex-col items-center animate-in zoom-in-95 duration-500">
                <span className="text-4xl mb-4 grayscale opacity-40">🗄️</span>
                <p className="text-xl font-bold text-gray-200">No active cases yet.</p>
                <p className="text-sm text-gray-500 mt-2 max-w-sm font-medium leading-relaxed">
                  The case directory is currently empty. Click the <span className="text-blue-500 font-bold">"New Case"</span> button above to initialize your first legal record.
                </p>
                <button 
                  onClick={() => setShowCaseForm(true)}
                  className="mt-8 bg-blue-600 shadow-lg shadow-blue-600/20 hover:bg-blue-500 text-white px-8 py-3.5 rounded-xl border border-blue-500/30 font-black uppercase tracking-widest text-[10px] transition-all active:scale-95"
                >
                  Register First Entry
                </button>
              </div>
            ) : filteredCases.length === 0 ? (
              <div className="bg-gradient-to-b from-slate-800 to-slate-900 py-24 rounded-[32px] text-center border border-gray-800 shadow-xl animate-in zoom-in-95 duration-500">
                <p className="text-lg font-bold text-gray-300">No matches found.</p>
                <p className="text-xs text-gray-500 mt-2 font-medium uppercase tracking-[0.1em]">Refine search criteria or reset filters to view all entries.</p>
                <button onClick={clearFilters} className="mt-8 text-blue-500 font-black text-[10px] uppercase tracking-widest border border-blue-500/20 px-6 py-3 rounded-xl hover:bg-blue-500/10 transition-all active:scale-95">Clear Active Filters</button>
              </div>
            ) : (
              filteredCases.map((caseItem) => (
                <CaseCard 
                  key={caseItem._id}
                  caseItem={caseItem}
                  tasks={tasks[caseItem._id] || []}
                  loadingTasks={loadingTasks[caseItem._id] || false}
                  onEdit={(c) => { setEditingCase(c); setShowCaseForm(true); }}
                  onDelete={handleCaseDelete}
                  onAddTask={(id) => setShowTaskForm(id)}
                  onToggleTask={handleToggleTaskStatus}
                  onEditTask={(t) => { setEditingTask(t); setShowTaskForm(t.caseId); }}
                  onDeleteTask={handleDeleteTask}
                  isDeleting={deletingId === caseItem._id}
                  togglingTaskId={togglingTaskId}
                  role={role}
                />
              ))
            )}
          </div>
        </section>
      </div>

      {/* Forms & Modals */}
      <CaseForm 
        isOpen={showCaseForm}
        onClose={() => { setShowCaseForm(false); setEditingCase(null); }}
        onSubmit={handleCaseSubmit}
        editingCase={editingCase}
        isSubmitting={caseSubmitting}
      />

      <TaskForm 
        isOpen={!!showTaskForm}
        onClose={() => { setShowTaskForm(null); setEditingTask(null); }}
        onSubmit={handleTaskSubmit}
        editingTask={editingTask}
        isSubmitting={taskSubmitting}
      />

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}

export default App;