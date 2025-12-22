import React from 'react';
import { Settings, Sparkles, X, PartyPopper } from 'lucide-react';

const TIME_PRESETS = {
  midnight: { label: '深夜 (0:00)', hour: 0, minute: 0, icon: '🌙' },
  dawn: { label: '凌晨 (3:00)', hour: 3, minute: 0, icon: '🌃' },
  preSunrise: { label: '日出前 (5:45)', hour: 5, minute: 45, icon: '🌄' },
  sunrise: { label: '日出 (6:45)', hour: 6, minute: 45, icon: '🌅' },
  morning: { label: '上午 (9:00)', hour: 9, minute: 0, icon: '☀️' },
  noon: { label: '中午 (12:00)', hour: 12, minute: 0, icon: '🌤️' },
  afternoon: { label: '下午 (15:00)', hour: 15, minute: 0, icon: '☁️' },
  dusk: { label: '黄昏 (16:30)', hour: 16, minute: 30, icon: '🌆' },
  evening: { label: '傍晚 (17:30)', hour: 17, minute: 30, icon: '🌇' },
  night: { label: '晚上 (19:00)', hour: 19, minute: 0, icon: '🌃' },
};

export const TestPanel = ({ onTimeChange, onTriggerFireworks, onTriggerNewYear, currentPreset, isOpen, onClose }) => {
  const handlePresetChange = (presetKey) => {
    const preset = TIME_PRESETS[presetKey];
    onTimeChange(preset.hour, preset.minute);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-gray-900 border border-white/20 text-white p-6 rounded-3xl shadow-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-400" />
            环境测试面板
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full text-white/60 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 季节说明 */}
        <div className="mb-6 bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4">
          <p className="text-sm text-blue-300 font-bold mb-1 flex items-center gap-2">
            <span className="text-lg">❄️</span> 冬季模式已启用
          </p>
          <p className="text-xs text-blue-100/60 leading-relaxed">
            天黑时间已调整为冬季标准，背景会根据设置平滑过渡。
          </p>
        </div>

        {/* 时间预设选择 */}
        <div className="mb-6">
          <label className="block text-xs font-bold uppercase tracking-widest mb-3 text-white/40 ml-1">
            切换场景时间
          </label>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(TIME_PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => handlePresetChange(key)}
                className={`px-3 py-3 rounded-xl text-sm font-medium transition-all flex items-center gap-2 border ${currentPreset === key
                  ? 'bg-blue-600 border-blue-400 text-white shadow-lg'
                  : 'bg-white/5 border-white/5 hover:bg-white/10 text-white/70'
                  }`}
              >
                <span className="text-lg">{preset.icon}</span>
                <span className="truncate">{preset.label.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 特效测试按钮 */}
        <div className="border-t border-white/10 pt-6 space-y-3">
          <button
            onClick={onTriggerFireworks}
            className="w-full bg-gradient-to-r from-pink-500 to-orange-500 text-white py-3.5 rounded-2xl font-black hover:brightness-110 transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 shadow-xl"
          >
            <Sparkles className="w-5 h-5" />
            立即燃放烟花 🎆
          </button>

          <button
            onClick={onTriggerNewYear}
            className="w-full bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 text-white py-3.5 rounded-2xl font-black hover:brightness-110 transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 shadow-xl border border-yellow-400/30"
          >
            <PartyPopper className="w-5 h-5" />
            触发新年特效 🏮
          </button>
        </div>

        <p className="mt-6 text-[10px] text-center text-white/20 uppercase tracking-[0.2em] font-bold">
          Environment Simulation v2.1
        </p>
      </div>
    </div>
  );
};
