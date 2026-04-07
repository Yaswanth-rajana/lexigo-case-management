import React, { useState, useEffect } from 'react';
import type { Case, CaseFormData } from '../types';

interface CaseFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: CaseFormData) => void;
  editingCase: Case | null;
  isSubmitting: boolean;
}

const CaseForm: React.FC<CaseFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingCase,
  isSubmitting,
}) => {
  const [formData, setFormData] = useState<CaseFormData>({
    caseTitle: '',
    clientName: '',
    courtName: '',
    caseType: '',
    nextHearingDate: '',
    stage: 'Filing',
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editingCase) {
      setFormData({
        caseTitle: editingCase.caseTitle,
        clientName: editingCase.clientName,
        courtName: editingCase.courtName,
        caseType: editingCase.caseType,
        nextHearingDate: editingCase.nextHearingDate.split('T')[0],
        stage: editingCase.stage,
        notes: editingCase.notes || '',
      });
    } else {
      setFormData({
        caseTitle: '',
        clientName: '',
        courtName: '',
        caseType: '',
        nextHearingDate: '',
        stage: 'Filing',
        notes: '',
      });
    }
  }, [editingCase, isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.caseTitle.trim()) newErrors.caseTitle = 'Required';
    if (!formData.clientName.trim()) newErrors.clientName = 'Required';
    if (!formData.courtName.trim()) newErrors.courtName = 'Required';
    if (!formData.caseType.trim()) newErrors.caseType = 'Required';
    if (!formData.nextHearingDate) newErrors.nextHearingDate = 'Required';
    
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
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-200">
      <div className="bg-slate-800 p-8 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-700/50">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              {editingCase ? 'Update Record' : 'Initial Case Entry'}
            </h2>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mt-1">Legigo Protocol - Secure Terminal</p>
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

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Case Formal Title *</label>
            <input
              type="text"
              value={formData.caseTitle}
              onChange={(e) => setFormData({...formData, caseTitle: e.target.value})}
              className={`w-full bg-slate-900 border ${errors.caseTitle ? 'border-red-500' : 'border-gray-700'} rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 ${errors.caseTitle ? 'focus:ring-red-500' : 'focus:ring-blue-500'} transition-all placeholder:text-gray-700 text-white shadow-inner`}
              placeholder="e.g. State vs Miller"
              disabled={isSubmitting}
            />
            {errors.caseTitle && <span className="text-[9px] font-black uppercase tracking-widest text-red-500 ml-1">{errors.caseTitle}</span>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Client Name *</label>
              <input
                type="text"
                value={formData.clientName}
                onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                className={`w-full bg-slate-900 border ${errors.clientName ? 'border-red-500' : 'border-gray-700'} rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 ${errors.clientName ? 'focus:ring-red-500' : 'focus:ring-blue-500'} transition-all text-white shadow-inner`}
                placeholder="Full Name"
                disabled={isSubmitting}
              />
              {errors.clientName && <span className="text-[9px] font-black uppercase tracking-widest text-red-500 ml-1">{errors.clientName}</span>}
            </div>
            
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Case Category *</label>
              <input
                type="text"
                value={formData.caseType}
                onChange={(e) => setFormData({...formData, caseType: e.target.value})}
                className={`w-full bg-slate-900 border ${errors.caseType ? 'border-red-500' : 'border-gray-700'} rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 ${errors.caseType ? 'focus:ring-red-500' : 'focus:ring-blue-500'} transition-all text-white shadow-inner`}
                placeholder="e.g. Corporate"
                disabled={isSubmitting}
              />
              {errors.caseType && <span className="text-[9px] font-black uppercase tracking-widest text-red-500 ml-1">{errors.caseType}</span>}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Jurisdiction *</label>
            <input
              type="text"
              value={formData.courtName}
              onChange={(e) => setFormData({...formData, courtName: e.target.value})}
              className={`w-full bg-slate-900 border ${errors.courtName ? 'border-red-500' : 'border-gray-700'} rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 ${errors.courtName ? 'focus:ring-red-500' : 'focus:ring-blue-500'} transition-all text-white shadow-inner`}
              placeholder="Full Court Address"
              disabled={isSubmitting}
            />
            {errors.courtName && <span className="text-[9px] font-black uppercase tracking-widest text-red-500 ml-1">{errors.courtName}</span>}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Session Date *</label>
              <input
                type="date"
                value={formData.nextHearingDate}
                onChange={(e) => setFormData({...formData, nextHearingDate: e.target.value})}
                className={`w-full bg-slate-900 border ${errors.nextHearingDate ? 'border-red-500' : 'border-gray-700'} rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 ${errors.nextHearingDate ? 'focus:ring-red-500' : 'focus:ring-blue-500'} transition-all text-white`}
                disabled={isSubmitting}
              />
              {errors.nextHearingDate && <span className="text-[9px] font-black uppercase tracking-widest text-red-500 ml-1">{errors.nextHearingDate}</span>}
            </div>
            
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 ml-1">Process Stage *</label>
              <select
                value={formData.stage}
                onChange={(e) => setFormData({...formData, stage: e.target.value})}
                className="w-full bg-slate-900 border border-gray-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer text-white"
                disabled={isSubmitting}
              >
                <option value="Filing">Filing</option>
                <option value="Evidence">Evidence</option>
                <option value="Arguments">Arguments</option>
                <option value="Order Reserved">Order Reserved</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-1.5">
            <div className="flex justify-between items-center ml-1">
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Case Strategy Notes</label>
              <span className="text-[10px] font-black tabular-nums text-gray-600">{formData.notes.length}/500</span>
            </div>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value.slice(0, 500)})}
              className="w-full bg-slate-900 border border-gray-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none text-white shadow-inner"
              rows={4}
              placeholder="Confidential summary..."
              disabled={isSubmitting}
            />
          </div>
          
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-[0.2em] text-[10px] py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-3"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Link in progress...</span>
                </>
              ) : (editingCase ? 'Commit Record Changes' : 'Initialize Case Entry')}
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

export default CaseForm;
