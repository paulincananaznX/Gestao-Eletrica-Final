import React, { ReactNode } from 'react';
import { Button } from './Button';
import { X, AlertCircle } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children?: ReactNode;
    primaryAction?: {
        label: string;
        onClick: () => void;
        variant?: 'primary' | 'danger';
    };
    secondaryAction?: {
        label: string;
        onClick: () => void;
    };
    type?: 'default' | 'alert';
}

export const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    title,
    description,
    children,
    primaryAction,
    secondaryAction,
    type = 'default'
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div
                className="bg-white dark:bg-notion-cardDark w-full max-w-md rounded-lg shadow-xl border border-notion-border dark:border-notion-borderDark transform transition-all animate-in zoom-in-95 duration-200"
                role="dialog"
                aria-modal="true"
            >
                <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                            {type === 'alert' && (
                                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                                    <AlertCircle size={20} className="text-red-600 dark:text-red-400" />
                                </div>
                            )}
                            <h3 className="text-lg font-bold text-notion-text dark:text-notion-textDark">
                                {title}
                            </h3>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {description && (
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                            {description}
                        </p>
                    )}

                    {children}

                    <div className="flex justify-end gap-3 mt-6">
                        {secondaryAction && (
                            <Button
                                variant="ghost"
                                onClick={secondaryAction.onClick}
                                className="bg-gray-100 hover:bg-gray-200 dark:bg-transparent dark:hover:bg-white/10 dark:text-gray-300"
                            >
                                {secondaryAction.label}
                            </Button>
                        )}
                        {primaryAction && (
                            <Button
                                variant={primaryAction.variant || 'primary'}
                                onClick={primaryAction.onClick}
                            >
                                {primaryAction.label}
                            </Button>
                        )}
                        {!primaryAction && !secondaryAction && (
                            <Button onClick={onClose} variant="primary">
                                OK
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
