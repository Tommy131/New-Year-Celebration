import React from 'react';
import { Modal } from './Modal';
import { AlertCircle } from 'lucide-react';

export default function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "确定",
    cancelText = "取消",
    type = "warning"
}) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title || "确认操作"}
            type={type}
        >
            <div className="space-y-6 py-2">
                <div className="flex items-start gap-4 p-4 bg-white/5 border border-white/10 rounded-2xl">
                    <div className={`p-2 rounded-xl bg-${type === 'error' ? 'red' : 'orange'}-500/20`}>
                        <AlertCircle className={`text-${type === 'error' ? 'red' : 'orange'}-500`} size={24} />
                    </div>
                    <div className="text-white/80 leading-relaxed pt-1">
                        {message}
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold transition-all border border-white/10"
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        className={`flex-1 px-4 py-3 rounded-xl bg-gradient-to-r ${type === 'error' ? 'from-red-500 to-rose-500' : 'from-orange-500 to-red-500'} hover:opacity-90 text-white font-bold shadow-lg transition-all flex items-center justify-center gap-2`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
