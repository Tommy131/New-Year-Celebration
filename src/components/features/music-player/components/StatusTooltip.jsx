import React from 'react';
import { Music } from 'lucide-react';

const StatusTooltip = ({ position, onClose }) => (
    <div className={`absolute ${position === 'left' ? '-right-72' : '-left-72'} top-1/2 -translate-y-1/2 animate-bounce`}>
        <div className="relative bg-white rounded-2xl shadow-2xl p-4 w-64">
            {/* 气泡箭头 */}
            <div className={`absolute top-1/2 -translate-y-1/2 ${position === 'left' ? '-left-2' : '-right-2'} w-4 h-4 bg-white transform rotate-45`}></div>

            {/* 内容 */}
            <div className="relative">
                <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Music className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-800 mb-1">🎵 音乐播放器</h4>
                        <p className="text-sm text-gray-600">点击按钮展开播放器，享受音乐吧！</p>
                    </div>
                </div>

                <div className="space-y-2 text-xs text-gray-500 mb-3">
                    <p>• 🎚️ 拖动顶部可调整位置</p>
                    <p>• ↔️ 可切换左右侧停靠</p>
                    <p>• 📋 支持播放列表展开</p>
                </div>

                <button
                    onClick={onClose}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-2 rounded-lg font-medium hover:shadow-lg transition-shadow no-drag"
                >
                    知道了
                </button>
            </div>
        </div>
    </div>
);

export default StatusTooltip;
