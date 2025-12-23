import React, { useState } from "react";
import { MessageSquare, Heart, Clock, Send } from "lucide-react";
import { Modal } from "../../ui/common/Modal";
import Image404Placeholder from "./Image404Placeholder";

export default function PhotoViewerModal({ photo, onClose }) {
  const [comment, setComment] = useState("");
  const [imageError, setImageError] = useState(false);

  return (
    <Modal
      isOpen={!!photo}
      onClose={onClose}
      title="照片详情"
    >
      {/* 添加滚动容器和最大高度限制 */}
      <div className="max-h-[70vh] md:max-h-[80vh] overflow-y-auto">
        <div className="photo-viewer-modal">
          <div className="photo-viewer-image">
            {imageError ? (
              <div className="w-full h-64 flex items-center justify-center bg-gray-900 rounded-lg">
                <Image404Placeholder />
              </div>
            ) : (
              <img
                src={photo.url}
                alt=""
                onError={() => setImageError(true)}
              />
            )}
          </div>

          <div className="photo-viewer-info">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider mb-1">
                  <Clock size={12} />
                  拍摄时间
                </div>
                <p className="text-white font-medium">{photo.time || "未知时间"}</p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-wider mb-1">
                  <MessageSquare size={12} />
                  感想
                </div>
                <p className="text-white/80 italic leading-relaxed">
                  "{photo.thoughts || "这张照片没有留下任何文字..."}"
                </p>
              </div>

              <div className="pt-4 border-t border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-white font-bold flex items-center gap-2">
                    <MessageSquare size={16} className="text-red-400" />
                    互动交流
                  </h4>
                  <button className="flex items-center gap-1 text-white/60 hover:text-red-400 transition-colors">
                    <Heart size={18} className={photo.likes > 0 ? "fill-red-400 text-red-400" : ""} />
                    <span className="text-sm font-bold">{photo.likes}</span>
                  </button>
                </div>

                <div className="comment-list">
                  {photo.comments.length > 0 ? (
                    photo.comments.map((c, i) => (
                      <div key={i} className="comment-item">
                        <p className="text-white/80">{c}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-white/20 text-sm italic">
                      暂无评论，快来抢沙发吧~
                    </div>
                  )}
                </div>

                <div className="mt-4 relative">
                  <input
                    placeholder="发表评论..."
                    className="w-full bg-white/5 border border-white/10 rounded-lg pl-4 pr-12 py-2 text-white text-sm focus:outline-none focus:border-red-500/50"
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && comment.trim()) {
                        // Logic for adding comment would go here
                        setComment("");
                      }
                    }}
                  />
                  <button
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40 hover:text-red-400 transition-colors"
                    onClick={() => setComment("")}
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
