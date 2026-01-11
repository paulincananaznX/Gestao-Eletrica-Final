import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NavigationProps, TaskStatus } from '../../types';
import { ChevronRight, CheckCircle2, Clock, Circle, AlertCircle } from 'lucide-react';

export const ElectricianDashboard: React.FC<NavigationProps> = ({ navigate }) => {
  const { currentUser, tasks } = useApp();
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'ALL'>('ALL');

  const myTasks = tasks.filter(t => t.assigneeId === currentUser?.id && t.status !== TaskStatus.COMPLETED); // Electricians usually focus on active tasks, but let's keep Completed in the filter view if they click it.

  // Actually, requirement says: "active list". Completed tasks usually vanish. But if they filter by Completed, they should probably see them.
  // Let's stick to the main list logic:
  // "Visibilidade: A tarefa deve continuar aparecendo na lista do eletricista enquanto estiver 'Aguardando Aprovação'."
  // "Somente após esse clique [Admin Approve] a tarefa é marcada como 'Concluída' e removida da lista ativa do eletricista."

  // So by default, show non-completed. But if they intentionally filter for Completed, show them? 
  // Requirement 1: "Dashboard para Eletricistas... Exiba apenas os cards: Pendentes, Em Andamento e Concluídos."
  // So they can see the count of completed.

  const allMyTasks = tasks.filter(t => t.assigneeId === currentUser?.id);

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETED: return <CheckCircle2 size={16} className="text-green-600" />;
      case TaskStatus.IN_PROGRESS: return <Clock size={16} className="text-blue-600" />;
      case TaskStatus.WAITING_APPROVAL: return <Clock size={16} className="text-yellow-600" />;
      case TaskStatus.REJECTED: return <AlertCircle size={16} className="text-red-600" />;
      default: return <Circle size={16} className="text-gray-400" />;
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETED: return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case TaskStatus.IN_PROGRESS: return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case TaskStatus.WAITING_APPROVAL: return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case TaskStatus.REJECTED: return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const getStatusCount = (status: TaskStatus) => allMyTasks.filter(t => t.status === status).length;

  // Filter Logic:
  // If ALL: Show Pending, In Progress, Waiting Approval, REJECTED. Hide Completed (unless specifically requested?)

  const filteredTasks = allMyTasks.filter(t => {
    if (filterStatus === 'ALL') {
      return t.status !== TaskStatus.COMPLETED;
    }
    return t.status === filterStatus;
  });

  const DashboardCard = ({ status, label, count, colorClass }: { status: TaskStatus, label: string, count: number, colorClass: string }) => (
    <div
      onClick={() => setFilterStatus(filterStatus === status ? 'ALL' : status)}
      className={`bg-white dark:bg-notion-cardDark p-4 rounded-md border shadow-sm cursor-pointer transition-all ${filterStatus === status
        ? 'border-blue-500 ring-1 ring-blue-500'
        : 'border-notion-border dark:border-notion-borderDark hover:border-gray-400 dark:hover:border-gray-500'
        }`}
    >
      <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">{label}</h4>
      <span className={`text-2xl font-bold ${colorClass}`}>{count}</span>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-notion-text dark:text-notion-textDark">Minhas Tarefas</h2>
        <p className="text-sm text-gray-500">Olá, {currentUser?.name}</p>
      </div>

      {/* Dashboard Cards for Electrician */}
      <div className="grid grid-cols-2 gap-3 mb-2">
        <DashboardCard status={TaskStatus.PENDING} label="Pendentes" count={getStatusCount(TaskStatus.PENDING)} colorClass="text-notion-text dark:text-notion-textDark" />
        <DashboardCard status={TaskStatus.REJECTED} label="Reprovado" count={getStatusCount(TaskStatus.REJECTED)} colorClass="text-red-600 dark:text-red-400" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <DashboardCard status={TaskStatus.IN_PROGRESS} label="Em Andamento" count={getStatusCount(TaskStatus.IN_PROGRESS)} colorClass="text-blue-600 dark:text-blue-400" />
        <DashboardCard status={TaskStatus.COMPLETED} label="Concluídos" count={getStatusCount(TaskStatus.COMPLETED)} colorClass="text-green-600 dark:text-green-400" />
      </div>

      <div className="space-y-3">
        {filterStatus !== 'ALL' && (
          <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded text-sm text-blue-700 dark:text-blue-300">
            <span>Filtrando por: <strong>{filterStatus}</strong></span>
            <button onClick={() => setFilterStatus('ALL')} className="text-xs underline">Limpar filtro</button>
          </div>
        )}

        {filteredTasks.length === 0 ? (
          <div className="text-center py-10 bg-notion-card dark:bg-notion-cardDark rounded border border-dashed border-gray-300 dark:border-gray-700">
            <p className="text-gray-400 text-sm">Nenhuma tarefa encontrada.</p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div
              key={task.id}
              onClick={() => navigate('TaskDetail', { taskId: task.id })}
              className="group bg-white dark:bg-notion-cardDark p-4 rounded-md border border-notion-border dark:border-notion-borderDark shadow-sm cursor-pointer hover:border-notion-blue/50 transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${getStatusColor(task.status)}`}>
                  {task.status}
                </span>
                <span className="text-[10px] text-gray-400">{task.date}</span>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-1">
                  {getStatusIcon(task.status)}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-notion-text dark:text-notion-textDark group-hover:text-notion-blue transition-colors">
                    {task.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded">
                        {task.steps.filter(s => s.completed).length}/{task.steps.length} passos
                      </span>
                    </div>
                    <ChevronRight size={16} className="text-gray-300 group-hover:text-notion-blue" />
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};