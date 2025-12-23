import React, { useState, useEffect } from "react";
import { MessageSquare, Heart, Clock, Send, X, Calendar, User, ShieldAlert, Trash2 } from "lucide-react";
import Image404Placeholder from "./Image404Placeholder";
import { secureImageService } from "./services/secureImageService";
import ConfirmModal from "../../ui/common/ConfirmModal";

export default function PhotoViewerModal({
  photo,
  onClose,
  onLike,
  onAddComment,
  onDeleteComment,
  onDeletePhoto,
  currentUserId,
  isAdmin,
  onInspectUser
}) {
  const [comment, setComment] = useState("");
  const [imageError, setImageError] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [displayUrl, setDisplayUrl] = useState('');
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, commentId: null });

  // 处理安全图片加载 (Blob 加密)
  useEffect(() => {
    let isMounted = true;

    const loadSecureImage = async () => {
      if (!photo.url) return;
      const url = await secureImageService.getSecureUrl(photo.url);
      if (isMounted) {
        setDisplayUrl(url);
      }
    };

    loadSecureImage();

    return () => {
      isMounted = false;
    };
  }, [photo.url]);

  // 检测设备类型
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 处理点赞
  const handleLike = () => {
    if (onLike) {
      onLike(photo.id);
    }
  };

  // 处理发送评论
  const handleSendComment = () => {
    if (comment.trim() && onAddComment) {
      onAddComment(photo.id, comment.trim());
      setComment("");
    }
  };

  // 处理删除评论
  const handleDeleteComment = (commentId) => {
    setConfirmModal({ isOpen: true, commentId });
  };

  const handleConfirmDelete = () => {
    if (confirmModal.commentId) {
      onDeleteComment(photo.id, confirmModal.commentId);
    }
    setConfirmModal({ isOpen: false, commentId: null });
  };

  // 移动端全屏上下布局
  if (isMobile) {
    return (
      <div className="fixed inset-0 z-[10010] bg-black flex flex-col">
        {/* 上方：照片区域 */}
        <div className="relative flex-shrink-0">
          {/* 关闭按钮 */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/50 backdrop-blur-sm text-white transition-all active:scale-95"
          >
            <X size={24} />
          </button>

          {/* 照片 */}
          <div className="relative">
            {imageError ? (
              <div className="w-full h-[50vh] flex items-center justify-center bg-gray-900">
                <Image404Placeholder />
              </div>
            ) : (
              <img
                src={displayUrl || photo.url}
                alt=""
                className="w-full h-[50vh] object-cover"
                onError={() => setImageError(true)}
              />
            )}

            {/* 照片信息遮罩 */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent p-4 pt-12">
              <div className="space-y-2">
                {/* 作者 */}
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm ${isAdmin ? 'cursor-pointer hover:scale-110 transition-transform' : ''}`}
                    onClick={() => isAdmin && onInspectUser && onInspectUser(photo.userId)}
                  >
                    {photo.userId?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span
                    className={`text-white font-bold ${isAdmin ? 'cursor-pointer hover:text-red-400' : ''}`}
                    onClick={() => isAdmin && onInspectUser && onInspectUser(photo.userId)}
                  >
                    {photo.userId || "匿名用户"}
                  </span>
                </div>

                {/* 时间信息 */}
                <div className="flex items-center gap-4 text-xs text-white/70">
                  <div className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span>{photo.createdAt ? new Date(photo.createdAt).toLocaleDateString('zh-CN') : '未知日期'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} />
                    <span>{photo.time || "未知"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 下方：信息和互动区域 */}
        <div className="flex-1 overflow-y-auto bg-gradient-to-b from-gray-900 to-black">
          <div className="p-4 space-y-4">
            {/* 违规状态显示 */}
            {photo.isViolated && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex gap-3 items-start">
                <ShieldAlert className="text-red-500 shrink-0" size={20} />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-red-400">内容审计未通过</div>
                  <div className="text-xs text-red-200/60 leading-relaxed">
                    原因：{photo.violationReason || "内容可能包含不适宜信息。"}
                  </div>
                </div>
              </div>
            )}

            {/* 作者留言/感想 */}
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider mb-2">
                <MessageSquare size={12} />
                作者留言
              </div>
              <p className="text-white/90 leading-relaxed">
                {photo.thoughts || "这张照片没有留下任何文字..."}
              </p>
            </div>

            {/* 点赞按钮 */}
            <button onClick={handleLike} className={`w-full flex items-center justify-center gap-3 border rounded-xl py-3 active:scale-95 transition-all ${photo.isLikedByMe ? 'bg-red-500/20 border-red-500/50' : 'bg-white/5 border-white/10'}`}>
              <Heart
                size={20}
                className={photo.isLikedByMe ? "fill-red-500 text-red-500" : "text-white/60"}
              />
              <span className={photo.isLikedByMe ? "text-red-400 font-bold" : "text-white font-bold"}>
                {photo.likes} {photo.isLikedByMe ? '已点赞' : '点赞'}
              </span>
            </button>

            {/* 评论区 */}
            <div>
              <h4 className="text-white font-bold flex items-center gap-2 mb-3">
                <MessageSquare size={16} className="text-red-400" />
                评论 ({photo.comments.length})
              </h4>

              {/* 评论列表 */}
              <div className="space-y-3 mb-4">
                {photo.comments && photo.comments.length > 0 ? (
                  photo.comments.map((c) => (
                    <div key={c.id} className="bg-white/5 rounded-xl p-3 border border-white/10 flex justify-between items-center gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`text-[10px] font-bold text-red-400 uppercase tracking-tighter ${isAdmin ? 'cursor-pointer hover:underline' : ''}`}
                            onClick={() => isAdmin && onInspectUser && onInspectUser(c.userUuid || c.username)}
                          >
                            {c.username}
                          </span>
                          <span className="text-[9px] text-white/30">{c.createdAt ? new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                        </div>
                        <p className="text-white/80 text-sm leading-relaxed">{c.text}</p>
                      </div>
                      {(isAdmin || c.userUuid === currentUserId) && (
                        <button
                          onClick={() => handleDeleteComment(c.id)}
                          className="p-2 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-400/10 transition-all shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 text-white/20 text-sm italic bg-white/5 rounded-2xl border border-dashed border-white/10">
                    暂无评论，快来抢沙发吧~
                  </div>
                )}
              </div>

              {/* 评论输入 */}
              <div className="relative">
                <input
                  placeholder="发表评论..."
                  className="w-full bg-white/10 border border-white/20 rounded-xl pl-4 pr-12 py-3 text-white text-sm focus:outline-none focus:border-red-500/50 focus:bg-white/15"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSendComment();
                    }
                  }}
                />
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 active:text-red-400 transition-colors"
                  onClick={handleSendComment}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <ConfirmModal
          isOpen={confirmModal.isOpen}
          onClose={() => setConfirmModal({ isOpen: false, commentId: null })}
          onConfirm={handleConfirmDelete}
          title="删除评论"
          message="确定要删除这条评论吗？此操作无法撤销。"
        />

        {/* 管理员/所有者 删除照片按钮 */}
        {(isAdmin || photo.userId === currentUserId) && (
          <div className="p-4 flex justify-center bg-black/40 border-t border-white/10">
            <button
              onClick={onDeletePhoto}
              className="flex items-center gap-2 px-8 py-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all font-black text-sm border border-red-500/20"
            >
              <Trash2 size={18} />
              删除这张照片
            </button>
          </div>
        )}
      </div>
    );
  }

  // 桌面端/平板全屏布局
  return (
    <div className="fixed inset-0 z-[10010] bg-black/95 backdrop-blur-xl">
      {/* 关闭按钮 */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all hover:scale-110"
        title="关闭 (ESC)"
      >
        <X size={24} />
      </button>

      <div className="h-full flex">
        {/* 左侧：照片大图 (70%) */}
        <div className="w-[70%] flex items-center justify-center p-8">
          {imageError ? (
            <div className="w-full h-full max-w-full max-h-[90vh] flex items-center justify-center bg-gray-900 rounded-lg">
              <Image404Placeholder />
            </div>
          ) : (
            <img
              src={displayUrl || photo.url}
              alt=""
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
              onError={() => setImageError(true)}
            />
          )}
        </div>

        {/* 右侧：信息面板 (30%) */}
        <div className="w-[30%] min-w-[320px] bg-gradient-to-b from-black/60 to-black/80 backdrop-blur-md border-l border-white/10 flex flex-col">
          {/* 上半部分：照片信息 */}
          <div className="flex-shrink-0 p-6 space-y-6">
            {/* 顶部的违规状态 (桌面端) */}
            {photo.isViolated && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex gap-3 items-start">
                <ShieldAlert className="text-red-500 shrink-0" size={20} />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-red-400">内容审计未通过</div>
                  <div className="text-xs text-red-200/60 leading-relaxed">
                    原因：{photo.violationReason || "内容可能包含不适宜信息。"}
                  </div>
                </div>
              </div>
            )}

            {/* 作者信息 */}
            <div
              className={`flex items-center gap-3 ${isAdmin ? 'cursor-pointer group/uploader' : ''}`}
              onClick={() => isAdmin && onInspectUser && onInspectUser(photo.userId)}
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-red-500/20 group-hover/uploader:scale-110 transition-transform">
                {photo.userId?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div>
                <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider">
                  <User size={12} />
                  作者
                </div>
                <p className="text-white font-bold group-hover/uploader:text-red-400 transition-colors">{photo.userId || "匿名用户"}</p>
              </div>
            </div>

            {/* 上传日期 */}
            <div>
              <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider mb-1">
                <Calendar size={12} />
                上传日期
              </div>
              <p className="text-white/80">{photo.createdAt ? new Date(photo.createdAt).toLocaleString('zh-CN') : '未知日期'}</p>
            </div>

            {/* 拍摄时间 */}
            <div>
              <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider mb-1">
                <Clock size={12} />
                拍摄时间
              </div>
              <p className="text-white/80">{photo.time || "未知时间"}</p>
            </div>

            {/* 感想/留言 */}
            <div>
              <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider mb-2">
                <MessageSquare size={12} />
                作者留言
              </div>
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <p className="text-white/90 italic leading-relaxed">
                  "{photo.thoughts || "这张照片没有留下任何文字..."}"
                </p>
              </div>
            </div>

            {/* 管理员/所有者 快速管理按钮 - 居中排列 */}
            {(isAdmin || photo.userId === currentUserId) && (
              <div className="pt-2 flex justify-center">
                <button
                  onClick={onDeletePhoto}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all font-bold text-sm border border-red-500/20 shadow-lg shadow-red-500/10"
                >
                  <Trash2 size={16} />
                  删除这张照片
                </button>
              </div>
            )}
          </div>

          {/* 下半部分：互动区域 */}
          <div className="flex-1 flex flex-col border-t border-white/10 overflow-hidden">
            {/* 点赞 */}
            <div className="flex-shrink-0 p-6 border-b border-white/10">
              <button
                onClick={handleLike}
                className={`w-full flex items-center justify-center gap-3 border rounded-xl py-3 transition-all group ${photo.isLikedByMe ? 'bg-red-500/20 border-red-500/50' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
              >
                <Heart
                  size={20}
                  className={`transition-all ${photo.isLikedByMe ? "fill-red-500 text-red-500" : "text-white/60 group-hover:text-red-400"}`}
                />
                <span className={photo.isLikedByMe ? "text-red-400 font-bold" : "text-white font-bold"}>
                  {photo.likes} {photo.isLikedByMe ? '已点赞' : '点赞'}
                </span>
              </button>
            </div>

            {/* 评论区 */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-shrink-0 px-6 py-4">
                <h4 className="text-white font-bold flex items-center gap-2">
                  <MessageSquare size={16} className="text-red-400" />
                  评论 ({photo.comments?.length || 0})
                </h4>
              </div>

              {/* 评论列表 */}
              <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-4">
                {photo.comments && photo.comments.length > 0 ? (
                  photo.comments.map((c) => (
                    <div key={c.id} className="bg-white/5 rounded-xl p-4 border border-white/10 group/comment relative">
                      <div className="flex justify-between items-center gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span
                              className={`text-xs font-black text-red-400 uppercase tracking-tight ${isAdmin ? 'cursor-pointer hover:underline' : ''}`}
                              onClick={() => isAdmin && onInspectUser && onInspectUser(c.userUuid || c.username)}
                            >
                              {c.username}
                            </span>
                            <span className="text-[10px] text-white/30">{c.createdAt ? new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                          </div>
                          <p className="text-white/80 text-sm leading-relaxed">{c.text}</p>
                        </div>
                        {(isAdmin || c.userUuid === currentUserId) && (
                          <button
                            onClick={() => handleDeleteComment(c.id)}
                            className="p-1.5 rounded-lg text-white/0 group-hover/comment:text-white/20 hover:text-red-400 hover:bg-red-400/10 transition-all shrink-0"
                            title="删除评论"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-white/20 text-sm italic border-2 border-dashed border-white/5 rounded-2xl">
                    暂无评论，快来抢沙发吧~
                  </div>
                )}
              </div>

              {/* 评论输入 */}
              <div className="flex-shrink-0 p-6 border-t border-white/10 bg-black/40">
                <div className="relative">
                  <input
                    placeholder="发表评论..."
                    className="w-full bg-white/10 border border-white/20 rounded-xl pl-4 pr-12 py-3 text-white text-sm focus:outline-none focus:border-red-500/50 focus:bg-white/15 transition-all"
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleSendComment();
                      }
                    }}
                  />
                  <button
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-red-400 transition-colors"
                    onClick={handleSendComment}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, commentId: null })}
        onConfirm={handleConfirmDelete}
        title="删除评论"
        message="确定要删除这条评论吗？此操作无法撤销。"
      />
    </div>
  );
}
