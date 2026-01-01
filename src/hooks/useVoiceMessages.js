import { useState, useEffect, useRef } from 'react';
import { voiceService } from '../services/voiceService';
import { socketEventManager } from '../services/socketEventManager';
import { SOCKET_EVENTS } from '../utils/constants';
import { logger } from '../utils/logger';

export const useVoiceMessages = (isLoggedIn) => {
    const [voiceMessages, setVoiceMessages] = useState([]);
    const [isLoaded, setIsLoaded] = useState(false);
    const fetchedRef = useRef(false);

    useEffect(() => {
        // 监听初始语音消息列表
        const handleInitialVoices = (voices) => {
            logger.log('🎙️ 收到历史语音消息:', voices?.length || 0);
            setVoiceMessages(Array.isArray(voices) ? voices : []);
            setIsLoaded(true);
        };

        // 监听新语音消息
        const handleNewVoice = (voice) => {
            setVoiceMessages(prev => [...prev, voice]);
        };

        // 监听语音消息被隐藏
        const handleVoiceHidden = ({ voiceId }) => {
            setVoiceMessages(prev => prev.filter(v => v.id !== voiceId));
        };

        // 监听语音消息被删除
        const handleVoiceDeleted = ({ voiceId }) => {
            setVoiceMessages(prev => prev.filter(v => v.id !== voiceId));
        };

        voiceService.onInitialVoiceMessages(handleInitialVoices);
        voiceService.onNewVoiceMessage(handleNewVoice);
        voiceService.onVoiceMessageHidden(handleVoiceHidden);
        voiceService.onVoiceMessageDeleted(handleVoiceDeleted);

        // 如果已经登录且还未获过数据，则发起请求
        if (isLoggedIn && !fetchedRef.current) {
            logger.log('📤 请求初始语音消息...');
            voiceService.getVoiceMessages();
            fetchedRef.current = true;
        }

        return () => {
            voiceService.off('initial_voice_messages');
            voiceService.off('new_voice_message');
            voiceService.off('voice_message_hidden');
            voiceService.off('voice_message_deleted');
        };
    }, [isLoggedIn]);

    // 监听 Socket 连接恢复，确保重连后数据最新
    useEffect(() => {
        const handleReconnect = () => {
            if (isLoggedIn) {
                // 延迟500ms等待认证完成，避免"认证信息丢失"错误
                logger.log('🔄 Socket重连，等待认证后同步语音消息...');
                setTimeout(() => {
                    voiceService.getVoiceMessages();
                }, 500);
            }
        };

        socketEventManager.on('connect', handleReconnect, 'voice_hook_reconnect');
        return () => socketEventManager.off('connect', 'voice_hook_reconnect');
    }, [isLoggedIn]);

    return { voiceMessages, isLoaded };
};
