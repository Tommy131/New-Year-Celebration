import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { MessageCircle } from 'lucide-react';
import { isAdmin as checkIsAdmin } from '../../../utils/permissions';
import { useChatModeration } from './hooks/useChatModeration';
import { voiceService } from '../../../services/voiceService';

// Sub-components
import MessageList from './room/MessageList';
import MessageInput from './room/MessageInput';
import { BanModal } from './room/modals/BanModal';
import { MuteModal } from './room/modals/MuteModal';

export const ChatRoom = ({
    currentUser,
    userColor,
    messages,
    voiceMessages = [],
    onSendMessage,
    displayTimezone,
    userRole,
    adminActions,
    userRolesMap,
    onInspectUser,
}) => {
    const [message, setMessage] = useState('');
    const messagesEndRef = useRef(null);

    const isAdmin = useMemo(() => checkIsAdmin(userRole), [userRole]);

    // 计算当前会话的时区标识
    const timezone = useMemo(() => {
        return displayTimezone === 'local'
            ? Intl.DateTimeFormat().resolvedOptions().timeZone
            : 'Asia/Shanghai';
    }, [displayTimezone]);

    // Moderation Hook
    const moderation = useChatModeration(adminActions, isAdmin);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, voiceMessages]);

    // Find current user's UUID and status
    const currentUserStatus = useMemo(() => {
        const uuid = Object.keys(userRolesMap).find(
            id => userRolesMap[id].username === currentUser
        );
        return uuid ? userRolesMap[uuid] : null;
    }, [userRolesMap, currentUser]);

    // Determine if can send message
    const canSendMessage = useMemo(() => {
        if (!currentUserStatus) return true; // Default to true if status unknown
        return !currentUserStatus.is_muted && !currentUserStatus.is_banned;
    }, [currentUserStatus]);

    const handleSend = useCallback((messageOrVoiceData) => {
        if (!canSendMessage) return;

        // 严谨判断：如果是语音消息对象（具有filePath属性的对象）
        if (messageOrVoiceData && typeof messageOrVoiceData === 'object' && messageOrVoiceData.filePath) {
            // 合并颜色和时区信息
            const payload = {
                ...messageOrVoiceData,
                color: userColor,
                timezone: timezone
            };

            voiceService.sendVoiceMessage(payload)
                .then(() => {
                    console.log('语音消息发送成功');
                })
                .catch((error) => {
                    console.error('语音消息发送失败:', error);
                    alert(error.message || '语音消息发送失败');
                });
        } else {
            // 否则视为文本消息发送
            const textToSend = typeof messageOrVoiceData === 'string' ? messageOrVoiceData : message;

            if (textToSend.trim() && onSendMessage(textToSend)) {
                setMessage('');
            }
        }
    }, [canSendMessage, onSendMessage, message, userColor, timezone]);

    return (
        <div className="flex-1 bg-black/20 backdrop-blur-lg rounded-xl sm:rounded-2xl shadow-xl p-2 sm:p-4 border border-white/30 flex flex-col relative overflow-hidden" style={{ minHeight: '250px', maxHeight: '350px' }}>
            {/* Header */}
            <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3 text-base sm:text-lg font-bold text-white">
                <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">全球聊天室</span>
                <span className="sm:hidden">聊天</span>
                <span className="ml-auto text-[10px] sm:text-xs font-normal text-white/60 hidden md:inline">
                    与大家分享此刻心情
                </span>
            </div>

            {/* Messages */}
            <MessageList
                messages={messages}
                voiceMessages={voiceMessages}
                currentUser={currentUser}
                userRole={userRole}
                userRolesMap={userRolesMap}
                displayTimezone={displayTimezone}
                openBanModal={moderation.openBanModal}
                openMuteModal={moderation.openMuteModal}
                onInspectUser={onInspectUser}
                messagesEndRef={messagesEndRef}
            />

            {/* Input */}
            <MessageInput
                message={message}
                setMessage={setMessage}
                onSend={handleSend}
                canSendMessage={canSendMessage}
            />

            {/* Modals */}
            {isAdmin && (
                <>
                    <MuteModal
                        show={moderation.muteModal.show}
                        username={moderation.muteModal.username}
                        muteDuration={moderation.muteDuration}
                        setMuteDuration={moderation.setMuteDuration}
                        onClose={moderation.closeMuteModal}
                        onMute={moderation.confirmMute}
                        onUnmute={moderation.confirmUnmute}
                    />
                    <BanModal
                        show={moderation.banModal.show}
                        username={moderation.banModal.username}
                        banDuration={moderation.banDuration}
                        setBanDuration={moderation.setBanDuration}
                        banReason={moderation.banReason}
                        setBanReason={moderation.setBanReason}
                        onClose={moderation.closeBanModal}
                        onBan={moderation.handleBan}
                    />
                </>
            )}
        </div>
    );
};
