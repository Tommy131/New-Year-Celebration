/**
 * Checks if a user can make a wish based on business rules.
 *
 * @param {Object} params
 * @param {Array} params.wishes - List of all wishes
 * @param {string} params.currentUser - Current user's username
 * @returns {boolean} True if user can wish, false otherwise
 */
export const canUserWish = ({ wishes, currentUser }) => {
    if (!currentUser) return false;
    return !wishes.some(wish => wish.user === currentUser);
};
