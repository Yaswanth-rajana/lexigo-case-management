export interface Case {
  _id: string;
  caseTitle: string;
  clientName: string;
  courtName: string;
  caseType: string;
  nextHearingDate: string;
  stage: 'Filing' | 'Evidence' | 'Arguments' | 'Order Reserved';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaseFormData {
  caseTitle: string;
  clientName: string;
  courtName: string;
  caseType: string;
  nextHearingDate: string;
  stage: string;
  notes: string;
}

export interface Task {
  _id: string;
  title: string;
  dueDate: string;
  ownerName: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Completed';
  caseId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFormData {
  title: string;
  dueDate: string;
  ownerName: string;
  priority: string;
  status: string;
}

export interface DashboardMetrics {
  totalCases: number;
  hearingsNext7Days: number;
  pendingTasks: number;
  completedTasks: number;
}