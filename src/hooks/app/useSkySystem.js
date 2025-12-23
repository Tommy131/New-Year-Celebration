import { useState, useEffect } from 'react';
import { getSkyGradient, isNightTime } from '../../utils/time';

/**
 * Hook for managing sky gradient transitions and star visibility.
 * @param {Date} localTime - Current local time
 * @returns {Object} { gradients, isTransitioning, showStars }
 */
export const useSkySystem = (localTime) => {
    const [gradients, setGradients] = useState({
        current: getSkyGradient(new Date()),
        next: getSkyGradient(new Date())
    });
    const [isTransitioning, setIsTransitioning] = useState(false);

    useEffect(() => {
        const newGradient = getSkyGradient(localTime);

        if (gradients.current === '') {
            setGradients({ current: newGradient, next: newGradient });
            return;
        }

        if (newGradient !== gradients.current && newGradient !== gradients.next) {
            setGradients(prev => ({ ...prev, next: newGradient }));
            setIsTransitioning(true);

            const timer = setTimeout(() => {
                setGradients(prev => ({ current: prev.next, next: prev.next }));
                setIsTransitioning(false);
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [gradients.current, gradients.next, localTime]);

    const showStars = isNightTime(localTime);

    return { gradients, isTransitioning, showStars };
};
