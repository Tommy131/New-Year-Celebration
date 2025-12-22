import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, UserX, VolumeX, Volume2 } from 'lucide-react';
import { formatDateTime } from '../../../utils/time';
import { ROLES, GAME_STATE } from '../../../utils/constants';
import { isAdmin as checkIsAdmin, isRoot as checkIsRoot, canBanUser as checkCanBanUser } from '../../../utils/permissions';
import { getUserStatus as getStatus, getMessageUserStatus } from '../../../utils/userStatus';
import { getMessageContainerClass, cn } from '../../../utils/classNames';
import { RoleBadge, Button } from '../../ui/common';

export const ChatRoom = ({
  currentUser,
  messages,
  onSendMessage,
  displayTimezone,
  userRole,
  adminActions,
  userRolesMap,
  gameState
}) => {
  const [message, setMessage] = useState('');
  const [banModal, setBanModal] = useState({ show: false, userUuid: '', username: '' });
  const [muteModal, setMuteModal] = useState({ show: false, userUuid: '', username: '', isMuted: false });
  const [banReason, setBanReason] = useState('');
  const [muteDuration, setMuteDuration] = useState(5);
  const [banDuration, setBanDuration] = useState(24);
  const messagesEndRef = useRef(null);

  // 使用权限工具函数检查管理员权限
  const isAdmin = checkIsAdmin(userRole);
  const isRoot = checkIsRoot(userRole);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 监听权限变化，自动关闭不该显示的模态框
  useEffect(() => {
    if (!isAdmin && banModal.show) {
      setBanModal({ show: false, userUuid: '', username: '' });
      setBanReason('');
    }
  }, [isAdmin, banModal.show]);

  // Check if user can send messages during game
  const isGameActive = gameState?.state === GAME_STATE.PLAYING;
  const isMyTurn = gameState?.currentTurn === currentUser;
  const canSendMessage = !isGameActive || isMyTurn;

  const handleSend = () => {
    if (!canSendMessage) return;
    if (message.trim() && onSendMessage(message)) {
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSend();
    }
  };

  const handleBan = () => {
    if (!banReason.trim()) {
      alert('请输入封禁原因');
      return;
    }
    if (!isAdmin) {
      alert('权限不足');
      return;
    }
    adminActions.banUser(banModal.userUuid, banReason, banDuration);
    setBanModal({ show: false, userUuid: '', username: '' });
    setBanReason('');
  };

  const handleToggleMute = (msg) => {
    const isMuted = userRolesMap[msg.user_uuid]?.is_muted; // Note: userRolesMap might need to store full user objects or we need another way to check mute status
    // For now let's assume userRolesMap has it or we just show the modal
    setMuteModal({ show: true, userUuid: msg.user_uuid, username: msg.user, isMuted: !!userRolesMap[msg.user_uuid]?.is_muted });
  };

  const confirmMute = () => {
    adminActions.muteUser(muteModal.userUuid, muteDuration);
    setMuteModal({ show: false, userUuid: '', username: '', isMuted: false });
  };

  const confirmUnmute = () => {
    adminActions.unmuteUser(muteModal.userUuid);
    setMuteModal({ show: false, userUuid: '', username: '', isMuted: false });
  };

  // 获取用户的实时角色（使用工具函数）
  const getUserRole = (msg) => {
    const status = getMessageUserStatus(msg, userRolesMap);
    return status.role;
  };

  // 判断是否可以封禁某用户（使用工具函数）
  const canBanUser = (msg) => {
    if (!msg.user_uuid) return false;
    const targetRole = getUserRole(msg);
    return checkCanBanUser(userRole, targetRole, currentUser, msg.user);
  };

  return (
    <div className="flex-1 bg-black/20 backdrop-blur-lg rounded-2xl shadow-xl p-4 border border-white/30 flex flex-col relative overflow-hidden" style={{ minHeight: '400px', maxHeight: '450px' }}>
      {/* 标题栏 */}
      <div className="flex items-center gap-2 mb-3 text-lg font-bold text-white">
        <MessageCircle className="w-5 h-5" />
        全球聊天室
        <span className="ml-auto text-xs font-normal text-white/60">
          与大家分享此刻心情
        </span>
      </div>

      {/* 消息列表 */}
      <div className={`flex-1 min-h-0 overflow-y-auto mb-3 chat-scrollbar space-x-2 ${messages.length > 0 ? 'space-y-2' : ''}`}>
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/50">
            <MessageCircle className="w-12 h-12 mb-2 opacity-30" />
            <p className="text-sm">还没有消息</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            // 获取消息用户的角色和状态
            const messageUserStatus = getMessageUserStatus(msg, userRolesMap);
            const { role: currentRole, isMuted, isBanned } = messageUserStatus;
            const showBanButton = canBanUser(msg);

            return (
              <div
                key={msg.id || idx}
                className={getMessageContainerClass({ role: currentRole, isMuted, isBanned })}
              >
                <div className="flex items-center gap-2 mb-1">
                  {/* 使用统一的角色徽章组件 */}
                  {currentRole !== ROLES.USER && <RoleBadge role={currentRole} size="default" />}

                  {/* 禁言状态标识 */}
                  {userRolesMap[msg.user_uuid]?.is_muted && (
                    <div className="flex items-center gap-1 bg-orange-600/30 border border-orange-500/50 px-1 py-0.5 rounded animate-pulse">
                      <VolumeX className="w-2.5 h-2.5 text-orange-400" />
                      <span className="text-[8px] text-orange-400 font-bold uppercase tracking-tighter">MUTED</span>
                    </div>
                  )}

                  <span
                    className={cn(
                      "font-semibold text-sm transition-all duration-300",
                      currentRole === ROLES.ROOT && "text-yellow-300 drop-shadow-[0_0_2px_rgba(251,191,36,0.8)]"
                    )}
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

                  {/* 动态显示管理按钮 */}
                  {showBanButton && (
                    <div className="flex items-center gap-0.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setBanModal({ show: true, userUuid: msg.user_uuid, username: msg.user })}
                        className="p-1 hover:bg-red-500/20 rounded text-red-400"
                        title="封禁用户"
                      >
                        <UserX className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleToggleMute(msg)}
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
                <p className={cn("text-white text-sm leading-relaxed whitespace-pre-wrap break-words", currentRole === ROLES.ROOT && "font-medium")}>
                  {msg.text}
                </p>
                <div className="absolute bottom-1 right-2 text-[10px] text-white/30">
                  {formatDateTime(msg.time, displayTimezone)}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 输入区域 */}
      <div className="flex gap-2 mt-auto">
        <div className="flex-1 relative">
          {gameState?.state === 'PLAYING' && gameState.currentTurn === currentUser && (
            <div className="absolute -top-10 left-0 right-0 animate-bounce text-center">
              <span className="bg-pink-600 text-white text-[10px] px-3 py-1 rounded-full font-black shadow-lg">🔥 到你接龙了！请输入四字成语</span>
            </div>
          )}
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={!canSendMessage}
            placeholder={
              !canSendMessage
                ? "⏸️ 游戏进行中，等待你的回合..."
                : gameState?.state === 'PLAYING' && gameState.currentTurn === currentUser
                  ? "在这里输入你的接龙成语..."
                  : "想说点什么吗?"
            }
            className={`w-full px-3 py-2 bg-black/30 backdrop-blur-sm border-2 rounded-lg focus:outline-none text-white placeholder-white/20 text-sm transition-all ${!canSendMessage
              ? "border-white/5 opacity-50 cursor-not-allowed"
              : gameState?.state === 'PLAYING' && gameState.currentTurn === currentUser
                ? "border-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.3)]"
                : "border-white/10 focus:border-white/40"
              }`}
            maxLength={200}
          />
        </div>
        <Button
          onClick={handleSend}
          disabled={!message.trim() || !canSendMessage}
          size="sm"
          className={cn(
            "flex items-center gap-1.5 px-4",
            message.trim() && canSendMessage
              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
              : 'bg-gray-500/30 text-white/30'
          )}
        >
          <Send className="w-4 h-4" />
          <span>发送</span>
        </Button>
      </div>

      {/* Mute Modal */}
      {isAdmin && muteModal.show && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 rounded-2xl animate-in fade-in zoom-in duration-200">
          <div className="bg-gray-900 border border-white/20 p-5 rounded-xl w-full max-w-xs shadow-2xl space-y-4">
            <h3 className="text-white font-bold flex items-center gap-2">
              <VolumeX className="text-orange-400 w-5 h-5" />
              禁言管理: {muteModal.username}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-white/60 text-[10px] uppercase font-bold block mb-1">禁言时长 (分钟)</label>
                <input
                  type="number"
                  value={muteDuration}
                  onChange={(e) => setMuteDuration(Number(e.target.value))}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-white text-sm"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setMuteModal({ show: false, userUuid: '', username: '', isMuted: false })} className="flex-1 px-3 py-2 rounded-lg bg-white/5 text-white text-xs">取消</button>
                <button onClick={confirmUnmute} className="flex-1 px-3 py-2 rounded-lg bg-green-600/20 text-green-400 text-xs font-bold border border-green-500/30">解禁</button>
                <button onClick={confirmMute} className="flex-1 px-3 py-2 rounded-lg bg-orange-600 text-white text-xs font-bold shadow-lg">禁言</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ban Modal - 仅管理员可见 */}
      {isAdmin && banModal.show && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 rounded-2xl animate-in fade-in zoom-in duration-200">
          <div className="bg-gray-900 border border-white/20 p-5 rounded-xl w-full max-w-xs shadow-2xl space-y-4">
            <h3 className="text-white font-bold flex items-center gap-2">
              <UserX className="text-red-400 w-5 h-5" />
              封禁用户: {banModal.username}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-white/60 text-[10px] uppercase font-bold block mb-1">
                  封禁时长 (小时, 0=永久)
                </label>
                <input
                  type="number"
                  min="0"
                  value={banDuration}
                  onChange={(e) => setBanDuration(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-white text-sm outline-none focus:border-red-500/50"
                />
              </div>
              <div>
                <label className="text-white/60 text-[10px] uppercase font-bold block mb-1">
                  封禁原因 *
                </label>
                <textarea
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-white text-sm h-20 resize-none outline-none focus:border-red-500/50"
                  placeholder="请详细描述违规行为..."
                  maxLength={200}
                />
                <div className="text-right text-[10px] text-white/30 mt-1">
                  {banReason.length}/200
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    setBanModal({ show: false, userUuid: '', username: '' });
                    setBanReason('');
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-white/5 text-white text-xs hover:bg-white/10 transition"
                >
                  取消
                </button>
                <button
                  onClick={handleBan}
                  disabled={!banReason.trim()}
                  className={`flex-1 px-3 py-2 rounded-lg text-white text-xs transition font-bold ${banReason.trim()
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-red-900/30 cursor-not-allowed'
                    }`}
                >
                  确认封禁
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-2 text-xs text-white/50 text-center">
        Ctrl/Cmd + Enter 快捷发送
      </div>
    </div>
  );
};
