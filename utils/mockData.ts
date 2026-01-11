import { Task, TaskStatus, User, UserRole } from '../types';

export const INITIAL_USERS: User[] = [
  { id: '1', name: 'Admin Master', role: UserRole.ADMIN, password: 'admin' },
  { id: '2', name: 'João Silva', role: UserRole.ELECTRICIAN },
  { id: '3', name: 'Carlos Souza', role: UserRole.ELECTRICIAN },
  { id: '4', name: 'Maria Oliveira', role: UserRole.ELECTRICIAN },
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Instalação Residencial - Centro',
    description: 'Instalação completa de quadro de distribuição.',
    status: TaskStatus.IN_PROGRESS,
    assigneeId: '2',
    date: '2023-10-27',
    steps: [
      { id: 's1', label: 'Verificar ausência de tensão', completed: true },
      { id: 's2', label: 'Montar estrutura do quadro', completed: true },
      { id: 's3', label: 'Conectar disjuntores', completed: false },
      { id: 's4', label: 'Testar circuitos finais', completed: false },
    ],
  },
  {
    id: 't2',
    title: 'Manutenção Predial - Bloco B',
    description: 'Troca de luminárias do corredor.',
    status: TaskStatus.PENDING,
    assigneeId: '3',
    date: '2023-10-28',
    steps: [
      { id: 's1', label: 'Isolar área', completed: false },
      { id: 's2', label: 'Remover luminárias antigas', completed: false },
      { id: 's3', label: 'Instalar LED', completed: false },
    ],
  },
  {
    id: 't3',
    title: 'Vistoria Técnica - Loja 40',
    description: 'Avaliação de carga para ar condicionado.',
    status: TaskStatus.PENDING,
    assigneeId: null,
    date: '2023-10-29',
    steps: [
      { id: 's1', label: 'Medir tensão de entrada', completed: false },
      { id: 's2', label: 'Verificar bitola dos cabos', completed: false },
    ],
  },
];