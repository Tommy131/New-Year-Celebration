import React from 'react';
import { cn, getButtonClass } from '../../../utils/classNames';

export const EffectButton = ({ label, onClick, icon: Icon, gradient }) => {
    return (
        <button
            onClick={onClick}
            className={cn(
                getButtonClass({ fullWidth: true }),
                gradient,
                'text-white shadow-xl py-3.5'
            )}
        >
            <Icon className="w-5 h-5" />
            {label}
        </button>
    );
};
