import React, { memo } from 'react';
import { Trash2 } from 'lucide-react';
import { useProfanityManager } from '../hooks/useProfanityManager';

const ProfanityTab = ({ profanityList, adminActions }) => {
    const {
        newBadWord,
        setNewBadWord,
        handleAddWord,
        handleRemoveWord
    } = useProfanityManager(profanityList, adminActions);

    return (
        <div className="space-y-4">
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col gap-4">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newBadWord}
                        onChange={(e) => setNewBadWord(e.target.value)}
                        placeholder="输入待屏蔽词汇..."
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-yellow-500/50 outline-none transition-all placeholder:text-white/10"
                        onKeyDown={(e) => e.key === 'Enter' && handleAddWord()}
                    />
                    <button
                        onClick={handleAddWord}
                        className="px-6 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-xl transition text-sm font-bold shadow-lg active:scale-95"
                    >
                        记录词库
                    </button>
                </div>
                <p className="text-[10px] text-white/30 italic">此处录入生效后，全局聊天室、许愿墙、游戏昵称均将应用该屏蔽策略。</p>
            </div>
            <div className="flex flex-wrap gap-2">
                {profanityList.length === 0 ? (
                    <div className="w-full text-center py-10 text-white/10 italic text-sm">干净整洁，暂无屏蔽词汇</div>
                ) : (
                    profanityList.map(word => (
                        <div key={word} className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-sm text-white group hover:border-red-500/50 hover:bg-red-500/5 transition-all shadow-sm">
                            {word}
                            <button
                                onClick={() => handleRemoveWord(word)}
                                className="text-white/20 group-hover:text-red-500 transition-all hover:scale-125"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default memo(ProfanityTab);
