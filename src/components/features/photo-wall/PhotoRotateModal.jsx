import React from 'react';
import { RotateCcw, RotateCw } from 'lucide-react';
import { Modal } from '../../ui/common/Modal';
import { SecureImage } from '../../ui/common/SecureImage';

export default function PhotoRotateModal({
    photo,
    tempRotation,
    onRotate,
    onConfirm,
    onClose,
    onRotationChange
}) {
    // 确保 tempRotation 是数字类型
    const rotation = typeof tempRotation === 'number' ? tempRotation : 0;

    return (
        <Modal
            isOpen={true}
            onClose={onClose}
            title="调整照片角度"
        >
            <div className="flex flex-col items-center gap-4 sm:gap-6 py-2 sm:py-4">
                {/* 预览区域 */}
                <div className="relative w-full max-w-md aspect-square bg-black/20 rounded-xl overflow-hidden flex items-center justify-center">
                    <div
                        style={{
                            transform: `rotate(${rotation}deg) scale(${photo.scale || 1})`,
                            transition: 'transform 0.3s ease'
                        }}
                        className="max-w-full max-h-full"
                    >
                        <SecureImage
                            src={photo.imageData || photo.url}
                            alt={photo.thoughts}
                            className="max-w-full max-h-full object-contain"
                            style={{ maxHeight: '400px' }}
                        />
                    </div>
                </div>

                {/* 旋转角度显示 */}
                <div className="text-white text-base sm:text-lg font-bold">
                    {rotation.toFixed(0)}°
                </div>

                {/* 旋转滑块 */}
                <div className="w-full px-4 sm:px-6">
                    <input
                        type="range"
                        min="-180"
                        max="180"
                        step="1"
                        value={rotation}
                        onChange={(e) => onRotationChange(parseInt(e.target.value))}
                        className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-red-500"
                        style={{
                            background: rotation > 0
                                ? `linear-gradient(to right, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.1) 50%, #ef4444 50%, #ef4444 ${50 + (rotation / 360) * 100}%, rgba(255, 255, 255, 0.1) ${50 + (rotation / 360) * 100}%, rgba(255, 255, 255, 0.1) 100%)`
                                : rotation < 0
                                    ? `linear-gradient(to right, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.1) ${50 + (rotation / 360) * 100}%, #3b82f6 ${50 + (rotation / 360) * 100}%, #3b82f6 50%, rgba(255, 255, 255, 0.1) 50%, rgba(255, 255, 255, 0.1) 100%)`
                                    : 'rgba(255, 255, 255, 0.1)'
                        }}
                    />
                    <div className="flex justify-between mt-2 text-white/40 text-[10px] sm:text-xs">
                        <span>-180°</span>
                        <span>0°</span>
                        <span>180°</span>
                    </div>
                </div>

                {/* 快速调节按钮 */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => onRotate(-15)}
                        className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/20 text-white"
                        title="向左旋转15°"
                    >
                        <RotateCcw size={20} />
                    </button>

                    <button
                        onClick={() => onRotationChange(0)}
                        className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-all border border-white/20 text-white font-medium"
                    >
                        还原角度
                    </button>

                    <button
                        onClick={() => onRotate(15)}
                        className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/20 text-white"
                        title="向右旋转15°"
                    >
                        <RotateCw size={20} />
                    </button>
                </div>

                {/* 确认按钮 */}
                <button
                    onClick={onConfirm}
                    className="w-full bg-gradient-to-r from-red-500 to-orange-500 text-white py-3 rounded-xl font-bold hover:opacity-90 transition-opacity"
                >
                    确认调整
                </button>
            </div>
        </Modal>
    );
}