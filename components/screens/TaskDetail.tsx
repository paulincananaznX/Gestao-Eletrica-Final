import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { NavigationProps, TaskStatus, UserRole } from '../../types';
import { ChevronLeft, Camera, CheckCircle2, User, Clock, AlertCircle, XCircle, Briefcase, Calendar, MessageSquare } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { compressImage } from '../../utils/imageHelper';

export const TaskDetail: React.FC<NavigationProps> = ({ navigate, params }) => {
  const { tasks, currentUser, updateTaskStep, updateTaskStepPhoto, updateTaskFeedback, approveTask, rejectTask, finalizeTask, obras } = useApp();

  const taskId = params?.taskId;
  const task = tasks.find(t => t.id === taskId);
  const obra = task?.obraId ? obras.find(o => o.id === task?.obraId) : undefined;

  const [feedback, setFeedback] = useState(task?.feedback || '');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // Custom Modal State
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    type?: 'default' | 'alert';
    primaryAction?: { label: string; onClick: () => void; variant?: 'primary' | 'danger' };
    secondaryAction?: { label: string; onClick: () => void };
  }>({ isOpen: false, title: '', description: '' });

  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  if (!task) return <div>Tarefa não encontrada</div>;

  const isAdmin = currentUser?.role === UserRole.ADMIN;
  const isAssignee = currentUser?.id === task.assigneeId;
  const isReadOnly = task.status === TaskStatus.COMPLETED || (!isAdmin && task.status === TaskStatus.WAITING_APPROVAL);

  const canEdit = !isReadOnly && (isAdmin || isAssignee || task.status === TaskStatus.REJECTED);

  const handleToggleStep = (stepId: string) => {
    // Modified: Allow toggling freely. No validation here.
    if (canEdit) {
      updateTaskStep(task.id, stepId, !task.steps.find(s => s.id === stepId)?.completed);
    }
  };

  const handleFinalizeTask = () => {
    // Validation Logic: Check if ALL steps have photos
    const allStepsHavePhotos = task.steps.every(s => s.photoUrl);

    if (!allStepsHavePhotos) {
      setModalConfig({
        isOpen: true,
        type: 'alert',
        title: 'Impossível Finalizar',
        description: 'Não é possível finalizar a tarefa. Você precisa adicionar fotos em todas as etapas antes de concluir.',
        primaryAction: { label: 'Entendi', onClick: () => setModalConfig({ ...modalConfig, isOpen: false }) }
      });
      return;
    }

    setModalConfig({
      isOpen: true,
      title: 'Confirmar Finalização',
      description: 'Tem certeza que deseja finalizar a tarefa e enviar para aprovação?',
      primaryAction: {
        label: 'Finalizar',
        onClick: () => {
          finalizeTask(task.id);
          setModalConfig({ ...modalConfig, isOpen: false });
          navigate(isAdmin ? 'AdminDashboard' : 'ElectricianDashboard');
        }
      },
      secondaryAction: {
        label: 'Cancelar',
        onClick: () => setModalConfig({ ...modalConfig, isOpen: false })
      }
    });
  };

  const handleApprove = () => {
    setModalConfig({
      isOpen: true,
      title: 'Aprovar Tarefa',
      description: 'Tem certeza que deseja aprovar e finalizar esta tarefa? Esta ação não pode ser desfeita.',
      primaryAction: {
        label: 'Aprovar e Finalizar',
        onClick: () => {
          approveTask(task.id);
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

  const handleRejectClick = () => {
    setShowRejectModal(true);
  };

  const confirmReject = () => {
    if (!rejectReason.trim()) {
      // Use custom modal for this too instead of alert
      setModalConfig({
        isOpen: true,
        type: 'alert',
        title: 'Campo Obrigatório',
        description: 'Por favor, informe o motivo da reprovação.',
        primaryAction: { label: 'OK', onClick: () => setModalConfig({ ...modalConfig, isOpen: false }) }
      });
      return;
    }
    rejectTask(task.id, rejectReason);
    setShowRejectModal(false);
    navigate('AdminDashboard');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, stepId: string) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const compressed = await compressImage(e.target.files[0]);
        updateTaskStepPhoto(task.id, stepId, compressed);
      } catch (err) {
        console.error("Error uploading photo", err);
        setModalConfig({
          isOpen: true,
          type: 'alert',
          title: 'Erro',
          description: 'Erro ao processar imagem. Tente novamente.',
          primaryAction: { label: 'OK', onClick: () => setModalConfig({ ...modalConfig, isOpen: false }) }
        });
      }
    }
  };

  const triggerFileInput = (stepId: string) => {
    if (fileInputRefs.current[stepId]) {
      fileInputRefs.current[stepId]?.click();
    }
  };

  return (
    <div className="relative pb-20">
      <div className="flex items-center gap-2 mb-4 cursor-pointer text-gray-500" onClick={() => navigate(isAdmin ? 'AdminDashboard' : 'ElectricianDashboard')}>
        <ChevronLeft size={20} />
        <span className="text-sm">Voltar</span>
      </div>

      {/* Rejection Alert */}
      {task.status === TaskStatus.REJECTED && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-4 mb-4">
          <div className="flex items-start gap-3">
            <XCircle size={20} className="text-red-600 dark:text-red-400 mt-0.5" />
            <div>
              <h4 className="font-bold text-red-700 dark:text-red-400 text-sm">Tarefa Reprovada</h4>
              <p className="text-sm text-red-600 dark:text-red-300 mt-1">{task.rejectionReason}</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider
             ${task.status === TaskStatus.COMPLETED ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
              task.status === TaskStatus.IN_PROGRESS ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                task.status === TaskStatus.WAITING_APPROVAL ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                  task.status === TaskStatus.REJECTED ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                    'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
            {task.status}
          </span>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Calendar size={12} /> {task.date}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-notion-text dark:text-notion-textDark mb-2">{task.title}</h1>

        {/* Obra & Dates */}
        <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
          {obra && (
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium">
              <Briefcase size={14} /> {obra.name}
            </div>
          )}
          {task.startDate && (
            <div className="flex items-center gap-1">Início: {new Date(task.startDate).toLocaleDateString()}</div>
          )}
          {task.endDate && (
            <div className="flex items-center gap-1">Fim: {new Date(task.endDate).toLocaleDateString()}</div>
          )}
        </div>

        <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed border-l-2 border-notion-border dark:border-notion-borderDark pl-3">
          {task.description}
        </p>
      </div>

      {/* Approval / Rejection Buttons for Admin */}
      {isAdmin && task.status === TaskStatus.WAITING_APPROVAL && (
        <div className="flex gap-3 mb-6">
          <Button onClick={handleApprove} variant="primary" className="bg-green-600 hover:bg-green-700 text-white flex-1">
            <CheckCircle2 size={16} className="mr-2" /> Aprovar
          </Button>
          <Button onClick={handleRejectClick} variant="primary" className="bg-red-600 hover:bg-red-700 text-white flex-1">
            <XCircle size={16} className="mr-2" /> Negar
          </Button>
        </div>
      )}

      {/* Checklist */}
      <div className="space-y-4 mb-8">
        <h3 className="font-bold text-notion-text dark:text-notion-textDark text-sm uppercase tracking-wide border-b border-gray-100 dark:border-gray-800 pb-2">
          Checklist de Execução
        </h3>
        {task.steps.map(step => (
          <div key={step.id} className="bg-white dark:bg-notion-cardDark border border-notion-border dark:border-notion-borderDark rounded-md p-3">
            <div className="flex items-start gap-3 mb-3">
              <div
                onClick={() => handleToggleStep(step.id)}
                className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors
                   ${step.completed
                    ? 'bg-blue-500 border-blue-500 text-white'
                    : 'border-gray-300 dark:border-gray-600 hover:border-blue-400'}`}
              >
                {step.completed && <CheckCircle2 size={14} />}
              </div>
              <span className={`text-sm ${step.completed ? 'text-gray-400 line-through' : 'text-notion-text dark:text-notion-textDark'}`}>
                {step.label}
              </span>
            </div>

            {/* Photo Upload - Restored UI */}
            <div className="pl-8">
              {step.photoUrl ? (
                <div className="relative group w-20 h-20">
                  <img src={step.photoUrl} alt="Evidência" className="w-full h-full object-cover rounded-md border border-gray-200 dark:border-gray-700" />
                  {canEdit && (
                    <div
                      onClick={() => triggerFileInput(step.id)}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-md transition-opacity cursor-pointer"
                    >
                      <Camera size={16} className="text-white" />
                    </div>
                  )}
                </div>
              ) : (
                // Restored Button Style (Simple Dashed)
                <div
                  onClick={() => canEdit && triggerFileInput(step.id)}
                  className={`flex items-center gap-2 text-xs border border-dashed border-gray-300 dark:border-gray-700 rounded px-3 py-2 w-full justify-center transition-colors
                        ${canEdit ? 'text-gray-400 hover:text-blue-500 cursor-pointer hover:border-blue-300' : 'text-gray-300 cursor-not-allowed'}`}
                >
                  <Camera size={14} /> Adicionar foto
                </div>
              )}
              <input
                type="file"
                ref={el => fileInputRefs.current[step.id] = el}
                className="hidden"
                accept="image/*"
                onChange={(e) => handleFileChange(e, step.id)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Feedback Section */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <MessageSquare size={14} /> Observações do Técnico
        </h3>
        <textarea
          readOnly={!canEdit}
          value={feedback}
          onChange={(e) => {
            setFeedback(e.target.value);
            updateTaskFeedback(task.id, e.target.value);
          }}
          placeholder={canEdit ? "Escreva observações importantes sobre o serviço..." : "Nenhum feedback registrado."}
          className="w-full h-32 px-3 py-2 text-sm bg-white dark:bg-notion-cardDark border border-notion-border dark:border-notion-borderDark rounded-md focus:outline-none focus:ring-1 focus:ring-notion-blue dark:text-notion-textDark resize-none"
        />
      </div>

      {/* Finalize Task Button */}
      {/* Show only for Electrician/Assignee and when task is not completed/waiting */}
      {canEdit && !isAdmin && (
        <div className="mb-8">
          <Button onClick={handleFinalizeTask} variant="primary" className="w-full bg-green-600 hover:bg-green-700 text-white py-3 font-semibold text-lg shadow-md">
            Finalizar Tarefa
          </Button>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-notion-cardDark rounded-lg shadow-lg w-full max-w-md p-6 border border-notion-border dark:border-notion-borderDark transform transition-all animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-bold text-notion-text dark:text-notion-textDark">Motivo da Reprovação</h3>
              <button onClick={() => setShowRejectModal(false)} className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300">
                <XCircle size={20} />
              </button>
            </div>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Descreva o motivo da reprovação para o eletricista..."
              className="w-full h-32 p-3 text-sm border border-notion-border dark:border-notion-borderDark rounded-md bg-gray-50 dark:bg-[#1f1f1f] focus:outline-none focus:ring-1 focus:ring-notion-blue resize-none mb-4 dark:text-notion-textDark"
            />
            <div className="flex justify-end gap-3">
              <Button onClick={() => setShowRejectModal(false)} variant="ghost" className="bg-gray-100 hover:bg-gray-200 dark:bg-transparent dark:hover:bg-white/10 text-notion-text dark:text-gray-300">Cancelar</Button>
              <Button onClick={confirmReject} variant="primary" className="bg-red-600 hover:bg-red-700 text-white">Confirmar Reprovação</Button>
            </div>
          </div>
        </div>
      )}

      {/* Global Alert/Confirm Modal */}
      <Modal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
        title={modalConfig.title}
        description={modalConfig.description}
        primaryAction={modalConfig.primaryAction}
        secondaryAction={modalConfig.secondaryAction}
        type={modalConfig.type}
      />

    </div>
  );
};