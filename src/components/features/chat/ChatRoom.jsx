import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { MessageCircle } from 'lucide-react';
import { isAdmin as checkIsAdmin } from '../../../utils/permissions';
import { useChatModeration } from './hooks/useChatModeration';

// Sub-components
import MessageList from './room/MessageList';
import MessageInput from './room/MessageInput';
import { BanModal } from './room/modals/BanModal';
import { MuteModal } from './room/modals/MuteModal';

export const ChatRoom = ({
  currentUser,
  messages,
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

  // Moderation Hook
  const moderation = useChatModeration(adminActions, isAdmin);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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

  const handleSend = useCallback(() => {
    if (!canSendMessage) return;
    if (message.trim() && onSendMessage(message)) {
      setMessage('');
    }
  }, [canSendMessage, message, onSendMessage]);

  return (
    <div className="flex-1 bg-black/20 backdrop-blur-lg rounded-2xl shadow-xl p-4 border border-white/30 flex flex-col relative overflow-hidden" style={{ minHeight: '300px', maxHeight: '350px' }}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3 text-lg font-bold text-white">
        <MessageCircle className="w-5 h-5" />
        全球聊天室
        <span className="ml-auto text-xs font-normal text-white/60">
          与大家分享此刻心情
        </span>
      </div>

      {/* Messages */}
      <MessageList
        messages={messages}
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
