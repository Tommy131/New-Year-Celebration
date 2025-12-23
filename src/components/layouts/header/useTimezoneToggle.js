import { useMemo } from 'react';
import { TIMEZONES } from '../../../utils/constants';

/**
 * Hook for managing timezone toggle logic.
 * @param {string} displayTimezone - Current timezone
 * @param {Function} setDisplayTimezone - Setter for timezone
 * @returns {Object} { label, nextTimezone, toggle }
 */
export const useTimezoneToggle = (displayTimezone, setDisplayTimezone) => {
    const label = useMemo(() =>
        displayTimezone === TIMEZONES.LOCAL ? '本地时区' : '北京时区',
        [displayTimezone]
    );

    const nextTimezone = useMemo(() =>
        displayTimezone === TIMEZONES.LOCAL ? 'beijing' : TIMEZONES.LOCAL,
        [displayTimezone]
    );

    const toggle = () => {
        setDisplayTimezone(nextTimezone);
    };

    return { label, nextTimezone, toggle };
};
