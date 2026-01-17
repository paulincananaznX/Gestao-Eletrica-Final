export enum UserRole {
  MASTER = 'MASTER',
  ADMIN = 'ADMIN',
  ELECTRICIAN = 'ELECTRICIAN'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
  verified?: boolean;
  password?: string; // Only for simulation, mostly hardcoded
}

export interface ChecklistStep {
  id: string;
  label: string;
  completed: boolean;
  photoUrl?: string; // Legacy/Primary photo
  photoUrls?: string[]; // Array of photos for multiple uploads
}

export interface Obra {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  creatorId?: string; // ID of the Admin/Master who created it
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
  photos: string[]; // URLs of photos (Legacy task-level photos?) - keeping for compatibility
  feedback?: string;
  obraId?: string; // Tasks now belong to an Obra
  startDate?: string;
  endDate?: string;
  rejectionReason?: string;
  creatorId?: string; // ID of the Admin/Master who created it
} // Keep creation date for reference

export type ScreenName = 'Login' | 'AdminDashboard' | 'ElectricianDashboard' | 'TaskDetail' | 'CreateObra' | 'Register' | 'Verification' | 'ObraDetail';

export interface NavigationProps {
  navigate: (screen: ScreenName, params?: any) => void;
  currentScreen: ScreenName;
  params?: any;
}