import React, { useState, useEffect } from "react";
import { MessageSquare, Heart, Clock, Send, X, Calendar, User, ShieldAlert, Trash2, Edit2, Check } from "lucide-react";
import Image404Placeholder from "./Image404Placeholder";
import ConfirmModal from "../../ui/common/ConfirmModal";
import { SecureImage } from "../../ui/common/SecureImage";
import { filterProfanity } from "../../../utils/profanityFilter";

export default function PhotoViewerModal({
  photo,
  onClose,
  onLike,
  onAddComment,
  onDeleteComment,
  onDeletePhoto,
  onUpdatePhoto,
  currentUserId,
  isAdmin,
  onInspectUser
}) {
  const [comment, setComment] = useState("");
  const [imageError, setImageError] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, commentId: null });
  const [isEditingThoughts, setIsEditingThoughts] = useState(false);
  const [editedThoughts, setEditedThoughts] = useState(photo.thoughts || "");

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

  // 处理发送评论（带脏字过滤）
  const handleSendComment = () => {
    if (comment.trim() && onAddComment) {
      const filteredComment = filterProfanity(comment.trim());
      onAddComment(photo.id, filteredComment);
      setComment("");
    }
  };

  // 处理保存留言编辑
  const handleSaveThoughts = () => {
    if (onUpdatePhoto) {
      const filteredThoughts = filterProfanity(editedThoughts.trim());
      onUpdatePhoto(photo.id, { thoughts: filteredThoughts });
      setIsEditingThoughts(false);
    }
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditedThoughts(photo.thoughts || "");
    setIsEditingThoughts(false);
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
  const photoContent = (
    <>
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

      {/* 上传日期 & 拍摄时间 (并排展示) */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider mb-1">
            <Calendar size={12} />
            上传日期
          </div>
          <p className="text-white/80 text-sm">{photo.createdAt ? new Date(photo.createdAt).toLocaleString('zh-CN') : '未知日期'}</p>
        </div>
        <div>
          <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider mb-1">
            <Clock size={12} />
            拍摄时间
          </div>
          <p className="text-white/80 text-sm">{photo.time || "未知时间"}</p>
        </div>
      </div>

      {/* 作者留言/感想 */}
      <div className="bg-white/5 rounded-xl p-4 border border-white/10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider">
            <MessageSquare size={12} />
            作者留言
          </div>
          {/* 只有作者可以编辑 */}
          {photo.userId === currentUserId && !isEditingThoughts && (
            <button
              onClick={() => setIsEditingThoughts(true)}
              className="text-white/40 hover:text-white/80 transition p-1"
              title="编辑留言"
            >
              <Edit2 size={14} />
            </button>
          )}
        </div>

        {isEditingThoughts ? (
          <div className="space-y-2">
            <textarea
              value={editedThoughts}
              onChange={(e) => setEditedThoughts(e.target.value)}
              className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-white resize-none focus:outline-none focus:border-red-500/50"
              rows="3"
              placeholder="分享你的想法..."
              maxLength="200"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={handleCancelEdit}
                className="px-3 py-1 text-sm text-white/60 hover:text-white transition"
              >
                取消
              </button>
              <button
                onClick={handleSaveThoughts}
                className="px-3 py-1 text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg transition flex items-center gap-1"
              >
                <Check size={14} />
                保存
              </button>
            </div>
          </div>
        ) : (
          <p className="text-white/90 leading-relaxed italic">
            "{photo.thoughts || "这张照片没有留下任何文字..."}"
          </p>
        )}
      </div>

      {/* 点赞按钮 */}
      <button onClick={handleLike} className={`w-full flex items-center justify-center gap-3 border rounded-xl py-4 active:scale-95 transition-all ${photo.isLikedByMe ? 'bg-red-500/20 border-red-500/50' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
        <Heart
          size={20}
          className={photo.isLikedByMe ? "fill-red-500 text-red-500" : "text-white/60"}
        />
        <span className={photo.isLikedByMe ? "text-red-400 font-bold" : "text-white font-bold"}>
          {photo.likes} {photo.isLikedByMe ? '已点赞' : '点赞'}
        </span>
      </button>

      {/* 评论区 */}
      <div className="space-y-4">
        <h4 className="text-white font-bold flex items-center gap-2">
          <MessageSquare size={16} className="text-red-400" />
          评论 ({photo.comments.length})
        </h4>

        {/* 评论列表 - 直接展开 */}
        <div className="space-y-3">
          {photo.comments && photo.comments.length > 0 ? (
            photo.comments.map((c) => (
              <div key={c.id} className="bg-white/5 rounded-xl p-3 border border-white/10 flex justify-between items-center gap-3 hover:bg-white/10 transition-all">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-[10px] font-bold text-red-400 uppercase tracking-tighter ${isAdmin ? 'cursor-pointer hover:underline' : ''}`}
                      onClick={() => isAdmin && onInspectUser && onInspectUser(c.userUuid || c.username)}
                    >
                      {c.username}
                    </span>
                    <span className="text-[10px] text-white/30">
                      {new Date(c.createdAt).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-white/90 text-sm leading-relaxed break-words">{c.text}</p>
                </div>
                {(isAdmin || c.userUuid === currentUserId || c.username === currentUserId) && (
                  <button
                    onClick={() => handleDeleteComment(c.id)}
                    className="shrink-0 p-2 text-white/20 hover:text-red-400 transition-colors"
                    title="删除评论"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))
          ) : (
            <p className="text-white/20 text-center py-8 italic border border-dashed border-white/5 rounded-xl text-sm">还没有评论，快来抢沙发吧~</p>
          )}
        </div>

        {/* 评论输入框 (放在最后) */}
        <div className="relative pt-2">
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
            className="absolute right-3 bottom-3 text-white/40 active:text-red-400 transition-colors"
            onClick={handleSendComment}
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {/* 管理员/所有者 删除照片按钮 */}
      {(isAdmin || photo.userId === currentUserId) && (
        <div className="pt-6 border-t border-white/10 flex justify-center">
          <button
            onClick={onDeletePhoto}
            className="flex items-center gap-2 px-8 py-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all font-black text-sm border border-red-500/20"
          >
            <Trash2 size={18} />
            删除这张照片
          </button>
        </div>
      )}
    </>
  );

  return (
    <div className="fixed inset-0 z-[10010] bg-black/95 backdrop-blur-xl flex flex-col md:flex-row overflow-hidden">
      {/* 滚动条美化样式 */}
      <style>{`
        .custom-viewer-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-viewer-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-viewer-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #ef4444 0%, #dc2626 100%);
          border-radius: 10px;
        }
        .custom-viewer-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #dc2626 0%, #b91c1c 100%);
        }
      `}</style>

      {isMobile ? (
        /* 移动端/低DPI 布局：整体滚动，Header 悬浮 */
        <div className="h-full w-full flex flex-col bg-black overflow-hidden relative">
          {/* 悬浮关闭按钮 - Z-index 确保在最前 */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/50 backdrop-blur-md text-white border border-white/10 shadow-2xl active:scale-90 transition-all"
          >
            <X size={24} />
          </button>

          {/* 主滚动区域 */}
          <div className="flex-1 overflow-y-auto custom-viewer-scrollbar touch-pan-y">
            {/* 照片展示区 - 确保图片不被裁剪且下方留出空间 */}
            <div className="w-full bg-black flex items-center justify-center items-center p-2">
              {photo.imageData ? (
                <SecureImage
                  src={photo.imageData}
                  alt=""
                  className="w-80 h-auto max-h-[70vh] object-contain shadow-2xl"
                  onError={() => setImageError(true)}
                  showWatermark={false}
                />
              ) : (
                <div className="w-full h-[50vh] flex items-center justify-center bg-gray-900/50">
                  <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>

            {/* 内容区 - 使用明显的背景色区分，并添加更大的底部间距 */}
            <div className="relative z-10 bg-gradient-to-b from-gray-900 to-black border-t border-white/10 shadow-[0_-20px_40px_rgba(0,0,0,0.8)]">
              <div className="p-5 space-y-6 pb-20">
                {photoContent}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 桌面端 布局：左固定右滚动 */
        <>
          {/* 关闭按钮 (桌面专用位置) */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 z-30 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all hover:scale-110"
            title="关闭 (ESC)"
          >
            <X size={24} />
          </button>

          {/* 左侧：照片大图 (70%) - 固定 */}
          <div className="w-[70%] h-full flex items-center justify-center p-8 bg-black/40">
            {photo.imageData ? (
              <SecureImage
                src={photo.imageData}
                alt=""
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                onError={() => setImageError(true)}
                showWatermark={false}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          {/* 右侧：信息面板 (30%) - 整体滚动 */}
          <div className="w-[30%] min-w-[320px] h-full bg-gradient-to-b from-black/60 to-black/80 backdrop-blur-md border-l border-white/10 overflow-y-auto p-6 space-y-6 custom-viewer-scrollbar">
            {photoContent}
          </div>
        </>
      )}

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
