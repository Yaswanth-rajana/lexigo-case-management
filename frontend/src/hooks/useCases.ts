import { useState, useCallback } from 'react';
import api from '../api';
import type { Case, CaseFormData } from '../types';

export const useCases = (showToast: (msg: string, type: 'success' | 'error') => void) => {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCases = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/cases');
      setCases(response.data);
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error?.message || 'Failed to load cases';
      showToast(errorMsg, 'error');
      return [];
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const saveCase = async (formData: CaseFormData, editingCase?: Case | null) => {
    // Basic sanitization
    const sanitizedData = {
      ...formData,
      caseTitle: formData.caseTitle.trim(),
      clientName: formData.clientName.trim(),
      courtName: formData.courtName.trim(),
      caseType: formData.caseType.trim(),
    };

    setIsSubmitting(true);
    try {
      if (editingCase) {
        const response = await api.put(`/cases/${editingCase._id}`, sanitizedData);
        setCases(prev => prev.map(c => c._id === editingCase._id ? response.data : c));
        showToast('Case updated successfully', 'success');
      } else {
        const response = await api.post('/cases', sanitizedData);
        setCases(prev => [response.data, ...prev]);
        showToast('Case created successfully', 'success');
        return response.data;
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error?.message || 'Failed to save case';
      showToast(errorMsg, 'error');
    } finally {
      setIsSubmitting(false);
    }
    return null;
  };

  const deleteCase = async (id: string, role: string) => {
    if (role === 'Intern') return;
    
    // Using simple confirm for now, can be replaced with a modal later
    if (!window.confirm('Are you sure you want to delete this case? This will also delete all tasks.')) return;

    const originalCases = [...cases];
    setCases(prev => prev.filter(c => c._id !== id));
    setDeletingId(id);

    try {
      await api.delete(`/cases/${id}`);
      showToast('Case deleted successfully', 'success');
    } catch (err: any) {
      setCases(originalCases);
      const errorMsg = err.response?.data?.error?.message || 'Failed to delete case';
      showToast(errorMsg, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return {
    cases,
    setCases,
    loading,
    isSubmitting,
    deletingId,
    fetchCases,
    saveCase,
    deleteCase,
  };
};
