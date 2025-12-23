import React, { useEffect, useState } from 'react';
import { ThumbsUp, Heart, Zap } from 'lucide-react';
import { useSound } from '../../../hooks/useSound';
import './KeywordEffect.css';

export const KeywordEffect = ({ keyword, onComplete }) => {
    const [particles, setParticles] = useState([]);
    const [isVisible, setIsVisible] = useState(true);
    const { playKeyword } = useSound();

    useEffect(() => {
        // 生成粒子
        const newParticles = Array.from({ length: 25 }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 100,
            delay: Math.random() * 0.6,
            rotation: Math.random() * 360
        }));
        setParticles(newParticles);

        playKeyword(); // 播放关键词触发音效

        // 🔧 设置淡出时间
        const fadeOutTimer = setTimeout(() => {
            setIsVisible(false);
        }, 2000); // 2秒后开始淡出

        // 🔧 设置完全消失时间
        const completeTimer = setTimeout(() => {
            if (onComplete) {
                onComplete();
            }
        }, 2500); // 2.5秒后完全移除

        return () => {
            clearTimeout(fadeOutTimer);
            clearTimeout(completeTimer);
        };
    }, [keyword]);

    const renderEffect = () => {
        const isAwesome = ['666', '老铁666', '给力', '牛', '厉害', '棒'].includes(keyword);
        const isThumbsUp = ['赞'].includes(keyword);
        const isHeart = ['爱了', '么么哒', '❤️', '❤'].includes(keyword);

        if (isAwesome) {
            return (
                <div className="keyword-effect-container awesome-effect">
                    <div className="main-icon-wrapper">
                        <ThumbsUp className="main-icon-awesome" />
                    </div>
                    <div className="keyword-text-awesome">
                        <span className="awesome-text-gradient">
                            {keyword}!
                        </span>
                    </div>
                    {particles.map(p => (
                        <div
                            key={p.id}
                            className="particle-star"
                            style={{
                                left: `${p.x}%`,
                                top: `${p.y}%`,
                                animationDelay: `${p.delay}s`
                            }}
                        >
                            ✨
                        </div>
                    ))}
                </div>
            );
        }

        if (isThumbsUp) {
            return (
                <div className="keyword-effect-container thumbs-effect">
                    <div className="main-icon-wrapper">
                        <ThumbsUp className="main-icon-thumbs" />
                    </div>
                    <div className="keyword-text-thumbs">
                        <span className="thumbs-text">
                            {keyword}!
                        </span>
                    </div>
                </div>
            );
        }

        if (isHeart) {
            return (
                <div className="keyword-effect-container hearts-effect">
                    {particles.map(p => (
                        <Heart
                            key={p.id}
                            className="floating-heart"
                            style={{
                                left: `${p.x}%`,
                                animationDelay: `${p.delay}s`,
                                fontSize: `${24 + Math.random() * 36}px`
                            }}
                        />
                    ))}
                    <div className="keyword-text-hearts">
                        <span className="hearts-text">
                            {keyword} ❤️
                        </span>
                    </div>
                </div>
            );
        }

        return null;
    };

    return (
        <div className={`keyword-effect-overlay ${isVisible ? 'visible' : 'fade-out'}`}>
            {renderEffect()}
        </div>
    );
};
