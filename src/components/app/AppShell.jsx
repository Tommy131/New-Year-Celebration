import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '../layouts/header/Header';
import { FlipClock } from '../ui/clock/FlipClock';
import { Countdown } from '../ui/clock/Countdown';
import { HackerCountdown } from '../ui/clock/HackerCountdown';
import { Danmaku } from '../features/chat/Danmaku';
import { ChatRoom } from '../features/chat/ChatRoom';
import { WishWall } from '../features/wish/WishWall';
import { TestPanel } from '../features/test-panel';
import { AdminPanel } from '../features/admin/AdminPanel';
import { WishEffect } from '../features/wish/WishEffect';
import { NewYearEffect } from '../ui/effects/NewYearEffect';
import { KeywordEffect } from '../ui/effects/KeywordEffect';
import { NewYearWishesScroller } from '../ui/effects/NewYearWishesScroller';
import { PhotoMemories } from '../ui/effects/PhotoMemories';
import { ForceLogoutHandler } from '../features/auth/ForceLogoutHandler';
import { BackgroundLayer } from './BackgroundLayer';
import { FloatingActionMenu } from './FloatingActionMenu';
import { AudioUnlockPrompt } from '../ui/common/AudioUnlockPrompt';
import PhotoWall from '../features/photo-wall/PhotoWall';
import { UserInspectModal } from '../features/admin/UserInspectModal';
import { isAdmin as checkIsAdmin } from '../../utils/permissions';
import { useSkySystem } from '../../hooks/app/useSkySystem';
import { useEffectController } from '../../hooks/app/useEffectController';
import { useRoleChangeNotification } from '../../hooks/app/useRoleChangeNotification';
import { useTime } from '../../hooks/useTime';
import { useMessages } from '../../hooks/useMessages';
import { useWishes } from '../../hooks/useWishes';
import { useOnlineCount } from '../../hooks/useOnlineCount';
import { useVoiceMessages } from '../../hooks/useVoiceMessages';

export const AppShell = ({
    username,
    role,
    userColor,
    profanityList,
    userList,
    adminActions,
    userRolesMap,
    setNotification,
    handleLogout,
    photoMemoriesDuration
}) => {
    const [showAdminPanel, setShowAdminPanel] = useState(false);
    const [showTestPanel, setShowTestPanel] = useState(false);
    const [currentView, setCurrentView] = useState('main'); // 'main' or 'photo-wall'
    const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'wish' - for mobile view
    const [inspectedUser, setInspectedUser] = useState(null);
    const [allPhotos, setAllPhotos] = useState([]);
    const [focusPhotoId, setFocusPhotoId] = useState(null);

    const {
        localTime,
        beijingTime,
        displayTimezone,
        setDisplayTimezone,
        countdown,
        countdownTimestamp, // 用于强制Countdown组件重新渲染
        showFireworks,
        showNewYearEffect,
        setShowNewYearEffect,
        currentPreset,
        setTestTimePreset,
        triggerFireworks,
        triggerNewYearEffect,
        triggerCountdown,
        resetToRealTime,
        testMode,
    } = useTime();

    const [hasCelebratedEnded, setHasCelebratedEnded] = useState(false);

    // 如果当前时间已经过了新年第一分钟，直接视为已结束初始特效
    useEffect(() => {
        const checkCelebrationStatus = () => {
            const now = new Date();
            // 如果是1月1日且分钟数大于0，说明跨年瞬间已过
            if (now.getMonth() === 0 && now.getDate() === 1 && now.getMinutes() > 0) {
                setHasCelebratedEnded(true);
            }
        };
        checkCelebrationStatus();
    }, []);

    const { messages, danmakus, sendMessage } = useMessages(username);
    const { wishes, sendWish } = useWishes();
    const { voiceMessages } = useVoiceMessages(true);
    const { count: onlineCount, onlineUsers, guestInfo } = useOnlineCount();

    const { gradients, isTransitioning, showStars } = useSkySystem(localTime);
    const {
        keywordEffect,
        showWishEffect,
        triggerKeywordEffect,
        clearKeywordEffect,
        triggerWishEffect,
        clearWishEffect
    } = useEffectController();

    useRoleChangeNotification({ isLoggedIn: true, username, setNotification });

    const displayTime = displayTimezone === 'local' ? localTime : beijingTime;
    const timezone = displayTimezone === 'local'
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : 'Asia/Shanghai';

    const isAdmin = checkIsAdmin(role);

    // 判断是否在新年后一小时内
    const isNewYearCelebrationTime = () => {
        const effectTime = displayTimezone === 'local' ? localTime : beijingTime;
        const month = effectTime.getMonth();
        const date = effectTime.getDate();
        const hour = effectTime.getHours();
        const minute = effectTime.getMinutes();

        // 1月1日 00:00 - 00:59
        return month === 0 && date === 1 && hour === 0;
    };

    const showNewYearCelebration = isNewYearCelebrationTime();

    // Calculate Target Date (Jan 1st of next year)
    const currentYear = displayTime.getFullYear();
    // If we are already in Jan 1st (before e.g. 1AM), next year is currentYear + 1.
    // If we are in Dec 31st, next year is currentYear + 1.
    // logic: target is always "Next Jan 1st".
    // But wait, if it is Jan 1st 00:05, and we want to show memories, isLast24Hours should be false.
    // If it is Jan 1st 2025, target is Jan 1 2026. Diff is 365 days. Secure.
    const targetDate = new Date(currentYear + 1, 0, 1, 0, 0, 0);
    const diffToTarget = targetDate.getTime() - displayTime.getTime();

    // Check if within last 24 hours (and strictly positive)
    // Note: useTime handles the "Countdown" (last 60s).
    // We want HackerCountdown for (24h >= diff > 60s).
    const isLastDay = diffToTarget > 0 && diffToTarget <= 24 * 60 * 60 * 1000;

    // Auto-close admin panel if role changes
    useEffect(() => {
        if (!isAdmin) {
            setShowAdminPanel(false);
        }
    }, [isAdmin]);

    const handleSendMessage = useCallback((message) => {
        triggerKeywordEffect(message);
        sendMessage(message, username, userColor, timezone);
        return true;
    }, [triggerKeywordEffect, sendMessage, username, userColor, timezone]);

    const handleSendWish = useCallback((wish) => {
        const success = sendWish(wish, username, userColor, timezone);
        if (success) triggerWishEffect();
        return success;
    }, [sendWish, username, userColor, timezone, triggerWishEffect]);

    const handleInspectUser = useCallback((userIdentifier) => {
        if (!isAdmin) return;

        let targetUser = null;
        if (typeof userIdentifier === 'object') {
            targetUser = userIdentifier;
        } else {
            // Find by UUID or Username
            targetUser = userList.find(u => u.uuid === userIdentifier || u.username === userIdentifier);
        }

        if (targetUser) {
            setInspectedUser(targetUser);
        }
    }, [isAdmin, userList]);

    const handleInspectPhoto = useCallback((photo) => {
        // If we're not on photo wall, switch to it
        if (currentView !== 'photo-wall') {
            setCurrentView('photo-wall');
        }

        // Signal PhotoWall to open this specific photo
        setFocusPhotoId(photo.id);

        // Close inspector to show the photo
        setInspectedUser(null);
    }, [currentView]);

    return (
        <div className="min-h-screen relative overflow-hidden flex flex-col">
            <ForceLogoutHandler onLogout={handleLogout} />

            {/* Background */}
            <BackgroundLayer
                gradients={gradients}
                isTransitioning={isTransitioning}
                showStars={showStars}
                showFireworks={showFireworks}
            />

            {/* Admin Panels */}
            {showTestPanel && (
                <TestPanel
                    onTimeChange={setTestTimePreset}
                    onTriggerFireworks={triggerFireworks}
                    onTriggerNewYear={triggerNewYearEffect}
                    onTriggerCountdown={triggerCountdown}
                    onReset={resetToRealTime}
                    currentPreset={currentPreset}
                    testMode={testMode}
                    isOpen={showTestPanel}
                    onClose={() => setShowTestPanel(false)}
                />
            )}

            {showAdminPanel && (
                <AdminPanel
                    role={role}
                    currentUser={username}
                    profanityList={profanityList}
                    userList={userList}
                    adminActions={adminActions}
                    onClose={() => setShowAdminPanel(false)}
                    onInspectUser={handleInspectUser}
                />
            )}

            {inspectedUser && (
                <UserInspectModal
                    user={inspectedUser}
                    allPhotos={allPhotos}
                    allMessages={messages}
                    adminActions={adminActions}
                    onClose={() => setInspectedUser(null)}
                    onViewPhoto={handleInspectPhoto}
                />
            )}

            {/* Effects */}
            {showNewYearEffect && (
                <NewYearEffect
                    onComplete={() => {
                        setShowNewYearEffect(false);
                        setHasCelebratedEnded(true);
                    }}
                />
            )}

            {/* Audio Unlock Prompt - 自动探测是否被静音并显示提升 */}
            <AudioUnlockPrompt />

            {keywordEffect && (
                <KeywordEffect
                    keyword={keywordEffect}
                    onComplete={clearKeywordEffect}
                />
            )}

            {/* Floating Action Menu */}
            <FloatingActionMenu
                isAdmin={isAdmin}
                onOpenAdmin={() => setShowAdminPanel(true)}
                onOpenTest={() => setShowTestPanel(true)}
            />

            {/* Main Content */}
            <div className="relative z-20 flex flex-col min-h-screen">
                <Header
                    displayTimezone={displayTimezone}
                    setDisplayTimezone={setDisplayTimezone}
                    onlineCount={onlineCount}
                    onlineUsers={onlineUsers}
                    guestInfo={guestInfo}
                    onLogout={handleLogout}
                    currentView={currentView}
                    onViewChange={setCurrentView}
                />

                <div className={currentView === 'photo-wall' ? 'flex-1' : 'hidden'}>
                    <PhotoWall
                        onInspectUser={handleInspectUser}
                        onPhotosSync={setAllPhotos}
                        focusPhotoId={focusPhotoId}
                        onFocusPhotoComplete={() => setFocusPhotoId(null)}
                    />
                </div>

                <div className={currentView === 'main' ? 'flex-1 flex flex-col relative' : 'hidden'}>
                    <Danmaku danmakus={danmakus} userRolesMap={userRolesMap} />

                    {/* 倒计时或时钟显示 - 倒计时时隐藏FlipClock */}
                    {countdown !== null ? (
                        <>
                            <Countdown
                                countdown={countdown}
                                key={countdownTimestamp} // 每秒更新key强制重新渲染，确保动画流畅
                            />
                            {/* 最后一分钟时，特效关闭，但进度条保留 (HackerCountdown minimal mode) */}
                            <div className="mt-8 px-4">
                                <HackerCountdown targetDate={targetDate} showTimer={false} />
                            </div>
                        </>
                    ) : (
                        <>
                            {/* 新年后一小时：照片回忆 - 在 FlipClock 两侧显示 */}
                            {displayTime.getMonth() === 0 && displayTime.getDate() === 1 && displayTime.getHours() === 0 && displayTime.getMinutes() < 5 && allPhotos.length > 0 && (
                                <>
                                    <PhotoMemories
                                        photos={allPhotos}
                                        side="left"
                                        duration={photoMemoriesDuration * 60}
                                    />
                                    {/* 在大屏幕上额外显示右侧的照片，小屏幕只保留一个以节省空间并防止挤占 */}
                                    <div className="hidden md:block">
                                        <PhotoMemories
                                            photos={allPhotos}
                                            side="right"
                                            duration={photoMemoriesDuration * 60}
                                        />
                                    </div>
                                </>
                            )}

                            {/* Logic: Last 24 Hours -> HackerCountdown; Else -> FlipClock */}
                            {isLastDay ? (
                                <HackerCountdown targetDate={targetDate} showTimer={true} />
                            ) : (
                                <FlipClock displayTime={displayTime} />
                            )}
                        </>
                    )}

                    <div className="bg-black/10 backdrop-blur-sm p-4 mt-auto">
                        <div className="max-w-7xl mx-auto">
                            {/* 新年祝福滚动 - 跨年后一小时内显示 */}
                            {showNewYearCelebration && wishes.length > 0 && (
                                <div className="mb-4">
                                    <NewYearWishesScroller wishes={wishes} />
                                </div>
                            )}

                            {/* Mobile Tab Switcher - Only visible on small screens */}
                            <div className="md:hidden mb-4 flex items-center justify-center gap-2">
                                <button
                                    onClick={() => setActiveTab('chat')}
                                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${activeTab === 'chat'
                                        ? 'bg-white/20 text-white shadow-lg'
                                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                                        }`}
                                >
                                    💬 全球聊天室
                                </button>
                                <button
                                    onClick={() => setActiveTab('wish')}
                                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${activeTab === 'wish'
                                        ? 'bg-gradient-to-r from-pink-500/30 to-purple-500/30 text-white shadow-lg'
                                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                                        }`}
                                >
                                    💝 新年祝福墙
                                </button>
                            </div>

                            {/* Desktop: Side by side layout */}
                            <div className="hidden md:flex gap-4">
                                <ChatRoom
                                    currentUser={username}
                                    userColor={userColor}
                                    messages={messages}
                                    voiceMessages={voiceMessages}
                                    onSendMessage={handleSendMessage}
                                    displayTimezone={displayTimezone}
                                    userRole={role}
                                    adminActions={adminActions}
                                    userRolesMap={userRolesMap}
                                    onInspectUser={handleInspectUser}
                                />
                                <WishWall
                                    wishes={wishes}
                                    onSendWish={handleSendWish}
                                    currentUser={username}
                                    displayTimezone={displayTimezone}
                                    userRolesMap={userRolesMap}
                                />
                            </div>

                            {/* Mobile: Simple toggle view */}
                            <div className="md:hidden">
                                {activeTab === 'chat' ? (
                                    <ChatRoom
                                        currentUser={username}
                                        userColor={userColor}
                                        messages={messages}
                                        voiceMessages={voiceMessages}
                                        onSendMessage={handleSendMessage}
                                        displayTimezone={displayTimezone}
                                        userRole={role}
                                        adminActions={adminActions}
                                        userRolesMap={userRolesMap}
                                        onInspectUser={handleInspectUser}
                                    />
                                ) : (
                                    <WishWall
                                        wishes={wishes}
                                        onSendWish={handleSendWish}
                                        currentUser={username}
                                        displayTimezone={displayTimezone}
                                        userRolesMap={userRolesMap}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {showWishEffect && <WishEffect onComplete={clearWishEffect} />}
            </div>
        </div>
    );
};
