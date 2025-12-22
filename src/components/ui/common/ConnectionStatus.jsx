import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { socket, getConnectionStatus } from '../../../services/socket';
import { cn } from '../../../utils/classNames';

export const ConnectionStatus = () => {
    const [status, setStatus] = useState({
        connected: false,
        transport: '未知'
    });

    useEffect(() => {
        const updateStatus = () => {
            const connectionStatus = getConnectionStatus();
            setStatus(connectionStatus);
        };

        updateStatus();

        socket.on('connect', updateStatus);
        socket.on('disconnect', updateStatus);

        return () => {
            socket.off('connect', updateStatus);
            socket.off('disconnect', updateStatus);
        };
    }, []);

    return (
        <div className={cn(
            'fixed top-4 right-4 px-4 py-2 rounded-lg backdrop-blur-md border flex items-center gap-2 text-sm z-50 transition-all duration-300',
            status.connected
                ? 'bg-green-500/20 border-green-500/50 text-green-100'
                : 'bg-red-500/20 border-red-500/50 text-red-100'
        )}>
            {status.connected ? (
                <>
                    <Wifi className="w-4 h-4" />
                    <span>已连接 ({status.transport})</span>
                </>
            ) : (
                <>
                    <WifiOff className="w-4 h-4 animate-pulse" />
                    <span>未连接</span>
                </>
            )}
        </div>
    );
};
