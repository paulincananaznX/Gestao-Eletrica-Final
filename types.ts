export enum UserRole {
  ADMIN = 'ADMIN',
  ELECTRICIAN = 'ELECTRICIAN'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  password?: string; // Only for simulation, mostly hardcoded
}

export interface ChecklistStep {
  id: string;
  label: string;
  completed: boolean;
  photoUrl?: string; // Base64 data
}

export interface Obra {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}

export enum TaskStatus {
  PENDING = 'Pendente',
  IN_PROGRESS = 'Em Andamento',
  WAITING_APPROVAL = 'Aguardando Aprovação',
  REJECTED = 'Reprovado',
  COMPLETED = 'Concluído',
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  date: string;
  assigneeId: string | null;
  checklist: ChecklistStep[];
  steps: ChecklistStep[]; // Alias for checklist to support both namings if needed or migration
  photos: string[]; // URLs of photos
  feedback?: string;
  obraId?: string; // Tasks now belong to an Obra
  startDate?: string;
  endDate?: string;
  rejectionReason?: string;
} // Keep creation date for reference

export type ScreenName = 'Login' | 'AdminDashboard' | 'ElectricianDashboard' | 'TaskDetail' | 'CreateObra' | 'Register' | 'Verification';

export interface NavigationProps {
  navigate: (screen: ScreenName, params?: any) => void;
  currentScreen: ScreenName;
  params?: any;
}