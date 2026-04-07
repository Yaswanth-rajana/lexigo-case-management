import { useState, useCallback } from 'react';
import api from '../api';
import type { DashboardMetrics } from '../types';

export const useDashboard = (showToast: (msg: string, type: 'success' | 'error') => void) => {
  const [dashboard, setDashboard] = useState<DashboardMetrics>({
    totalCases: 0,
    hearingsNext7Days: 0,
    pendingTasks: 0,
    completedTasks: 0
  });
  const [dashboardLoading, setDashboardLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    try {
      setDashboardLoading(true);
      const response = await api.get('/dashboard/summary');
      setDashboard(response.data);
    } catch (err: any) {
      if (!err.response) {
        showToast('Unable to connect to server', 'error');
      } else {
        showToast(err.response?.data?.error?.message || 'Failed to load dashboard metrics', 'error');
      }
    } finally {
      setDashboardLoading(false);
    }
  }, [showToast]);

  const refreshDashboard = useCallback(async () => {
    try {
      const response = await api.get('/dashboard/summary');
      setDashboard(response.data);
    } catch (err: any) {
      console.error('Failed to refresh dashboard:', err);
    }
  }, []);

  return {
    dashboard,
    dashboardLoading,
    fetchDashboard,
    refreshDashboard,
  };
};
