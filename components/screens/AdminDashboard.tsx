import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NavigationProps, UserRole, TaskStatus } from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Users, ClipboardList, Plus, TrendingUp, TrendingDown, ChevronRight, ListChecks, Briefcase, Calendar } from 'lucide-react';

export const AdminDashboard: React.FC<NavigationProps> = ({ navigate }) => {
  const { users, tasks, obras, addUser, promoteUser, demoteUser, addTask, currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'obras' | 'tasks' | 'users'>('dashboard');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'ALL'>('ALL');

  // Modal State
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    primaryAction?: { label: string; onClick: () => void };
  }>({ isOpen: false, title: '', description: '' });

  // New User State
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');

  // New Task State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskObra, setNewTaskObra] = useState('');
  const [newTaskStartDate, setNewTaskStartDate] = useState('');
  const [newTaskEndDate, setNewTaskEndDate] = useState('');

  // Dynamic Steps State: Starts with one empty step
  const [newSteps, setNewSteps] = useState<string[]>(['']);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail || !newUserPassword) return;
    addUser(newUserName, newUserEmail, UserRole.ELECTRICIAN, newUserPassword);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('');
  };

  const handleStepChange = (index: number, value: string) => {
    const updatedSteps = [...newSteps];
    updatedSteps[index] = value;

    // If the user is typing in the last field and it's not empty, add a new empty field
    if (index === updatedSteps.length - 1 && value.trim() !== '') {
      updatedSteps.push('');
    }

    setNewSteps(updatedSteps);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;

    // Validation: Dates are mandatory
    if (!newTaskStartDate || !newTaskEndDate) {
      alert("Erro: É obrigatório informar as datas de início e conclusão.");
      return;
    }

    // Filter out empty steps before creating the task
    const validSteps = newSteps.filter(step => step.trim() !== '');

    addTask(
      newTaskTitle,
      newTaskDesc,
      newTaskAssignee || null,
      newTaskObra || undefined,
      newTaskStartDate || undefined,
      newTaskEndDate || undefined,
      validSteps
    );

    // Reset form
    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskAssignee('');
    setNewTaskObra('');
    setNewTaskStartDate('');
    setNewTaskEndDate('');
    setNewSteps(['']); // Reset steps to one empty field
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

  const getStatusCount = (status: TaskStatus) => tasks.filter(t => t.status === status).length;

  const filteredTasks = tasks.filter(t => filterStatus === 'ALL' || t.status === filterStatus);

  const DashboardCard = ({ status, label, count, colorClass }: { status?: TaskStatus, label: string, count: number, colorClass: string }) => (
    <div
      onClick={() => {
        if (status) {
          setFilterStatus(filterStatus === status ? 'ALL' : status);
          setActiveTab('tasks');
        }
      }}
      className={`bg-white dark:bg-notion-cardDark p-4 rounded-md border shadow-sm cursor-pointer transition-all ${(status && filterStatus === status)
        ? 'border-blue-500 ring-1 ring-blue-500'
        : 'border-notion-border dark:border-notion-borderDark hover:border-gray-400 dark:hover:border-gray-500'
        }`}
    >
      <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">{label}</h4>
      <span className={`text-2xl font-bold ${colorClass}`}>{count}</span>
    </div>
  );

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-notion-text dark:text-notion-textDark">Painel Administrativo</h2>
        <p className="text-sm text-gray-500">Gestão de Equipe e Serviços</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-notion-border dark:border-notion-borderDark overflow-x-auto">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`pb-2 px-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'dashboard'
            ? 'border-notion-text dark:border-white text-notion-text dark:text-white'
            : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
        >
          <div className="flex items-center gap-2">
            <TrendingUp size={16} /> Resumo
          </div>
        </button>
        <button
          onClick={() => setActiveTab('obras')}
          className={`pb-2 px-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'obras'
            ? 'border-notion-text dark:border-white text-notion-text dark:text-white'
            : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
        >
          <div className="flex items-center gap-2">
            <Briefcase size={16} /> Obras
          </div>
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`pb-2 px-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'tasks'
            ? 'border-notion-text dark:border-white text-notion-text dark:text-white'
            : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
        >
          <div className="flex items-center gap-2">
            <ClipboardList size={16} /> Serviços
          </div>
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-2 px-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'users'
            ? 'border-notion-text dark:border-white text-notion-text dark:text-white'
            : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
        >
          <div className="flex items-center gap-2">
            <Users size={16} /> Equipe
          </div>
        </button>      </div>

      {/* Content */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-2 gap-4">
          <DashboardCard status={TaskStatus.PENDING} label="Pendentes" count={getStatusCount(TaskStatus.PENDING)} colorClass="text-notion-text dark:text-notion-textDark" />
          <DashboardCard status={TaskStatus.IN_PROGRESS} label="Em Andamento" count={getStatusCount(TaskStatus.IN_PROGRESS)} colorClass="text-blue-600 dark:text-blue-400" />
          <DashboardCard status={TaskStatus.WAITING_APPROVAL} label="Aprovação" count={getStatusCount(TaskStatus.WAITING_APPROVAL)} colorClass="text-yellow-600 dark:text-yellow-400" />
          <DashboardCard status={TaskStatus.REJECTED} label="Reprovado" count={getStatusCount(TaskStatus.REJECTED)} colorClass="text-red-600 dark:text-red-400" />
          <DashboardCard status={TaskStatus.COMPLETED} label="Concluídos" count={getStatusCount(TaskStatus.COMPLETED)} colorClass="text-green-600 dark:text-green-400" />
        </div>
      )}

      {activeTab === 'obras' && (
        <div className="space-y-4">
          <Button onClick={() => navigate('CreateObra')} variant="primary" className="w-full">
            <Plus size={16} className="mr-2" /> Nova Obra
          </Button>
          <div className="space-y-3">
            {obras.map(obra => (
              <div
                key={obra.id}
                onClick={() => navigate('ObraDetail', { obraId: obra.id })}
                className="bg-white dark:bg-notion-cardDark p-4 rounded-md border border-notion-border dark:border-notion-borderDark shadow-sm cursor-pointer hover:bg-gray-50 dark:hover:bg-[#3f3f3f] transition-colors"
              >
                <h4 className="font-medium text-notion-text dark:text-notion-textDark mb-1">{obra.name}</h4>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Calendar size={12} /> Início: {new Date(obra.startDate).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><Calendar size={12} /> Fim: {new Date(obra.endDate).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className="space-y-6">

          {filterStatus !== 'ALL' && (
            <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded text-sm text-blue-700 dark:text-blue-300">
              <span>Filtrando por: <strong>{filterStatus}</strong></span>
              <button onClick={() => setFilterStatus('ALL')} className="text-xs underline">Limpar filtro</button>
            </div>
          )}

          {/* New Task Form - Only show if not filtering or show anyway? Requirement says filter list below. Keeping valid for new task creation always. */}
          <div className="bg-notion-card dark:bg-notion-cardDark p-4 rounded-md border border-notion-border dark:border-notion-borderDark">
            <h3 className="text-sm font-semibold mb-3 text-notion-text dark:text-notion-textDark">Criar Nova Ordem de Serviço</h3>
            <form onSubmit={handleAddTask} className="space-y-3">
              <input
                type="text"
                placeholder="Título do serviço"
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark"
              />
              <textarea
                placeholder="Descrição técnica"
                value={newTaskDesc}
                onChange={e => setNewTaskDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark resize-none h-20"
              />

              <div className="grid grid-cols-1 gap-3">
                <select
                  value={newTaskObra}
                  onChange={e => setNewTaskObra(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark"
                >
                  <option value="">Selecione uma Obra (Opcional)</option>
                  {obras.map(o => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>

                <select
                  value={newTaskAssignee}
                  onChange={e => setNewTaskAssignee(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark"
                >
                  <option value="">Selecione um técnico (opcional)</option>
                  {users.filter(u => u.role === UserRole.ELECTRICIAN).map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    title="Data de Início"
                    value={newTaskStartDate}
                    onChange={e => setNewTaskStartDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark text-gray-500"
                  />
                  <input
                    type="date"
                    title="Data de Conclusão"
                    value={newTaskEndDate}
                    onChange={e => setNewTaskEndDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark text-gray-500"
                  />
                </div>
              </div>

              {/* Dynamic Steps Input */}
              <div className="space-y-2 pt-2 pb-2">
                <label className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-1">
                  <ListChecks size={12} /> Checklist
                </label>
                {newSteps.map((step, index) => (
                  <input
                    key={index}
                    type="text"
                    placeholder={`Passo ${index + 1}`}
                    value={step}
                    onChange={(e) => handleStepChange(index, e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark placeholder-gray-400"
                  />
                ))}
              </div>

              <Button type="submit" variant="primary" disabled={!newTaskTitle} className="w-full">
                <Plus size={16} className="mr-2" /> Criar OS
              </Button>
            </form>
          </div>

          {/* Task List */}
          <div className="space-y-3">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">Nenhuma tarefa encontrada com este filtro.</div>
            ) : (
              filteredTasks.map(task => {
                const assignee = users.find(u => u.id === task.assigneeId);
                const obra = obras.find(o => o.id === task.obraId);
                return (
                  <div
                    key={task.id}
                    onClick={() => navigate('TaskDetail', { taskId: task.id })}
                    className="bg-white dark:bg-notion-cardDark p-4 rounded-md border border-notion-border dark:border-notion-borderDark shadow-sm cursor-pointer hover:bg-gray-50 dark:hover:bg-[#3f3f3f] transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                        {task.status}
                      </span>
                      <span className="text-xs text-gray-400">{task.date}</span>
                    </div>
                    {obra && <span className="text-xs text-blue-500 font-medium mb-1 block">{obra.name}</span>}
                    <h4 className="font-medium text-notion-text dark:text-notion-textDark mb-1">{task.title}</h4>
                    <p className="text-xs text-gray-500 line-clamp-2 mb-3">{task.description}</p>

                    <div className="flex justify-between items-center text-xs border-t border-gray-100 dark:border-gray-700 pt-2">
                      <span className="text-gray-500">
                        Técnico: <span className="font-medium text-notion-text dark:text-notion-textDark">{assignee ? assignee.name : 'Não atribuído'}</span>
                      </span>
                      <ChevronRight size={14} className="text-gray-400" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Add User - Only MASTER can add? Spec didn't say, but assumably yes or both. Keeping for both for now or restricted? 
             Request said: "Admin (Comum): ... EXCETO visualizar a lista de usuários para promover outros funcionários ou alterar cargos."
             WAIT. The prompt said: "Admin (Comum): ... EXCETO visualizar a lista de usuários para promover outros funcionários ou alterar cargos."
             
             Actually, reading the new prompt: "a aba equipe deve aparecer tambem pro adm comum, ele so nao deve conseguir promover ninguem"
             So Admin CAN see the list, but CANNOT promote.
             
             What about Adding users? "Gestão de usuários" usually implies creating too. 
             If Admin Common can "gerir obras, criar tarefas...", usually they can create users too in this context? 
             The prompt specifically restricts "Promover a Administrador".
             I will hide the Add User input for non-MASTER to be safe, or just the promote button?
             "garantindo que apenas o Master possa gerir cargos". Adding a user defaults to Electrician. 
             I'll let Admins add Electricians, but only Master promote.
          */}
          {/* Add User Form - Styled like "Nova Obra" button triggers or simply a blue button action */}
          {/* Add User Form - Styled like "Nova Obra" button triggers or simply a blue button action */}
          {currentUser?.role === UserRole.MASTER && (
            <div className="bg-white dark:bg-notion-cardDark p-4 rounded-md border border-notion-border dark:border-notion-borderDark shadow-sm space-y-3">
              <h4 className="text-sm font-medium text-notion-text dark:text-notion-textDark">Adicionar Novo Técnico</h4>
              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Nome"
                  value={newUserName}
                  onChange={e => setNewUserName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-[#1f1f1f] border border-gray-200 dark:border-notion-borderDark rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark"
                />
                <input
                  type="email"
                  placeholder="E-mail"
                  value={newUserEmail}
                  onChange={e => setNewUserEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-[#1f1f1f] border border-gray-200 dark:border-notion-borderDark rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark"
                />
                <input
                  type="password"
                  placeholder="Senha (mínimo 6 caracteres)"
                  value={newUserPassword}
                  onChange={e => setNewUserPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-[#1f1f1f] border border-gray-200 dark:border-notion-borderDark rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark"
                />
                <Button onClick={handleAddUser} disabled={!newUserName || !newUserEmail || !newUserPassword} variant="primary" className="w-full">
                  <Plus size={16} className="mr-2" /> Adicionar Técnico
                </Button>
              </div>
            </div>
          )}

          {/* User List */}
          <div className="space-y-2">
            {users.map(user => (
              <div key={user.id} className="flex items-center justify-between p-3 bg-white dark:bg-notion-cardDark border border-notion-border dark:border-notion-borderDark rounded-md shadow-sm">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${user.role === UserRole.ADMIN
                    ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30'
                    : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
                    }`}>
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-notion-text dark:text-notion-textDark">{user.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{user.role.toLowerCase()}</p>
                  </div>
                </div>

                {user.role === UserRole.ELECTRICIAN && currentUser?.role === UserRole.MASTER && (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setModalConfig({
                        isOpen: true,
                        title: 'Promover a Administrador',
                        description: `Você tem certeza que deseja promover ${user.name} a Administrador? Ele terá acesso total à gestão de obras e serviços.`,
                        primaryAction: {
                          label: 'Sim, Promover',
                          onClick: () => {
                            promoteUser(user.id);
                            setModalConfig({ ...modalConfig, isOpen: false });
                          }
                        }
                      });
                    }}
                    className="text-xs h-8 px-2"
                    title="Promover a Admin"
                  >
                    <TrendingUp size={14} className="mr-1" /> Promover
                  </Button>
                )}

                {user.role === UserRole.ADMIN && currentUser?.role === UserRole.MASTER && (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setModalConfig({
                        isOpen: true,
                        title: 'Remover Permissões',
                        description: `Deseja remover as permissões administrativas de ${user.name}? Ele voltará a ser um Técnico comum.`,
                        primaryAction: {
                          label: 'Sim, Remover',
                          onClick: () => {
                            demoteUser(user.id);
                            setModalConfig({ ...modalConfig, isOpen: false });
                          }
                        }
                      });
                    }}
                    className="text-xs h-8 px-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Rebaixar para Técnico"
                  >
                    <TrendingDown size={14} className="mr-1" /> Rebaixar
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
        title={modalConfig.title}
        description={modalConfig.description}
        primaryAction={modalConfig.primaryAction}
        secondaryAction={{ label: 'Cancelar', onClick: () => setModalConfig({ ...modalConfig, isOpen: false }) }}
      />
    </div>
  );
};