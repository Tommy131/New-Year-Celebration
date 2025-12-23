import React, { useState, useEffect } from "react";
import { MessageSquare, Heart, Clock, Send, X, Calendar, User } from "lucide-react";
import { Modal } from "../../ui/common/Modal";
import Image404Placeholder from "./Image404Placeholder";

export default function PhotoViewerModal({ photo, onClose }) {
  const [comment, setComment] = useState("");
  const [imageError, setImageError] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // 检测设备类型
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 移动端全屏上下布局
  if (isMobile) {
    return (
      <div className="fixed inset-0 z-[10001] bg-black flex flex-col">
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
                src={photo.url}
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
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                    {photo.userId?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-white font-bold">{photo.userId || "匿名用户"}</span>
                </div>

                {/* 时间信息 */}
                <div className="flex items-center gap-4 text-xs text-white/70">
                  <div className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span>{new Date(photo.id).toLocaleDateString('zh-CN')}</span>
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
            <button className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 rounded-xl py-3 active:scale-95 transition-all">
              <Heart
                size={20}
                className={photo.likes > 0 ? "fill-red-400 text-red-400" : "text-white/60"}
              />
              <span className="text-white font-bold">{photo.likes} 人喜欢</span>
            </button>

            {/* 评论区 */}
            <div>
              <h4 className="text-white font-bold flex items-center gap-2 mb-3">
                <MessageSquare size={16} className="text-red-400" />
                评论 ({photo.comments.length})
              </h4>

              {/* 评论列表 */}
              <div className="space-y-2 mb-4">
                {photo.comments.length > 0 ? (
                  photo.comments.map((c, i) => (
                    <div key={i} className="bg-white/5 rounded-lg p-3 border border-white/10">
                      <p className="text-white/80 text-sm">{c}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-white/20 text-sm italic">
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
                    if (e.key === 'Enter' && comment.trim()) {
                      setComment("");
                    }
                  }}
                />
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 active:text-red-400 transition-colors"
                  onClick={() => {
                    if (comment.trim()) {
                      setComment("");
                    }
                  }}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 桌面端/平板全屏布局
  return (
    <div className="fixed inset-0 z-[10001] bg-black/95 backdrop-blur-xl">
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
              src={photo.url}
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
            {/* 作者信息 */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold text-lg">
                {photo.userId?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div>
                <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider">
                  <User size={12} />
                  作者
                </div>
                <p className="text-white font-bold">{photo.userId || "匿名用户"}</p>
              </div>
            </div>

            {/* 上传日期 */}
            <div>
              <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider mb-1">
                <Calendar size={12} />
                上传日期
              </div>
              <p className="text-white/80">{new Date(photo.id).toLocaleString('zh-CN')}</p>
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
          </div>

          {/* 下半部分：互动区域 */}
          <div className="flex-1 flex flex-col border-t border-white/10 overflow-hidden">
            {/* 点赞 */}
            <div className="flex-shrink-0 p-6 border-b border-white/10">
              <button className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-red-500/20 to-orange-500/20 hover:from-red-500/30 hover:to-orange-500/30 border border-red-500/30 rounded-xl py-3 transition-all group">
                <Heart
                  size={20}
                  className={`transition-all ${photo.likes > 0 ? "fill-red-400 text-red-400" : "text-white/60 group-hover:text-red-400"}`}
                />
                <span className="text-white font-bold">{photo.likes} 人喜欢</span>
              </button>
            </div>

            {/* 评论区 */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-shrink-0 px-6 py-4">
                <h4 className="text-white font-bold flex items-center gap-2">
                  <MessageSquare size={16} className="text-red-400" />
                  评论 ({photo.comments.length})
                </h4>
              </div>

              {/* 评论列表 */}
              <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-3">
                {photo.comments.length > 0 ? (
                  photo.comments.map((c, i) => (
                    <div key={i} className="bg-white/5 rounded-lg p-3 border border-white/10">
                      <p className="text-white/80 text-sm">{c}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-white/20 text-sm italic">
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
                      if (e.key === 'Enter' && comment.trim()) {
                        setComment("");
                      }
                    }}
                  />
                  <button
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-red-400 transition-colors"
                    onClick={() => {
                      if (comment.trim()) {
                        setComment("");
                      }
                    }}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
