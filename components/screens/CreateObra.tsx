import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NavigationProps } from '../../types';
import { ArrowLeft, Save } from 'lucide-react';

export const CreateObra: React.FC<NavigationProps> = ({ navigate }) => {
    const { addObra } = useApp();
    const [name, setName] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validation: Dates are mandatory
        if (!startDate || !endDate) {
            alert("Erro: É obrigatório informar as datas de início e conclusão.");
            return;
        }

        if (!name) return; // Should be handled by required attribute but good to have

        addObra(name, startDate, endDate);
        navigate('AdminDashboard');
    };

    return (
        <div className="flex flex-col h-full bg-white dark:bg-[#191919] transition-colors duration-300">
            <div className="p-4 border-b border-notion-border dark:border-notion-borderDark flex items-center gap-2 sticky top-0 bg-white/80 dark:bg-[#191919]/80 backdrop-blur z-10">
                <button
                    onClick={() => navigate('AdminDashboard')}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-white/10 rounded transition-colors text-notion-text dark:text-notion-textDark"
                >
                    <ArrowLeft size={20} />
                </button>
                <span className="font-semibold text-lg text-notion-text dark:text-notion-textDark">Nova Obra</span>
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-6 max-w-lg mx-auto w-full">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-notion-text/60 dark:text-notion-textDark/60 uppercase tracking-wider">
                        Nome da Obra
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-transparent border-b border-notion-border dark:border-notion-borderDark py-2 text-notion-text dark:text-notion-textDark focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-400"
                        placeholder="Ex: Instalação Predial X"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-notion-text/60 dark:text-notion-textDark/60 uppercase tracking-wider">
                            Data de Início
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full bg-transparent border-b border-notion-border dark:border-notion-borderDark py-2 text-notion-text dark:text-notion-textDark focus:outline-none focus:border-blue-500 transition-colors"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-notion-text/60 dark:text-notion-textDark/60 uppercase tracking-wider">
                            Data de Conclusão
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full bg-transparent border-b border-notion-border dark:border-notion-borderDark py-2 text-notion-text dark:text-notion-textDark focus:outline-none focus:border-blue-500 transition-colors"
                            required
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={!name || !startDate || !endDate}
                    className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium shadow-lg transition-all flex items-center justify-center gap-2 mt-8"
                >
                    <Save size={18} />
                    Criar Obra
                </button>
            </form>
        </div>
    );
};
