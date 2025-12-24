import React, { useState, useRef, useEffect } from "react";
import { X, Upload } from "lucide-react";
import { Modal } from "../../ui/common/Modal";

export default function UploadPanel({ onUpload, isOpen, onOpenChange }) {
  // 获取今天的日期 (YYYY-MM-DD)
  const getTodayDate = () => new Date().toISOString().split('T')[0];

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [time, setTime] = useState(getTodayDate());
  const [thoughts, setThoughts] = useState("");
  const [errorMsg, setErrorMsg] = useState(null);
  const fileInputRef = useRef(null);

  // 当打开时，确保日期重置为今天
  useEffect(() => {
    if (isOpen) {
      setTime(getTodayDate());
    }
  }, [isOpen]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // 校验文件类型，与后端保持一致
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(selectedFile.type)) {
        setErrorMsg('只允许上传图片文件 (jpeg, jpg, png, gif, webp)');
        // 清除输入框
        e.target.value = '';
        return;
      }

      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = () => {
    if (!file) return;

    // 优化照片位置生成：在画布中央区域随机分布
    // 画布总尺寸：4000x2500
    // 中央区域：x: 1500-2500 (1000px宽), y: 800-1700 (900px高)
    // 这样新照片更容易被发现，特别是在移动端
    const centerX = 1500 + Math.random() * 1000;
    const centerY = 800 + Math.random() * 900;

    onUpload({
      file,  // 传递文件对象
      time,
      thoughts,
      x: centerX,
      y: centerY
    });

    handleClose();
  };

  const handleClose = () => {
    onOpenChange(false);
    setFile(null);
    setPreview(null);
    setTime(getTodayDate());
    setThoughts("");
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title="上传美好瞬间"
      >
        <div className="flex flex-col gap-4 sm:gap-6 py-2 sm:py-4">
          <div
            className="w-full h-36 sm:h-48 border-2 border-dashed border-white/20 rounded-lg sm:rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors overflow-hidden relative"
            onClick={() => fileInputRef.current?.click()}
          >
            {preview ? (
              <>
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 p-1 bg-black/50 rounded-full text-white"
                  onClick={(e) => { e.stopPropagation(); setPreview(null); setFile(null); }}
                >
                  <X size={14} className="sm:w-4 sm:h-4" />
                </button>
              </>
            ) : (
              <>
                <Upload size={24} className="sm:w-8 sm:h-8 text-white/40 mb-1 sm:mb-2" />
                <span className="text-xs sm:text-sm text-white/60">点击或拖拽上传照片</span>
              </>
            )}
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          <div className="space-y-3 sm:space-y-4">
            <div>
              <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-1 block">拍摄日期</label>
              <input
                type="date"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-red-500/50 [color-scheme:dark]"
                value={time}
                max={getTodayDate()}
                onChange={e => setTime(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-1 block">拍摄感想</label>
              <textarea
                placeholder="记录下的这一刻..."
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-red-500/50 h-24 resize-none"
                value={thoughts}
                onChange={e => setThoughts(e.target.value)}
              />
            </div>
          </div>

          <button
            disabled={!file}
            onClick={handleSubmit}
            className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${file
              ? "bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg hover:opacity-90 active:scale-95"
              : "bg-white/5 text-white/20 cursor-not-allowed"
              }`}
          >
            <Upload size={20} />
            发布到照片墙
          </button>
        </div>
      </Modal>

      {errorMsg && (
        <Modal
          isOpen={!!errorMsg}
          onClose={() => setErrorMsg(null)}
          title="上传失败"
          type="error"
        >
          <div className="py-4 text-center">
            <p className="text-white/80 mb-6">
              {errorMsg}
            </p>
            <button
              onClick={() => setErrorMsg(null)}
              className="w-full bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-medium transition-all"
            >
              我知道了
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
