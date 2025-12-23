import { EFFECT_COLORS } from './constants';

/**
 * Creates an array of particle objects for explosion effect.
 * @param {number} count - Number of particles to create
 * @returns {Array} Array of particle configuration objects
 */
export const createParticles = (count = 150) => {
    return Array.from({ length: count }, (_, i) => ({
        id: i,
        angle: (Math.PI * 2 * i) / count,
        speed: 2 + Math.random() * 4,
        size: 3 + Math.random() * 10,
        color: EFFECT_COLORS[Math.floor(Math.random() * EFFECT_COLORS.length)],
        delay: Math.random() * 300
    }));
};

/**
 * Creates an array of ring objects for ripple effect.
 * @param {number} count - Number of rings to create
 * @returns {Array} Array of ring configuration objects
 */
export const createRings = (count = 8) => {
    return Array.from({ length: count }, (_, i) => ({
        id: i,
        delay: i * 80
    }));
};

/**
 * Creates an array of star objects for twinkling effect.
 * @param {number} count - Number of stars to create
 * @returns {Array} Array of star configuration objects
 */
export const createStars = (count = 80) => {
    return Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 8 + Math.random() * 16,
        delay: Math.random() * 1500,
        duration: 1 + Math.random() * 2
    }));
};

/**
 * Creates a new firework object.
 * @returns {Object} Firework configuration object
 */
export const createFirework = () => ({
    id: Date.now() + Math.random(),
    x: 10 + Math.random() * 80,
    color: EFFECT_COLORS[Math.floor(Math.random() * EFFECT_COLORS.length)],
    delay: 0
});
