import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NavigationProps, UserRole, TaskStatus } from '../../types';
import { ChevronLeft, Calendar, Trash2, ClipboardList, ChevronRight, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export const ObraDetail: React.FC<NavigationProps> = ({ navigate, params }) => {
    const { obras, tasks, users, deleteObra, currentUser } = useApp();
    const obraId = params?.obraId;
    const obra = obras.find(o => o.id === obraId);

    // Modal State
    const [modalConfig, setModalConfig] = useState<{
        isOpen: boolean;
        title: string;
        description: string;
        primaryAction?: { label: string; onClick: () => void; variant?: 'primary' | 'danger' };
        secondaryAction?: { label: string; onClick: () => void };
    }>({ isOpen: false, title: '', description: '' });

    if (!obra) return <div className="p-4">Obra não encontrada</div>;

    const obraTasks = tasks.filter(t => t.obraId === obra.id);

    // Permission Check for Deletion
    const canDelete = currentUser?.role === UserRole.MASTER || (currentUser?.role === UserRole.ADMIN && obra.creatorId === currentUser.id);

    const handleDelete = () => {
        setModalConfig({
            isOpen: true,
            title: 'Excluir Obra',
            description: `Tem certeza que deseja excluir a obra "${obra.name}"? Isso não excluirá as tarefas vinculadas, mas elas ficarão sem obra associada.`,
            primaryAction: {
                label: 'Excluir',
                variant: 'danger',
                onClick: async () => {
                    await deleteObra(obra.id);
                    setModalConfig({ ...modalConfig, isOpen: false });
                    navigate('AdminDashboard');
                }
            },
            secondaryAction: {
                label: 'Cancelar',
                onClick: () => setModalConfig({ ...modalConfig, isOpen: false })
            }
        });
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

    return (
        <div className="pb-20">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 cursor-pointer text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors" onClick={() => navigate('AdminDashboard')}>
                    <ChevronLeft size={20} />
                    <span className="text-sm">Voltar</span>
                </div>

                {canDelete && (
                    <button
                        onClick={handleDelete}
                        className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-full transition-colors"
                        title="Excluir Obra"
                    >
                        <Trash2 size={18} />
                    </button>
                )}
            </div>

            <div className="bg-white dark:bg-notion-cardDark p-6 rounded-lg border border-notion-border dark:border-notion-borderDark shadow-sm mb-6">
                <h1 className="text-2xl font-bold text-notion-text dark:text-notion-textDark mb-4">{obra.name}</h1>

                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex flex-col gap-1">
                        <span className="text-gray-500 text-xs uppercase font-semibold">Início</span>
                        <div className="flex items-center gap-2 text-notion-text dark:text-notion-textDark">
                            <Calendar size={14} className="text-blue-500" />
                            {new Date(obra.startDate).toLocaleDateString()}
                        </div>
                    </div>
                    <div className="flex flex-col gap-1">
                        <span className="text-gray-500 text-xs uppercase font-semibold">Conclusão Prevista</span>
                        <div className="flex items-center gap-2 text-notion-text dark:text-notion-textDark">
                            <Calendar size={14} className="text-blue-500" />
                            {new Date(obra.endDate).toLocaleDateString()}
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <ClipboardList size={16} /> Tarefas Vinculadas ({obraTasks.length})
                    </h3>
                </div>

                {obraTasks.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 dark:bg-notion-cardDark/50 rounded-lg border border-dashed border-gray-200 dark:border-gray-700">
                        <p className="text-sm text-gray-500">Nenhuma tarefa vinculada a esta obra.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {obraTasks.map(task => {
                            const assignee = users.find(u => u.id === task.assigneeId);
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
                                    <h4 className="font-medium text-notion-text dark:text-notion-textDark mb-1">{task.title}</h4>

                                    <div className="flex justify-between items-center text-xs border-t border-gray-100 dark:border-gray-700 pt-2 mt-2">
                                        <span className="text-gray-500">
                                            Técnico: <span className="font-medium text-notion-text dark:text-notion-textDark">{assignee ? assignee.name : 'Não atribuído'}</span>
                                        </span>
                                        <ChevronRight size={14} className="text-gray-400" />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <Modal
                isOpen={modalConfig.isOpen}
                onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
                title={modalConfig.title}
                description={modalConfig.description}
                primaryAction={modalConfig.primaryAction}
                secondaryAction={modalConfig.secondaryAction}
            />
        </div>
    );
};
