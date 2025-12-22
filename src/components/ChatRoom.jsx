import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Sparkles, ShieldCheck, UserX, Crown } from 'lucide-react';
import { formatDateTime } from '../utils/time';

export const ChatRoom = ({
  currentUser,
  messages,
  onSendMessage,
  displayTimezone,
  userRole,
  adminActions,
  userRolesMap // 所有用户的实时权限映射 { userUuid: 'admin'/'root'/'user' }
}) => {
  const [message, setMessage] = useState('');
  const [banModal, setBanModal] = useState({ show: false, userUuid: '', username: '' });
  const [banReason, setBanReason] = useState('');
  const [banDuration, setBanDuration] = useState(24);
  const messagesEndRef = useRef(null);

  // 实时计算管理员权限
  const isAdmin = userRole === 'admin' || userRole === 'root';
  const isRoot = userRole === 'root';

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

  const handleSend = () => {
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

  // 获取用户的实时权限
  const getUserRole = (msg) => {
    // 优先使用实时权限映射
    if (userRolesMap && msg.user_uuid && userRolesMap[msg.user_uuid]) {
      return userRolesMap[msg.user_uuid];
    }
    // 降级使用消息中的权限（可能过时）
    return msg.role || 'user';
  };

  // 判断是否可以封禁某用户
  const canBanUser = (msg) => {
    if (!isAdmin) return false;
    if (!msg.user_uuid) return false;
    if (msg.user === currentUser) return false;

    const targetRole = getUserRole(msg);
    if (targetRole === 'root') return false;
    if (!isRoot && targetRole === 'admin') return false;

    return true;
  };

  return (
    <div className="flex-1 bg-black/20 backdrop-blur-lg rounded-2xl shadow-xl p-4 border border-white/30 flex flex-col relative" style={{ height: '400px' }}>
      {/* 标题栏 */}
      <div className="flex items-center gap-2 mb-3 text-lg font-bold text-white">
        <MessageCircle className="w-5 h-5" />
        全球聊天室
        <span className="ml-auto text-xs font-normal text-white/60">
          与大家分享此刻心情
        </span>
      </div>

      {/* 消息列表 */}
      <div className={`flex-1 overflow-y-auto mb-3 chat-scrollbar space-x-2 ${messages.length > 0 ? 'space-y-2' : ''}`}>
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/50">
            <MessageCircle className="w-12 h-12 mb-2 opacity-30" />
            <p className="text-sm">还没有消息</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            // 使用实时权限
            const currentRole = getUserRole(msg);
            const isMsgRoot = currentRole === 'root';
            const isMsgAdmin = currentRole === 'admin' || currentRole === 'root';
            const showBanButton = canBanUser(msg);

            return (
              <div
                key={msg.id || idx}
                className={`backdrop-blur-sm rounded-lg p-2 shadow-sm border relative group transition-all duration-300 ${isMsgRoot
                  ? 'bg-gradient-to-r from-yellow-500/30 via-orange-500/30 to-yellow-500/30 border-yellow-400/50 ring-1 ring-yellow-400/20'
                  : isMsgAdmin
                    ? 'bg-gradient-to-br from-blue-500/30 to-purple-500/30 border-white/20'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {/* 实时权限徽章 */}
                  {isMsgRoot ? (
                    <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-400 to-orange-500 px-1.5 py-0.5 rounded shadow-[0_0_10px_rgba(251,191,36,0.5)]">
                      <Crown className="w-3 h-3 text-white" />
                      <span className="text-[10px] text-white font-black uppercase tracking-tighter">
                        ROOT
                      </span>
                    </div>
                  ) : isMsgAdmin ? (
                    <div className="flex items-center gap-1 bg-blue-500 px-1.5 py-0.5 rounded">
                      <ShieldCheck className="w-3 h-3 text-white" />
                      <span className="text-[10px] text-white font-bold uppercase tracking-wider">
                        ADMIN
                      </span>
                    </div>
                  ) : (
                    <Sparkles className="w-3 h-3 text-blue-300" />
                  )}

                  <span
                    className={`font-semibold text-sm transition-all duration-300 ${isMsgRoot ? 'text-yellow-300 drop-shadow-[0_0_2px_rgba(251,191,36,0.8)]' : ''
                      }`}
                    style={{ color: isMsgRoot ? undefined : isMsgAdmin ? '#FBBF24' : msg.color }}
                  >
                    {msg.user} {msg.user === currentUser ? '(我)' : ''}
                  </span>

                  {/* 动态显示封禁按钮 */}
                  {showBanButton && (
                    <button
                      onClick={() => setBanModal({ show: true, userUuid: msg.user_uuid, username: msg.user })}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/20 rounded text-red-400 ml-1"
                      title={`封禁用户 (当前权限: ${currentRole})`}
                    >
                      <UserX className="w-3 h-3" />
                    </button>
                  )}

                  {msg.timezone && (
                    <span className="text-[10px] text-white/30 ml-auto whitespace-nowrap">{msg.timezone}</span>
                  )}
                </div>
                <p className={`text-white text-sm leading-relaxed whitespace-pre-wrap break-words ${isMsgRoot ? 'font-medium' : ''}`}>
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
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="想说点什么吗?"
            className="w-full px-3 py-2 bg-black/30 backdrop-blur-sm border-2 border-white/10 rounded-lg focus:outline-none focus:border-white/40 text-white placeholder-white/20 text-sm"
            maxLength={200}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={!message.trim()}
          className={`px-3 rounded-lg transition text-sm font-medium flex items-center gap-1 ${message.trim()
            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg hover:shadow-xl'
            : 'bg-gray-500/30 text-white/30 cursor-not-allowed'
            }`}
        >
          <Send className="w-4 h-4" />
          发送
        </button>
      </div>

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
