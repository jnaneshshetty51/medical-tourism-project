'use client';

import { MessageCircle } from 'lucide-react';

interface WhatsAppButtonProps {
    phone: string | null;
    message?: string;
}

export function WhatsAppButton({ phone, message = 'Hello from AstraVeda Global Care' }: WhatsAppButtonProps) {
    if (!phone) return null;

    const handleClick = () => {
        // Basic cleaning of phone number
        const cleanPhone = phone.replace(/\D/g, '');
        const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    };

    return (
        <button
            onClick={handleClick}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        >
            <MessageCircle className="w-4 h-4 mr-2" />
            WhatsApp
        </button>
    );
}
