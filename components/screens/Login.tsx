import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NavigationProps, UserRole } from '../../types';
import { Button } from '../ui/Button';
import { Zap, User as UserIcon, Lock } from 'lucide-react';

export const Login: React.FC<NavigationProps> = ({ navigate }) => {
  const { users, login } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'admin' | 'electrician'>('admin');

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin') {
      const adminUser = users.find(u => u.role === UserRole.ADMIN);
      if (adminUser) {
        login(adminUser.id);
        navigate('AdminDashboard');
      }
    } else {
      setError('Credenciais inválidas (Tente: admin/admin)');
    }
  };

  const handleElectricianLogin = (userId: string) => {
    login(userId);
    navigate('ElectricianDashboard');
  };

  const electricians = users.filter(u => u.role === UserRole.ELECTRICIAN);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-notion-card dark:bg-notion-cardDark rounded-xl flex items-center justify-center mx-auto shadow-sm border border-notion-border dark:border-notion-borderDark">
          <Zap size={32} className="text-notion-text dark:text-notion-textDark" />
        </div>
        <h1 className="text-2xl font-semibold text-notion-text dark:text-notion-textDark">
          Gestor Elétrico
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Acesso ao Sistema
        </p>
      </div>

      <div className="w-full max-w-sm bg-white dark:bg-notion-cardDark border border-notion-border dark:border-notion-borderDark rounded-md shadow-sm p-1">
        <div className="grid grid-cols-2 gap-1 p-1 mb-4 bg-notion-card dark:bg-[#1f1f1f] rounded text-sm">
          <button
            onClick={() => { setTab('admin'); setError(''); }}
            className={`py-1.5 px-3 rounded flex items-center justify-center gap-2 transition-all ${tab === 'admin'
                ? 'bg-white dark:bg-notion-cardDark shadow-sm text-notion-text dark:text-notion-textDark'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}
          >
            <Lock size={14} /> Admin
          </button>
          <button
            onClick={() => { setTab('electrician'); setError(''); }}
            className={`py-1.5 px-3 rounded flex items-center justify-center gap-2 transition-all ${tab === 'electrician'
                ? 'bg-white dark:bg-notion-cardDark shadow-sm text-notion-text dark:text-notion-textDark'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}
          >
            <UserIcon size={14} /> Eletricista
          </button>
        </div>

        <div className="p-4">
          {tab === 'admin' ? (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 uppercase">Usuário</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 bg-notion-card dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm text-notion-text dark:text-notion-textDark focus:ring-1 focus:ring-notion-blue outline-none"
                  placeholder="admin"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 uppercase">Senha</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-notion-card dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm text-notion-text dark:text-notion-textDark focus:ring-1 focus:ring-notion-blue outline-none"
                  placeholder="admin"
                />
              </div>
              {error && <p className="text-xs text-notion-red">{error}</p>}
              <Button type="submit" fullWidth>Entrar</Button>
            </form>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-gray-500 mb-2">Selecione seu usuário:</p>
              {electricians.map(electrician => (
                <button
                  key={electrician.id}
                  onClick={() => handleElectricianLogin(electrician.id)}
                  className="w-full text-left px-4 py-3 bg-notion-card dark:bg-[#1f1f1f] hover:bg-gray-200 dark:hover:bg-[#3f3f3f] rounded-sm transition-colors flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-notion-blue/10 text-notion-blue flex items-center justify-center font-bold text-xs">
                    {electrician.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium text-notion-text dark:text-notion-textDark">
                    {electrician.name}
                  </span>
                </button>
              ))}
              {electricians.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">Nenhum eletricista cadastrado.</p>
              )}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-gray-100 dark:border-white/5 text-center">
            <button
              onClick={() => navigate('Register')}
              className="text-xs text-notion-blue hover:underline"
            >
              Não tem conta? Criar conta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};