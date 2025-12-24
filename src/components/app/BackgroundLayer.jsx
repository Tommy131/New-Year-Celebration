import React from 'react';
import { Stars } from '../ui/effects/Stars';
import { Fireworks } from '../ui/effects/Fireworks';

export const BackgroundLayer = ({ gradients, isTransitioning, showStars, showFireworks }) => {
    return (
        <>
            {/* Sky Gradients */}
            <div
                className="fixed inset-0"
                style={{
                    background: gradients.current,
                    zIndex: 0,
                    opacity: isTransitioning ? 0 : 1
                }}
            />
            <div
                className="fixed inset-0"
                style={{
                    background: gradients.next,
                    zIndex: 1,
                    opacity: isTransitioning ? 1 : 0,
                    pointerEvents: 'none',
                    transition: 'opacity 2s ease-in-out'
                }}
            />

            {/* 增强文字对比度的暗角效果 */}
            <div
                className="fixed inset-0 pointer-events-none z-[2]"
                style={{
                    background: 'radial-gradient(circle, rgba(0,0,0,0) 0%, rgba(0,0,0,0.15) 100%)'
                }}
            />

            {/* Stars and Fireworks */}
            <Stars show={showStars} />
            <Fireworks showFireworks={showFireworks} />
        </>
    );
};
