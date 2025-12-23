import React from 'react';
import { Settings, X } from 'lucide-react';
import { cn } from '../../../utils/classNames';
import { TIME_PRESETS } from '../../../utils/timePresets';
import { EFFECT_ACTIONS } from './effectActions';
import { EffectButton } from './EffectButton';

export const TestPanel = ({
    onTimeChange,
    onTriggerFireworks,
    onTriggerNewYear,
    onTriggerCountdown,
    onReset,
    currentPreset,
    testMode,
    isOpen,
    onClose
}) => {
    const [customSeconds, setCustomSeconds] = React.useState('15');

    const handlePresetChange = (presetKey) => {
        const preset = TIME_PRESETS[presetKey];
        if (!preset) return;
        onTimeChange(preset.hour, preset.minute);
    };

    const handleCountdownStart = () => {
        const secs = parseInt(customSeconds);
        if (isNaN(secs) || secs < 1) return;
        onTriggerCountdown(secs);
    };

    const getEffectHandler = (actionId) => {
        switch (actionId) {
            case 'fireworks': return onTriggerFireworks;
            case 'newYear': return onTriggerNewYear;
            default: return () => { };
        }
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

                {/* Reset Status */}
                {testMode && (
                    <button
                        onClick={onReset}
                        className="w-full mb-6 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all group"
                    >
                        <span className="group-hover:rotate-180 transition-transform duration-500">🔄</span>
                        恢复到正常实时状态
                    </button>
                )}

                {/* Season Notice */}
                {!testMode && (
                    <div className="mb-6 bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4">
                        <p className="text-sm text-blue-300 font-bold mb-1 flex items-center gap-2">
                            <span className="text-lg">❄️</span> 实时模式运行中
                        </p>
                        <p className="text-xs text-blue-100/60 leading-relaxed">
                            背景会根据真实当地时间平滑过渡，支持夏/冬令时自动补正。
                        </p>
                    </div>
                )}

                {/* Time Preset Selection */}
                <div className="mb-6">
                    <label className="block text-xs font-bold uppercase tracking-widest mb-3 text-white/40 ml-1">
                        快速预设场景
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        {Object.entries(TIME_PRESETS).map(([key, preset]) => (
                            <button
                                key={key}
                                onClick={() => handlePresetChange(key)}
                                className={cn(
                                    'px-3 py-3 rounded-xl text-sm font-medium transition-all flex items-center gap-2 border',
                                    currentPreset === key && testMode
                                        ? 'bg-blue-600 border-blue-400 text-white shadow-lg'
                                        : 'bg-white/5 border-white/5 hover:bg-white/10 text-white/70'
                                )}
                            >
                                <span className="text-lg">{preset.icon}</span>
                                <span className="truncate">{preset.label.split(' ')[0]}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Effect Test Buttons */}
                <div className="border-t border-white/10 pt-6 space-y-4">
                    {/* 自定义倒计时输入 */}
                    <div className="space-y-2">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">
                            手动设置倒计时 (秒)
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                value={customSeconds}
                                onChange={(e) => setCustomSeconds(e.target.value)}
                                placeholder="输入秒数..."
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm font-bold focus:outline-none focus:border-purple-500 transition-colors"
                            />
                            <button
                                onClick={handleCountdownStart}
                                className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-purple-500/20"
                            >
                                开始模拟
                            </button>
                        </div>
                    </div>

                    {EFFECT_ACTIONS.filter(a => a.id !== 'countdown').map((action) => (
                        <EffectButton
                            key={action.id}
                            label={action.label}
                            onClick={getEffectHandler(action.id)}
                            icon={action.icon}
                            gradient={action.gradient}
                        />
                    ))}
                </div>

                <p className="mt-6 text-[10px] text-center text-white/20 uppercase tracking-[0.2em] font-bold">
                    Environment Simulation v3.0
                </p>
            </div>
        </div>
    );
};
