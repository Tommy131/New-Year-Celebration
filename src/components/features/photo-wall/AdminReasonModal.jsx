import React, { useState } from 'react';
import { Modal } from '../../ui/common/Modal';
import { AlertTriangle, Send } from 'lucide-react';

export default function AdminReasonModal({ isOpen, onClose, onConfirm, title, statusLabel }) {
    const [reason, setReason] = useState('');
    const [showError, setShowError] = useState(false);

    const handleConfirm = () => {
        if (!reason.trim()) {
            setShowError(true);
            return;
        }
        onConfirm(reason);
        setReason('');
    };

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={onClose}
                title={title || "管理操作确认"}
            >
                <div className="space-y-4 py-2">
                    <div className="flex items-start gap-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                        <AlertTriangle className="text-red-500 shrink-0" size={20} />
                        <div className="text-sm text-red-200/80">
                            正在对该内容执行 <span className="text-red-400 font-bold">{statusLabel}</span> 操作。
                            此操作将被记录，并且原因会同步告知原作者。
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-white/60 mb-2 px-1">执行原因</label>
                        <textarea
                            autoFocus
                            className={`w-full h-32 bg-white/5 border rounded-xl p-4 text-white focus:outline-none transition-all resize-none ${showError && !reason.trim() ? 'border-red-500' : 'border-white/10 focus:border-red-500/50 focus:bg-white/10'}`}
                            placeholder="例如：图片包含违规信息、内容不实等..."
                            value={reason}
                            onChange={(e) => {
                                setReason(e.target.value);
                                if (e.target.value.trim()) setShowError(false);
                            }}
                        />
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold transition-all"
                        >
                            取消
                        </button>
                        <button
                            onClick={handleConfirm}
                            className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold shadow-lg shadow-red-500/20 transition-all flex items-center justify-center gap-2"
                        >
                            <Send size={18} />
                            确认提交
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="验证失败"
                message="请填写执行原因，以便系统能够公平地将处理原委告知原作者。"
                type="error"
            />
        </>
    );
}
