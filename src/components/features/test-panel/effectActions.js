import { Sparkles, PartyPopper, Clock } from 'lucide-react';

/**
 * Configuration for effect trigger buttons in TestPanel.
 */
export const EFFECT_ACTIONS = [
    {
        id: 'fireworks',
        label: '立即燃放烟花 🎆',
        icon: Sparkles,
        gradient: 'bg-gradient-to-r from-pink-500 to-orange-500'
    },
    {
        id: 'newYear',
        label: '触发新年特效 🏮',
        icon: PartyPopper,
        gradient: 'bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 border border-yellow-400/30'
    },
    {
        id: 'countdown',
        label: '模拟新年倒计时 ⏰',
        icon: Clock,
        gradient: 'bg-gradient-to-r from-purple-600 to-indigo-600 border border-purple-400/30'
    }
];
