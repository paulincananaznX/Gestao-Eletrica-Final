import React, { useState } from 'react';
import { NavigationProps } from '../../types';
import { Button } from '../ui/Button';
import { Mail, ArrowLeft, Loader2, Lock } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from 'firebase/auth';

export const Register: React.FC<NavigationProps> = ({ navigate }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            // Update display name
            await updateProfile(userCredential.user, { displayName: name });

            // Send verification email
            await sendEmailVerification(userCredential.user);

            // Navigate to Verification screen (link sent info)
            navigate('Verification', { email });
        } catch (err: any) {
            console.log(err.code);
            if (err.code === 'auth/email-already-in-use') {
                setError('Este e-mail já está em uso.');
            } else if (err.code === 'auth/weak-password') {
                setError('A senha deve ter pelo menos 6 caracteres.');
            } else {
                setError(err.message || 'Falha ao criar conta.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-[80vh] px-4 animate-fade-in relative">
            <button
                onClick={() => navigate('Login')}
                className="absolute top-0 left-4 p-2 -ml-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
                <ArrowLeft size={20} />
            </button>

            <div className="flex-1 flex flex-col items-center justify-center space-y-8 mt-12">
                <div className="text-center space-y-2">
                    <div className="w-12 h-12 bg-notion-blue/10 rounded-full flex items-center justify-center mx-auto text-notion-blue">
                        <Mail size={24} />
                    </div>
                    <h1 className="text-xl font-semibold text-notion-text dark:text-notion-textDark">
                        Criar Conta
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-[250px] mx-auto">
                        Preencha os dados abaixo para se cadastrar.
                    </p>
                </div>

                <div className="w-full max-w-sm bg-white dark:bg-notion-cardDark border border-notion-border dark:border-notion-borderDark rounded-md shadow-sm p-4">
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-gray-500 uppercase">Nome</label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-3 py-2 bg-notion-card dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm text-notion-text dark:text-notion-textDark focus:ring-1 focus:ring-notion-blue outline-none transition-shadow"
                                placeholder="Seu Nome"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-medium text-gray-500 uppercase">E-mail</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3 py-2 bg-notion-card dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm text-notion-text dark:text-notion-textDark focus:ring-1 focus:ring-notion-blue outline-none transition-shadow"
                                placeholder="seu.email@empresa.com"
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

                        {error && (
                            <div className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs rounded border border-red-100 dark:border-red-900/30">
                                {error}
                            </div>
                        )}

                        <Button type="submit" fullWidth disabled={loading}>
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 size={16} className="animate-spin" /> Processando...
                                </span>
                            ) : (
                                'Criar Conta'
                            )}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};
