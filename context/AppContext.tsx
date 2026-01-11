import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, Task, UserRole, TaskStatus, Obra } from '../types';
import { INITIAL_TASKS, INITIAL_USERS } from '../utils/mockData';

interface AppContextType {
  currentUser: User | null;
  users: User[];
  tasks: Task[];
  obras: Obra[];
  login: (id: string) => void;
  logout: () => void;
  addUser: (name: string, role: UserRole) => void;
  promoteUser: (userId: string) => void;
  addObra: (name: string, startDate: string, endDate: string) => void;
  addTask: (title: string, description: string, assigneeId: string | null, obraId: string | undefined, startDate: string | undefined, endDate: string | undefined, customSteps?: string[]) => void;
  assignTask: (taskId: string, userId: string) => void;
  updateTaskStep: (taskId: string, stepId: string, completed: boolean) => void;
  updateTaskStepPhoto: (taskId: string, stepId: string, photoUrl: string) => void;
  updateTaskFeedback: (taskId: string, feedback: string) => void;
  approveTask: (taskId: string) => void;
  rejectTask: (taskId: string, reason: string) => void;
  finalizeTask: (taskId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [obras, setObras] = useState<Obra[]>([
    { id: '1', name: 'Obra Exemplo 1', startDate: '2024-01-01', endDate: '2024-12-31' }
  ]);

  const login = (id: string) => {
    const user = users.find(u => u.id === id);
    if (user) setCurrentUser(user);
  };

  const logout = () => setCurrentUser(null);

  const addUser = (name: string, role: UserRole) => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      role
    };
    setUsers([...users, newUser]);
  };

  const promoteUser = (userId: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, role: UserRole.ADMIN } : u));
  };

  const addObra = (name: string, startDate: string, endDate: string) => {
    const newObra: Obra = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      startDate,
      endDate
    };
    setObras([...obras, newObra]);
  };

  const addTask = (title: string, description: string, assigneeId: string | null, obraId: string | undefined, startDate: string | undefined, endDate: string | undefined, customSteps?: string[]) => {
    // Use custom steps if provided and valid, otherwise use default
    const stepsLabels = customSteps && customSteps.length > 0
      ? customSteps
      : ['Inspeção inicial', 'Execução do serviço', 'Limpeza e acabamento'];

    const formattedSteps = stepsLabels.map((label, index) => ({
      id: `s-${Date.now()}-${index}`,
      label,
      completed: false
    }));

    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      description,
      status: TaskStatus.PENDING,
      date: new Date().toLocaleDateString('pt-BR'),
      assigneeId,
      checklist: formattedSteps,
      steps: formattedSteps,
      photos: [],
      obraId,
      startDate,
      endDate
    };
    setTasks([newTask, ...tasks]);
  };

  const assignTask = (taskId: string, userId: string) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, assigneeId: userId, status: TaskStatus.PENDING } : t));
  };

  const updateTaskStep = (taskId: string, stepId: string, completed: boolean) => {
    const currentTask = tasks.find(t => t.id === taskId);
    if (!currentTask) return;

    const newSteps = currentTask.steps.map(s => s.id === stepId ? { ...s, completed } : s);
    // Check overall status
    const allDone = newSteps.every(s => s.completed);
    const someDone = newSteps.some(s => s.completed);

    // Requirement Update: Do NOT auto-transition to WAITING_APPROVAL. Manual button required.
    // However, if we uncheck something, we might want to ensure it stays IN_PROGRESS or goes back to PENDING?
    // Actually, if it was REJECTED, and we edit, what happens?
    // Let's keep simpler logic: If it was PENDING and we started working (someDone), it goes to IN_PROGRESS.
    // It NEVER goes to WAITING_APPROVAL automatically anymore.

    let newStatus = currentTask.status;

    if (currentTask.status === TaskStatus.PENDING && someDone) {
      newStatus = TaskStatus.IN_PROGRESS;
    }
    // If it was REJECTED and we are fixing, we might want to change to IN_PROGRESS so Admin knows it's being worked on?
    // Or keep REJECTED until they finalize again? Usually keeping REJECTED until resubmission is fine, or switching to IN_PROGRESS.
    // Let's switch to IN_PROGRESS if we touch it after rejection to indicate activity.
    else if (currentTask.status === TaskStatus.REJECTED) {
      newStatus = TaskStatus.IN_PROGRESS;
    }

    // Note: We do NOT set WAITING_APPROVAL here.

    const updatedTask = { ...currentTask, steps: newSteps, checklist: newSteps, status: newStatus };
    setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
  };

  const finalizeTask = (taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: TaskStatus.WAITING_APPROVAL } : t));
  };

  const updateTaskStepPhoto = (taskId: string, stepId: string, photoUrl: string) => {
    const currentTask = tasks.find(t => t.id === taskId);
    if (!currentTask) return;

    const newSteps = currentTask.steps.map(step =>
      step.id === stepId ? { ...step, photoUrl } : step
    );

    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, steps: newSteps, checklist: newSteps } : t));
  };

  const updateTaskFeedback = (taskId: string, feedback: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, feedback } : t));
  };

  const approveTask = (taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: TaskStatus.COMPLETED } : t));
  };

  const rejectTask = (taskId: string, reason: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: TaskStatus.REJECTED, rejectionReason: reason } : t));
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      tasks,
      obras,
      login,
      logout,
      addUser,
      promoteUser,
      addObra,
      addTask,
      assignTask,
      updateTaskStep,
      finalizeTask,
      updateTaskStepPhoto,
      updateTaskFeedback,
      approveTask,
      rejectTask
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};