import React from 'react';

export const Danmaku = ({ danmakus }) => {
  return (
    <div className="fixed top-24 left-0 right-0 h-48 pointer-events-none z-30 overflow-hidden">
      {danmakus.map((dm, idx) => {
        const isRoot = dm.role === 'root';
        const isMsgAdmin = dm.role === 'admin' || dm.role === 'root';

        return (
          <div
            key={dm.id}
            className={`absolute whitespace-nowrap text-xl md:text-2xl font-bold px-4 py-1 flex items-center gap-2 ${isRoot
                ? 'drop-shadow-[0_0_8px_rgba(251,191,36,0.8)] border border-yellow-400/30 bg-yellow-400/10 rounded-full'
                : 'drop-shadow-lg'
              }`}
            style={{
              color: isRoot ? '#FBBF24' : isMsgAdmin ? '#60A5FA' : dm.color,
              top: `${(idx % 5) * 40}px`,
              animation: 'danmaku-move 12s linear forwards',
              fontFamily: isRoot ? "'Outfit', sans-serif" : 'inherit'
            }}
          >
            {isRoot && <span className="text-sm bg-yellow-400 text-black px-1.5 rounded-sm mr-1">ROOT</span>}
            {dm.user}: {dm.text}
          </div>
        );
      })}
    </div>
  );
};
