import React, { useState, useEffect, useRef } from 'react';
import { Palette } from 'lucide-react';
import { cn, getInputClass } from '../../../../utils/classNames';
import { COLOR_OPTIONS } from './constants';

export const ColorPicker = ({ value, onChange }) => {
    const [showPicker, setShowPicker] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setShowPicker(false);
            }
        };
        if (showPicker) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showPicker]);

    const selectedOption = COLOR_OPTIONS.find(c => c.value === value);

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                onClick={() => setShowPicker(!showPicker)}
                className={cn(
                    getInputClass({ fullWidth: true }),
                    'flex items-center justify-between hover:bg-white/10 transition-all'
                )}
            >
                <div className="flex items-center gap-3">
                    <div
                        className="w-6 h-6 rounded-full border border-white/40 transition-transform group-hover:scale-110"
                        style={{ backgroundColor: value }}
                    />
                    <span className="text-sm font-medium">{selectedOption?.label || '选取颜色'}</span>
                </div>
                <Palette className="w-5 h-5 text-white/30" />
            </button>

            {showPicker && (
                <div className="absolute bottom-full mb-3 left-0 w-full bg-[#1A1A1A]/95 backdrop-blur-3xl border border-white/10 rounded-3xl p-4 shadow-2xl grid grid-cols-4 gap-3 z-50 animate-in fade-in slide-in-from-bottom-2">
                    {COLOR_OPTIONS.map((c) => (
                        <button
                            key={c.value}
                            type="button"
                            onClick={() => {
                                onChange(c.value);
                                setShowPicker(false);
                            }}
                            className={`w-full aspect-square rounded-2xl border-2 transition-all hover:scale-110 active:scale-95 ${value === c.value ? 'border-white ring-2 ring-white/20' : 'border-transparent'
                                }`}
                            style={{ backgroundColor: c.value }}
                            title={c.label}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
