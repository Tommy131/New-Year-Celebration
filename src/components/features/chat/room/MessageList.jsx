import React, { memo } from 'react';
import { MessageCircle, UserX, VolumeX } from 'lucide-react';
import { formatDateTime } from '../../../../utils/time';
import { ROLES } from '../../../../utils/constants';
import { canBanUser as checkCanBanUser } from '../../../../utils/permissions';
import { getMessageUserStatus } from '../../../../utils/userStatus';
import { getMessageContainerClass, cn } from '../../../../utils/classNames';
import { RoleBadge } from '../../../ui/common';
import { VoicePlayer } from './VoicePlayer';

const MessageList = ({
    messages,
    voiceMessages = [],
    currentUser,
    userRole,
    userRolesMap,
    displayTimezone,
    openBanModal,
    openMuteModal,
    onInspectUser,
    messagesEndRef
}) => {
    // Helper to check can ban
    const canBan = (msg) => {
        if (!msg.user_uuid && !msg.userUuid) return false;
        const status = getMessageUserStatus(msg, userRolesMap);
        return checkCanBanUser(userRole, status.role, currentUser, msg.user || msg.username);
    };

    const globalMessages = messages.filter(m => !m.roomId);

    // 合并文本消息和语音消息，按时间排序
    const allMessages = [
        ...globalMessages.map(m => ({ ...m, type: 'text' })),
        ...voiceMessages.map(v => ({
            ...v,
            type: 'voice',
            user: v.username,
            user_uuid: v.userUuid,
            time: v.createdAt
        }))
    ].sort((a, b) => new Date(a.time) - new Date(b.time));

    return (
        <div className={`flex-1 min-h-0 overflow-y-auto mb-3 chat-scrollbar ${allMessages.length > 0 ? 'space-y-2' : ''}`}>
            {allMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-white/50">
                    <MessageCircle className="w-12 h-12 mb-2 opacity-30" />
                    <p className="text-sm">还没有消息</p>
                </div>
            ) : (
                allMessages.map((msg, idx) => {
                    const status = getMessageUserStatus(msg, userRolesMap);
                    const { role: currentRole, isMuted, isBanned } = status;
                    const showAdminButtons = canBan(msg);

                    return (
                        <div
                            key={`${msg.id || 'msg'}-${idx}`}
                            className={getMessageContainerClass({ role: currentRole, isMuted, isBanned })}
                        >
                            <div className="flex items-center gap-2 mb-1">
                                {currentRole !== ROLES.USER && <RoleBadge role={currentRole} size="default" />}

                                {isMuted && (
                                    <div className="flex items-center gap-1 bg-orange-600/30 border border-orange-500/50 px-1 py-0.5 rounded animate-pulse">
                                        <VolumeX className="w-2.5 h-2.5 text-orange-400" />
                                        <span className="text-[8px] text-orange-400 font-bold uppercase tracking-tighter">MUTED</span>
                                    </div>
                                )}

                                <span
                                    className={cn(
                                        "font-semibold text-sm transition-all duration-300",
                                        currentRole === ROLES.ROOT && "text-yellow-300 drop-shadow-[0_0_2px_rgba(251,191,36,0.8)]",
                                        userRole !== ROLES.USER && "cursor-pointer hover:underline"
                                    )}
                                    onClick={() => userRole !== ROLES.USER && onInspectUser && onInspectUser(msg.user_uuid || msg.user)}
                                    style={{
                                        color: currentRole === ROLES.ROOT
                                            ? undefined
                                            : currentRole === ROLES.ADMIN
                                                ? '#FBBF24'
                                                : msg.color
                                    }}
                                >
                                    {msg.user} {msg.user === currentUser ? '(我)' : ''}
                                </span>

                                {showAdminButtons && (
                                    <div className="flex items-center gap-0.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => openBanModal(msg.user_uuid, msg.user)}
                                            className="p-1 hover:bg-red-500/20 rounded text-red-400"
                                            title="封禁用户"
                                        >
                                            <UserX className="w-3 h-3" />
                                        </button>
                                        <button
                                            onClick={() => openMuteModal(msg.user_uuid, msg.user, !!isMuted)}
                                            className="p-1 hover:bg-orange-500/20 rounded text-orange-400"
                                            title="禁言管理"
                                        >
                                            <VolumeX className="w-3 h-3" />
                                        </button>
                                    </div>
                                )}

                                {msg.timezone && (
                                    <span className="text-[10px] text-white/30 ml-auto whitespace-nowrap">{msg.timezone}</span>
                                )}
                            </div>

                            {msg.type === 'text' ? (
                                <p className={cn("text-white text-sm leading-relaxed whitespace-pre-wrap break-words", currentRole === ROLES.ROOT && "font-medium")}>
                                    {msg.text}
                                </p>
                            ) : (
                                <VoicePlayer
                                    filePath={msg.filePath}
                                    duration={msg.duration}
                                    username={msg.user}
                                />
                            )}

                            <div className="absolute bottom-1 right-2 text-[10px] text-white/30">
                                {formatDateTime(msg.time, displayTimezone)}
                            </div>
                        </div>
                    );
                })
            )}
            <div ref={messagesEndRef} />
        </div>
    );
};

export default memo(MessageList);
