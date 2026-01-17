import React from 'react';
import { X, ZoomIn } from 'lucide-react';

interface LightboxProps {
    isOpen: boolean;
    imageUrl: string | null;
    onClose: () => void;
}

export const Lightbox: React.FC<LightboxProps> = ({ isOpen, imageUrl, onClose }) => {
    if (!isOpen || !imageUrl) return null;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
            onClick={onClose}
        >
            {/* Close Button */}
            <button
                onClick={onClose}
                className="absolute top-4 right-4 p-3 rounded-full bg-black/50 text-white hover:bg-white/20 transition-colors z-50"
            >
                <X size={24} />
            </button>

            {/* Image Container */}
            <div
                className="w-full h-full p-4 flex items-center justify-center overflow-hidden"
                onClick={(e) => e.stopPropagation()} // Prevent close when clicking image area
            >
                <img
                    src={imageUrl}
                    alt="Full screen view"
                    className="max-w-full max-h-full object-contain rounded-sm shadow-2xl animate-in zoom-in-95 duration-200"
                />
            </div>
        </div>
    );
};
