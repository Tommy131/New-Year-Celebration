import React, { useState, useRef } from "react";
import { v4 as uuid } from "uuid";
import { ImagePlus, X, Upload } from "lucide-react";
import { Modal } from "../../ui/common/Modal";

export default function UploadPanel({ onUpload, currentUserId }) {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [time, setTime] = useState("");
  const [thoughts, setThoughts] = useState("");
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = () => {
    if (!file) return;

    onUpload({
      id: uuid(),
      userId: currentUserId,
      url: preview,
      time,
      thoughts,
      x: Math.random() * (window.innerWidth - 300) + 50,
      y: Math.random() * (window.innerHeight - 400) + 50,
      rotate: (Math.random() - 0.5) * 20,
      likes: 0,
      comments: [],
      fixed: false,
      scale: 1
    });

    handleClose();
  };

  const handleClose = () => {
    setIsOpen(false);
    setFile(null);
    setPreview(null);
    setTime("");
    setThoughts("");
  };

  return (
    <>
      <div className="upload-trigger">
        <button
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 bg-gradient-to-tr from-red-500 to-orange-500 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform active:scale-95"
          title="上传照片"
        >
          <ImagePlus size={28} />
        </button>
      </div>

      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title="上传美好瞬间"
      >
        <div className="flex flex-col gap-6 py-4">
          <div
            className="w-full h-48 border-2 border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors overflow-hidden relative"
            onClick={() => fileInputRef.current?.click()}
          >
            {preview ? (
              <>
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white"
                  onClick={(e) => { e.stopPropagation(); setPreview(null); setFile(null); }}
                >
                  <X size={16} />
                </button>
              </>
            ) : (
              <>
                <Upload size={32} className="text-white/40 mb-2" />
                <span className="text-white/60">点击或拖拽上传照片</span>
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

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-1 block">拍摄时间</label>
              <input
                placeholder="例如：2024年12月31日 跨年夜"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-red-500/50"
                value={time}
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
    </>
  );
}
