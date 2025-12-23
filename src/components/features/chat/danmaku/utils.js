/**
 * Calculates the track position and animation delay for a danmaku item.
 *
 * @param {number} index - The index of the item.
 * @param {Object} options - Configuration options.
 * @param {number} options.trackCount - Number of available tracks.
 * @param {number} options.lineHeight - Height of each track in pixels.
 * @param {number} options.delayBase - Base delay multiplier in seconds.
 * @returns {Object} { top: string, delay: string }
 */
export const getDanmakuLayout = (index, {
    trackCount = 5,
    lineHeight = 40,
    delayBase = 0.1
} = {}) => {
    const trackIndex = index % trackCount;
    return {
        top: `${trackIndex * lineHeight}px`,
        delay: `${index * delayBase}s`
    };
};
