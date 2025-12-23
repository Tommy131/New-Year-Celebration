import { useState } from 'react';

export const useProfanityManager = (profanityList, adminActions) => {
    const [newBadWord, setNewBadWord] = useState('');

    const handleAddWord = () => {
        const trimmed = newBadWord.trim();
        if (trimmed) {
            adminActions.addProfanity(trimmed);
            setNewBadWord('');
        }
    };

    const handleRemoveWord = (word) => {
        adminActions.removeProfanity(word);
    };

    return {
        newBadWord,
        setNewBadWord,
        handleAddWord,
        handleRemoveWord
    };
};
