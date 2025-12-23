import { useMemo, useState } from 'react';
import { ROLES } from '../../../../utils/constants';

export const useAdminUsers = (userList) => {
    const [sortByDateDesc, setSortByDateDesc] = useState(true);
    const [muteDurationInput, setMuteDurationInput] = useState(5);

    const sortedUserList = useMemo(() => {
        return [...userList].sort((a, b) => {
            // Root always at top
            if (a.role === ROLES.ROOT && b.role !== ROLES.ROOT) return -1;
            if (b.role === ROLES.ROOT && a.role !== ROLES.ROOT) return 1;

            const dateA = new Date(a.created_at || 0);
            const dateB = new Date(b.created_at || 0);
            return sortByDateDesc ? dateB - dateA : dateA - dateB;
        });
    }, [userList, sortByDateDesc]);

    const toggleSort = () => setSortByDateDesc(prev => !prev);

    return {
        sortedUserList,
        sortByDateDesc,
        toggleSort,
        muteDurationInput,
        setMuteDurationInput
    };
};
