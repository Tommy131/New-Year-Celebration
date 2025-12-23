import { useState, useEffect } from 'react';

export const useChatModeration = (adminActions, isAdmin) => {
    const [banModal, setBanModal] = useState({ show: false, userUuid: '', username: '' });
    const [muteModal, setMuteModal] = useState({ show: false, userUuid: '', username: '', isMuted: false });
    const [banReason, setBanReason] = useState('');
    const [muteDuration, setMuteDuration] = useState(5);
    const [banDuration, setBanDuration] = useState(24);

    // Automatically close modals if admin privileges are lost
    useEffect(() => {
        if (!isAdmin && (banModal.show || muteModal.show)) {
            setBanModal({ show: false, userUuid: '', username: '' });
            setMuteModal({ show: false, userUuid: '', username: '', isMuted: false });
            setBanReason('');
        }
    }, [isAdmin, banModal.show, muteModal.show]);

    const openBanModal = (userUuid, username) => {
        setBanModal({ show: true, userUuid, username });
    };

    const closeBanModal = () => {
        setBanModal({ show: false, userUuid: '', username: '' });
        setBanReason('');
    };

    const handleBan = () => {
        if (!banReason.trim()) return '请输入封禁原因';
        adminActions.banUser(banModal.userUuid, banReason, banDuration);
        closeBanModal();
        return null;
    };

    const openMuteModal = (userUuid, username, isMuted) => {
        setMuteModal({ show: true, userUuid, username, isMuted });
    };

    const closeMuteModal = () => {
        setMuteModal({ show: false, userUuid: '', username: '', isMuted: false });
    };

    const confirmMute = () => {
        adminActions.muteUser(muteModal.userUuid, muteDuration);
        closeMuteModal();
    };

    const confirmUnmute = () => {
        adminActions.unmuteUser(muteModal.userUuid);
        closeMuteModal();
    };

    return {
        banModal,
        muteModal,
        banReason,
        setBanReason,
        muteDuration,
        setMuteDuration,
        banDuration,
        setBanDuration,
        openBanModal,
        closeBanModal,
        handleBan,
        openMuteModal,
        closeMuteModal,
        confirmMute,
        confirmUnmute
    };
};
