import React from 'react';
import { NavigationProps } from '../../types';
import { Button } from '../ui/Button';
import { MailCheck, ArrowLeft } from 'lucide-react';

export const VerificationScreen: React.FC<NavigationProps> = ({ navigate, params }) => {
    const email = params?.email || '';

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
                        <MailCheck size={24} />
                    </div>
                    <h1 className="text-xl font-semibold text-notion-text dark:text-notion-textDark">
                        Verifique seu E-mail
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-[250px] mx-auto">
                        Enviamos um link de confirmação para <strong>{email}</strong>.
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                        Clique no link do e-mail e depois faça login.
                    </p>
                </div>

                <div className="w-full max-w-sm p-4">
                    <Button onClick={() => navigate('Login')} fullWidth>
                        Voltar para Login
                    </Button>
                </div>
            </div>
        </div>
    );
};
