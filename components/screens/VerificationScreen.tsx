import React, { useState } from 'react';
import { NavigationProps } from '../../types';
import { Button } from '../ui/Button';
import { ShieldCheck, ArrowLeft, Loader2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const VerificationScreen: React.FC<NavigationProps> = ({ navigate, params }) => {
    const { login } = useApp();
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const email = params?.email || '';

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        if (code.length < 6) {
            setError('O código deve ter 6 dígitos.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Ajuste a URL conforme seu ambiente
            const response = await fetch('http://localhost:8000/backend/verify_code.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, token: code }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Código inválido ou expirado.');
            }

            // Sucesso!
            // Se o backend retornar dados do usuário, poderíamos usar aqui.
            // Assumindo que o login espera um ID (simulação atual do AppContext),
            // mas num fluxo real JWT, salvaríamos o token.

            // Exibindo alerta nativo ou modal customizado se preferir
            // alert('Conta verificada com sucesso!'); 

            // Como o AppContext usa um mock de users, vamos simular o login se o user já existir na lista mockada,
            // ou apenas redirecionar para Login para o admin aprovar (se fosse o caso).
            // Para este MVP com backend real, vamos redirecionar para o Login.

            navigate('Login');

        } catch (err: any) {
            setError(err.message || 'Falha na verificação');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-[80vh] px-4 animate-fade-in relative">
            <button
                onClick={() => navigate('Register')}
                className="absolute top-0 left-4 p-2 -ml-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
                <ArrowLeft size={20} />
            </button>

            <div className="flex-1 flex flex-col items-center justify-center space-y-8 mt-12">
                <div className="text-center space-y-2">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto text-green-600 dark:text-green-400">
                        <ShieldCheck size={24} />
                    </div>
                    <h1 className="text-xl font-semibold text-notion-text dark:text-notion-textDark">
                        Verificação
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-[250px] mx-auto">
                        Insira o código de 6 dígitos enviado para <strong>{email}</strong>
                    </p>
                </div>

                <div className="w-full max-w-sm bg-white dark:bg-notion-cardDark border border-notion-border dark:border-notion-borderDark rounded-md shadow-sm p-4">
                    <form onSubmit={handleVerify} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-gray-500 uppercase">Código de Verificação</label>
                            <input
                                type="text"
                                maxLength={6}
                                value={code}
                                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                                className="w-full px-3 py-2 bg-notion-card dark:bg-[#1f1f1f] border border-notion-border dark:border-notion-borderDark rounded-sm text-notion-text dark:text-notion-textDark focus:ring-1 focus:ring-green-500 outline-none text-center tracking-[0.5em] font-mono text-lg"
                                placeholder="000000"
                            />
                        </div>

                        {error && (
                            <div className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs rounded border border-red-100 dark:border-red-900/30 text-center">
                                {error}
                            </div>
                        )}

                        <Button type="submit" fullWidth disabled={loading || code.length < 6}>
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 size={16} className="animate-spin" /> Verificando...
                                </span>
                            ) : (
                                'Confirmar Código'
                            )}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};
