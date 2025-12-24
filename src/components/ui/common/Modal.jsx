import React, { useEffect, useState } from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '../../../utils/classNames';
import { Button } from './Button';

export const Modal = ({
    isOpen,
    onClose,
    title,
    message,
    children,
    type = 'info', // 'success', 'error', 'warning', 'info'
    autoClose = false,
    autoCloseDelay = 3000,
    className = ""
}) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setIsVisible(true);
            setTimeout(() => setIsAnimating(true), 10);

            if (autoClose) {
                const timer = setTimeout(() => {
                    handleClose();
                }, autoCloseDelay);
                return () => clearTimeout(timer);
            }
        } else {
            setIsAnimating(false);
            const timer = setTimeout(() => setIsVisible(false), 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen, autoClose, autoCloseDelay]);

    const handleClose = () => {
        setIsAnimating(false);
        setTimeout(() => {
            onClose();
        }, 300);
    };

    if (!isVisible) return null;

    const getIcon = () => {
        const iconClass = "w-12 h-12";
        switch (type) {
            case 'success':
                return <CheckCircle className={cn(iconClass, "text-green-500")} />;
            case 'error':
                return <AlertCircle className={cn(iconClass, "text-red-500")} />;
            case 'warning':
                return <AlertTriangle className={cn(iconClass, "text-yellow-500")} />;
            default:
                return <Info className={cn(iconClass, "text-blue-500")} />;
        }
    };

    const typeConfig = {
        success: {
            bg: 'from-green-500/20 to-emerald-500/20',
            border: 'border-green-500/50',
            button: 'success'
        },
        error: {
            bg: 'from-red-500/20 to-rose-500/20',
            border: 'border-red-500/50',
            button: 'danger'
        },
        warning: {
            bg: 'from-yellow-500/20 to-orange-500/20',
            border: 'border-yellow-500/50',
            button: 'primary'
        },
        info: {
            bg: 'from-blue-500/20 to-cyan-500/20',
            border: 'border-blue-500/50',
            button: 'primary'
        }
    };

    const config = typeConfig[type] || typeConfig.info;

    return (
        <div
            className={cn(
                "fixed inset-0 z-[10050] flex items-center justify-center p-4 transition-all duration-300",
                isAnimating ? "opacity-100" : "opacity-0"
            )}
            onClick={handleClose}
        >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            <div
                className={cn(
                    "relative bg-gradient-to-br backdrop-blur-xl border-2 rounded-2xl shadow-2xl max-w-md w-full transform transition-all duration-300",
                    config.bg,
                    config.border,
                    className,
                    isAnimating ? "scale-100 translate-y-0" : "scale-95 translate-y-4"
                )}
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors z-10 p-1 rounded-full hover:bg-white/10"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="p-6 md:p-8">
                    {title && (
                        <h3 className="text-xl md:text-2xl font-black text-white mb-4 pr-8">
                            {title}
                        </h3>
                    )}

                    <div className="text-center">
                        {message && !children && (
                            <div className="flex justify-center mb-6">
                                {getIcon()}
                            </div>
                        )}

                        {children ? (
                            <div className="mt-2 text-left">
                                {children}
                            </div>
                        ) : (
                            message && (
                                <p className="text-white/90 text-sm leading-relaxed mb-6 whitespace-pre-wrap text-left bg-black/20 p-4 rounded-xl border border-white/5">
                                    {message}
                                </p>
                            )
                        )}
                    </div>

                    {!children && (
                        <Button
                            variant={config.button}
                            fullWidth
                            onClick={handleClose}
                            className="mt-2"
                        >
                            确定
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export const Toast = ({ isOpen, message, type = 'info', onClose }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setIsVisible(true);
            const timer = setTimeout(() => {
                setIsVisible(false);
                setTimeout(onClose, 300);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [isOpen, onClose]);

    if (!isOpen && !isVisible) return null;

    const getToastColors = () => {
        switch (type) {
            case 'success': return 'from-green-500 to-emerald-600';
            case 'error': return 'from-red-500 to-rose-600';
            case 'warning': return 'from-yellow-500 to-orange-600';
            default: return 'from-blue-500 to-cyan-600';
        }
    };

    return (
        <div
            className={cn(
                "fixed top-6 right-6 z-[10010] transform transition-all duration-300",
                isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
            )}
        >
            <div className={cn(
                "bg-gradient-to-r text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 min-w-[300px]",
                getToastColors()
            )}>
                {type === 'success' && <CheckCircle className="w-5 h-5" />}
                {type === 'error' && <AlertCircle className="w-5 h-5" />}
                {type === 'warning' && <AlertTriangle className="w-5 h-5" />}
                {type === 'info' && <Info className="w-5 h-5" />}
                <span className="font-medium">{message}</span>
            </div>
        </div>
    );
};
