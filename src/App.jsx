import { useState, useEffect, useCallback } from 'react';
import { LoginForm } from './components/features/auth/LoginForm';
import { Header } from './components/layouts/Header';
import { FlipClock } from './components/ui/clock/FlipClock';
import { Countdown } from './components/ui/clock/Countdown';
import { Danmaku } from './components/features/chat/Danmaku';
import { ChatRoom } from './components/features/chat/ChatRoom';
import { WishWall } from './components/features/wish/WishWall';
import { Fireworks } from './components/ui/effects/Fireworks';
import { TestPanel } from './components/features/admin/TestPanel';
import { AdminPanel } from './components/features/admin/AdminPanel';
import { Stars } from './components/ui/effects/Stars';
import { WishEffect } from './components/features/wish/WishEffect';
import { Modal } from './components/ui/common/Modal';
import { NewYearEffect } from './components/ui/effects/NewYearEffect';
import { IdiomGame } from './components/features/game/IdiomGame';
import { ForceLogoutHandler } from './components/features/auth/ForceLogoutHandler';
import { useAuth } from './hooks/useAuth';
import { useTime } from './hooks/useTime';
import { useMessages } from './hooks/useMessages';
import { useWishes } from './hooks/useWishes';
import { useGame } from './hooks/useGame';
import { useOnlineCount } from './hooks/useOnlineCount';
import { KeywordEffect } from './components/ui/effects/KeywordEffect';
import { getSkyGradient, isNightTime } from './utils/time';
import { ROLES, GAME_STATE } from './utils/constants';
import { isAdmin as checkIsAdmin } from './utils/permissions';
import { KEYWORD_TRIGGERS } from './utils/constants';
import { ShieldAlert, Settings, Plus, X as CloseIcon, Swords, Gift as GiftIcon, Coins } from 'lucide-react';
import './styles/animations.css';

const App = () => {
  const {
    username, setUsername,
    password, setPassword,
    email, setEmail,
    userColor, setUserColor,
    role,
    isLoggedIn,
    errorMessage,
    setErrorMessage,
    profanityList,
    userList,
    notification,
    setNotification,
    userRolesMap,
    handleLogin,
    handleRegister,
    handleLogout,
    adminActions
  } = useAuth();

  const {
    localTime,
    beijingTime,
    displayTimezone,
    setDisplayTimezone,
    countdown,
    showFireworks,
    showNewYearEffect,
    setShowNewYearEffect,
    currentPreset,
    setTestTimePreset,
    triggerFireworks,
    triggerNewYearEffect,
  } = useTime();

  const [showWishEffect, setShowWishEffect] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showTestPanel, setShowTestPanel] = useState(false);
  const [isFabOpen, setIsFabOpen] = useState(false);

  // 🔧 特效状态
  const [keywordEffect, setKeywordEffect] = useState(null);

  const { messages, danmakus, sendMessage } = useMessages();
  const { wishes, sendWish } = useWishes();
  const { count: onlineCount, onlineUsers } = useOnlineCount();
  const game = useGame(isLoggedIn);

  const [gradients, setGradients] = useState({
    current: '',
    next: ''
  });
  const [isTransitioning, setIsTransitioning] = useState(false);

  const showStars = isNightTime(localTime);
  const displayTime = displayTimezone === 'local' ? localTime : beijingTime;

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
  }, [gradients, localTime]);

  // Effect to handle role changes
  useEffect(() => {
    if (!checkIsAdmin(role)) {
      setShowAdminPanel(false);
    }
  }, [role]);

  // 监听 WebSocket 权限变更事件
  useEffect(() => {
    if (!isLoggedIn) return;

    const handleRoleUpdate = (event) => {
      const data = event.detail;

      // 单个用户权限变更
      if (data.type === 'ROLE_CHANGED') {
        // 如果是当前用户权限变更，显示通知
        if (data.username === username) {
          setNotification({
            title: '权限变更',
            message: `您的权限已变更为: ${data.newRole === ROLES.ROOT ? 'ROOT' : data.newRole === ROLES.ADMIN ? '管理员' : '普通用户'}`,
            type: data.newRole === ROLES.USER ? 'warning' : 'success'
          });
        }
      }
    };

    window.addEventListener('roleUpdate', handleRoleUpdate);
    return () => {
      window.removeEventListener('roleUpdate', handleRoleUpdate);
    };
  }, [isLoggedIn, username, setNotification]);

  // 从 userList 初始化权限映射
  useEffect(() => {
    if (userList && userList.length > 0) {
      const rolesMap = {};
      userList.forEach(user => {
        if (user.uuid && user.role) {
          rolesMap[user.uuid] = user.role;
        }
      });
    }
  }, [userList]);

  const timezone = displayTimezone === 'local'
    ? Intl.DateTimeFormat().resolvedOptions().timeZone
    : 'Asia/Shanghai';

  const handleSendMessage = (message) => {
    // 🔧 检查关键字触发
    const trigger = Object.keys(KEYWORD_TRIGGERS).find(key =>
      message.includes(key)
    );

    if (trigger) {
      setKeywordEffect(trigger);
    }

    // If game is playing, and it's my turn, handle game submission
    if (game.gameState.state === GAME_STATE.PLAYING && game.gameState.currentTurn === username) {
      if (message.length === 4) {
        game.submitIdiom(message);
      }
    }
    sendMessage(message, username, userColor, timezone);
  };

  const handleSendWish = (wish) => {
    const success = sendWish(wish, username, userColor, timezone);
    if (success) setShowWishEffect(true);
    return success;
  };

  const isAdmin = checkIsAdmin(role);

  return (
    <>
      {/* Global Notifications & Modals */}
      {notification && (
        <Modal
          isOpen={!!notification}
          onClose={() => {
            if (notification.onClose) notification.onClose();
            setNotification(null);
          }}
          title={notification.title}
          message={notification.message}
          type={notification.type}
        />
      )}

      {!isLoggedIn ? (
        <LoginForm
          username={username} setUsername={setUsername}
          password={password} setPassword={setPassword}
          email={email} setEmail={setEmail}
          userColor={userColor} setUserColor={setUserColor}
          handleLogin={handleLogin}
          handleRegister={handleRegister}
          errorMessage={errorMessage}
          setErrorMessage={setErrorMessage}
          skyGradient={gradients.current || getSkyGradient(new Date())}
        />
      ) : (
        <div className="min-h-screen relative overflow-hidden flex flex-col">
          <ForceLogoutHandler onLogout={handleLogout} />
          {/* Backgrounds */}
          <div className="fixed inset-0" style={{ background: gradients.current, zIndex: 0, opacity: isTransitioning ? 0 : 1 }} />
          <div className="fixed inset-0" style={{ background: gradients.next, zIndex: 1, opacity: isTransitioning ? 1 : 0, pointerEvents: 'none', transition: 'opacity 2s ease-in-out' }} />

          <Stars show={showStars} />
          <Fireworks showFireworks={showFireworks} />

          {showTestPanel && (
            <TestPanel
              onTimeChange={setTestTimePreset}
              onTriggerFireworks={triggerFireworks}
              onTriggerNewYear={triggerNewYearEffect}
              currentPreset={currentPreset}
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
              gameState={game.gameState}
            />
          )}

          {showNewYearEffect && (
            <NewYearEffect onComplete={() => setShowNewYearEffect(false)} />
          )}

          {/* 🔧 关键字特效 */}
          {keywordEffect && (
            <KeywordEffect
              keyword={keywordEffect}
              onComplete={() => setKeywordEffect(null)}
            />
          )}

          {/* Floating Action Button System */}
          <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-3 translate-y-[-10px]">
            {isFabOpen && (
              <div className="flex flex-col items-end gap-3 mb-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
                {game.gameState.state === GAME_STATE.IDLE && (
                  <div className="flex items-center gap-3 group">
                    <span className="bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/20 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">发起成语接龙</span>
                    <button
                      onClick={() => {
                        game.initiateGame();
                        setIsFabOpen(false);
                      }}
                      className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-white p-3 rounded-2xl shadow-2xl transition-all transform hover:scale-110 border border-white/20 relative overflow-hidden group/btn"
                    >
                      <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                      <Swords className="w-6 h-6 animate-pulse" />
                    </button>
                  </div>
                )}

                {isAdmin && (
                  <div className="flex items-center gap-3 group">
                    <span className="bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/20 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">管理后台</span>
                    <button
                      onClick={() => {
                        setShowAdminPanel(true);
                        setIsFabOpen(false);
                      }}
                      className="bg-yellow-600 hover:bg-yellow-500 text-white p-3 rounded-2xl shadow-2xl transition-all transform hover:scale-110 border border-yellow-400/50"
                    >
                      <ShieldAlert className="w-6 h-6" />
                    </button>
                  </div>
                )}

                {isAdmin && (
                  <div className="flex items-center gap-3 group">
                    <span className="bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/20 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">控制面板</span>
                    <button
                      onClick={() => {
                        setShowTestPanel(true);
                        setIsFabOpen(false);
                      }}
                      className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white p-3 rounded-2xl shadow-2xl transition-all transform hover:scale-110 border border-white/30"
                    >
                      <Settings className="w-6 h-6" />
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => setIsFabOpen(!isFabOpen)}
              className={`p-5 rounded-[2rem] shadow-2xl transition-all transform hover:scale-110 active:scale-95 border border-white/30 backdrop-blur-md relative group animate-fab-float ${isFabOpen
                ? 'bg-red-500 hover:bg-red-600 text-white rotate-45'
                : 'bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-700 text-white ring-4 ring-white/10'
                }`}
            >
              {/* Dynamic Ping Glow */}
              {!isFabOpen && (
                <div className="absolute inset-0 rounded-[2rem] bg-pink-500/50 animate-ping opacity-75" />
              )}

              <div className="relative z-10">
                {isFabOpen ? (
                  <CloseIcon className="w-8 h-8" />
                ) : (
                  <div className="flex items-center gap-2">
                    <Plus className="w-10 h-10" />
                  </div>
                )}
              </div>

              {/* Tooltip hint on hover */}
              {!isFabOpen && (
                <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-lg text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-white/10 pointer-events-none">
                  发现更多玩法 ✨
                </div>
              )}
            </button>
          </div>

          {/* Main Content */}
          <div className="relative z-20 flex flex-col min-h-screen">
            <Header
              displayTimezone={displayTimezone}
              setDisplayTimezone={setDisplayTimezone}
              onlineCount={onlineCount}
              onlineUsers={onlineUsers}
              onLogout={handleLogout}
            />

            <Countdown countdown={countdown} />
            <Danmaku danmakus={danmakus} />
            <FlipClock displayTime={displayTime} />

            <div className="bg-black/10 backdrop-blur-sm p-4 mt-auto">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4">
                <ChatRoom
                  currentUser={username}
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  displayTimezone={displayTimezone}
                  userRole={role}
                  adminActions={adminActions}
                  userRolesMap={userRolesMap}
                  gameState={game.gameState}
                />
                <WishWall
                  wishes={wishes}
                  onSendWish={handleSendWish}
                  currentUser={username}
                  displayTimezone={displayTimezone}
                  userRolesMap={userRolesMap}
                />
              </div>
            </div>

            {showWishEffect && <WishEffect onComplete={() => setShowWishEffect(false)} />}

            {/* Idiom Game Layers */}
            <IdiomGame
              gameState={game.gameState}
              gamePlayers={game.gamePlayers}
              winner={game.winner}
              invitation={game.invitation}
              isJoined={game.isJoined}
              challengeInfo={game.challengeInfo}
              onJoin={game.joinGame}
              onSubmit={game.submitIdiom}
              onChallenge={game.challenge}
              onVote={game.vote}
              currentUser={username}
              onCloseWinner={game.clearWinner}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default App;
