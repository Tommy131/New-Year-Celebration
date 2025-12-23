import { useState, useCallback } from 'react';
import { KEYWORD_TRIGGERS } from '../../utils/constants';

/**
 * Hook for managing visual effects triggered by user actions.
 * @returns {Object} Effect state and trigger functions
 */
export const useEffectController = () => {
    const [keywordEffect, setKeywordEffect] = useState(null);
    const [showWishEffect, setShowWishEffect] = useState(false);

    const triggerKeywordEffect = useCallback((message) => {
        const trigger = Object.keys(KEYWORD_TRIGGERS).find(key =>
            message.includes(key)
        );
        if (trigger) {
            setKeywordEffect(trigger);
        }
    }, []);

    const clearKeywordEffect = useCallback(() => {
        setKeywordEffect(null);
    }, []);

    const triggerWishEffect = useCallback(() => {
        setShowWishEffect(true);
    }, []);

    const clearWishEffect = useCallback(() => {
        setShowWishEffect(false);
    }, []);

    return {
        keywordEffect,
        showWishEffect,
        triggerKeywordEffect,
        clearKeywordEffect,
        triggerWishEffect,
        clearWishEffect
    };
};
