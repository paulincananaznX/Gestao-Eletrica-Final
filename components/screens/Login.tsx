import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NavigationProps } from '../../types';
import { Button } from '../ui/Button';
import { Zap, Loader2, Lock } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification } from 'firebase/auth';

export const Login: React.FC<NavigationProps> = ({ navigate }) => {
  const { } = useApp(); // user state now handled by AppContext globally
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  React.useEffect(() => {
    const savedEmail = localStorage.getItem('gestor_email');
    const savedPassword = localStorage.getItem('gestor_password');
    if (savedEmail && savedPassword) {
      setEmail(savedEmail);
      setPassword(savedPassword);
      setRememberMe(true);
    }
  }, []);

  // Simplified login: Email/Password for everyone (Admin and Electrician)
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (!user.emailVerified) {
        // Resend verification email
        try {
          await sendEmailVerification(user);
        } catch (emailErr) {
          console.log("Resend verification limited or failed", emailErr);
        }
        setError('Esse email precisa de verificação, verifique sua caixa de entrada.');
        // Force sign out so they can't access authenticated routes
        // (Though existing logic just halted navigation, explicit sign out is cleaner)
        await auth.signOut();
      } else {
        // Fetch role from Firestore to decide navigation
        // We import these dynamically or assume they are available from firebase/firestore
        const { doc, getDoc, getFirestore } = await import('firebase/firestore');
        const { db } = await import('../../lib/firebase');

        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);

        let targetScreen = 'ElectricianDashboard';

        if (userDoc.exists()) {
          const userData = userDoc.data();
          if (userData.role === 'ADMIN' || userData.role === 'MASTER') {
            targetScreen = 'AdminDashboard';
          }
        } else if (email.includes('admin')) {
          // Fallback for legacy admin email
          targetScreen = 'AdminDashboard';
        }

        if (rememberMe) {
          localStorage.setItem('gestor_email', email);
          localStorage.setItem('gestor_password', password);
        } else {
          localStorage.removeItem('gestor_email');
          localStorage.removeItem('gestor_password');
        }

        navigate(targetScreen as any);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('E-mail ou senha incorretos.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Muitas tentativas. Tente novamente mais tarde.');
      } else {
        setError('Erro ao fazer login.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Digite seu e-mail para recuperar a senha.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      alert(`Um e-mail de redefinição de senha foi enviado para ${email}`);
    } catch (err: any) {
      if (err.code === 'auth/user-not-found') {
        setError('E-mail não encontrado.');
      } else {
        setError('Erro ao enviar e-mail de recuperação.');
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 space-y-8 animate-fade-in text-notion-text dark:text-notion-textDark">
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-notion-card dark:bg-notion-cardDark rounded-xl flex items-center justify-center mx-auto shadow-sm border border-notion-border dark:border-notion-borderDark">
          <Zap size={32} className="text-notion-text dark:text-notion-textDark" />
        </div>
        <h1 className="text-2xl font-semibold">
          Gestor Elétrico
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Acesso ao Sistema
        </p>
      </div>

      <div className="w-full max-w-sm bg-white dark:bg-notion-cardDark border border-notion-border dark:border-notion-borderDark rounded-md shadow-sm p-4">
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500 uppercase">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-notion-card dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm text-notion-text dark:text-notion-textDark focus:ring-1 focus:ring-notion-blue outline-none transition-shadow"
              placeholder="seu.email@exemplo.com"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500 uppercase">Senha</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-notion-card dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm text-notion-text dark:text-notion-textDark focus:ring-1 focus:ring-notion-blue outline-none transition-shadow"
              placeholder="******"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-gray-300 dark:border-notion-borderDark text-notion-blue focus:ring-notion-blue"
            />
            <label htmlFor="remember" className="text-xs text-gray-500 cursor-pointer select-none">Lembrar minhas credenciais</label>
          </div>

          {error && (
            <div className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs rounded border border-red-100 dark:border-red-900/30">
              {error}
            </div>
          )}

          <Button type="submit" fullWidth disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" /> Entrando...
              </span>
            ) : (
              'Entrar'
            )}
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-100 dark:border-white/5 text-center">
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-xs text-notion-blue hover:underline"
          >
            Esqueci minha senha
          </button>
        </div>
      </div>

      <div className="text-xs text-gray-400 text-center max-w-xs">
        <p>
          <Lock size={12} className="inline mr-1" />
          Acesso seguro via Firebase
        </p>
      </div>
    </div>
  );
};