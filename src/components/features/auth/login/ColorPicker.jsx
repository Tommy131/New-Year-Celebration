import React, { useState, useEffect, useRef } from 'react';
import { Palette, Check, Pipette } from 'lucide-react';
import { cn } from '../../../../utils/classNames';
import { COLOR_OPTIONS } from './constants';

export const ColorPicker = ({ value, onChange }) => {
    const [showPicker, setShowPicker] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState('bottom'); // 'bottom' or 'top'
    const containerRef = useRef(null);
    const dropdownRef = useRef(null);
    const [customColor, setCustomColor] = useState(value);

    // 智能定位：根据可用空间决定向上还是向下展开
    useEffect(() => {
        if (showPicker && containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            const viewportHeight = window.innerHeight;
            const spaceBelow = viewportHeight - rect.bottom;
            const spaceAbove = rect.top;
            const dropdownHeight = 320; // 预估的下拉菜单高度

            // 如果下方空间不足但上方空间充足，则向上展开
            if (spaceBelow < dropdownHeight && spaceAbove > spaceBelow) {
                setDropdownPosition('top');
            } else {
                setDropdownPosition('bottom');
            }
        }
    }, [showPicker]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setShowPicker(false);
            }
        };
        if (showPicker) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showPicker]);

    const handleCustomChange = (e) => {
        const val = e.target.value;
        setCustomColor(val);
        if (/^#[0-9A-F]{6}$/i.test(val)) {
            onChange(val);
        }
    };

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                onClick={() => {
                    setShowPicker(!showPicker);
                }}
                className="w-full h-14 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 px-4 flex items-center justify-between transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div
                        className="w-7 h-7 rounded-full border-2 border-white/20 shadow-lg transition-transform group-hover:scale-110"
                        style={{ backgroundColor: value }}
                    />
                    <span className="text-sm font-bold tracking-wide">
                        {COLOR_OPTIONS.find(c => c.value === value)?.label || '自定义色彩'}
                    </span>
                </div>
                <Palette className="w-5 h-5 text-white/40 group-hover:text-white/80 transition-colors" />
            </button>

            {showPicker && (
                <div
                    ref={dropdownRef}
                    className={cn(
                        "absolute left-0 w-full bg-[#1A1A1A] border border-white/10 rounded-[2rem] p-4 sm:p-5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-200",
                        "max-h-[80vh] overflow-y-auto custom-scrollbar",
                        dropdownPosition === 'bottom' ? "top-full mt-3" : "bottom-full mb-3"
                    )}
                >
                    <div className="space-y-4">
                        <div className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-1">推荐主题色</div>
                        <div className="grid grid-cols-4 gap-2 sm:gap-3">
                            {COLOR_OPTIONS.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    onClick={() => {
                                        onChange(c.value);
                                        setCustomColor(c.value);
                                    }}
                                    className={cn(
                                        "relative aspect-square rounded-xl transition-all hover:scale-110 active:scale-90 flex items-center justify-center",
                                        value === c.value ? "ring-2 ring-white ring-offset-2 ring-offset-[#1A1A1A]" : ""
                                    )}
                                    style={{ backgroundColor: c.value }}
                                >
                                    {value === c.value && <Check className="w-3 h-3 sm:w-4 sm:h-4 text-white drop-shadow-md" />}
                                </button>
                            ))}
                        </div>

                        <div className="pt-2 border-t border-white/5">
                            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-1 mb-3">调色盘 / HEX</div>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Pipette className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                    <input
                                        type="text"
                                        value={customColor}
                                        onChange={handleCustomChange}
                                        placeholder="#FFFFFF"
                                        className="w-full h-11 bg-white/5 border border-white/10 rounded-xl pl-9 pr-3 text-xs font-mono focus:outline-none focus:border-white/30 transition-colors"
                                    />
                                </div>
                                <input
                                    type="color"
                                    value={value.startsWith('#') ? value : '#FF6B6B'}
                                    onChange={(e) => {
                                        onChange(e.target.value);
                                        setCustomColor(e.target.value);
                                    }}
                                    className="w-11 h-11 rounded-xl bg-transparent border-none cursor-pointer overflow-hidden p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
