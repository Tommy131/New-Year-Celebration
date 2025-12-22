import { useState, useEffect } from 'react';
import { LoginForm } from './components/LoginForm';
import { Header } from './components/Header';
import { FlipClock } from './components/FlipClock';
import { Countdown } from './components/Countdown';
import { Danmaku } from './components/Danmaku';
import { ChatRoom } from './components/ChatRoom';
import { WishWall } from './components/WishWall';
import { Fireworks } from './components/Fireworks';
import { TestPanel } from './components/TestPanel';
import { AdminPanel } from './components/AdminPanel';
import { Stars } from './components/Stars';
import { WishEffect } from './components/WishEffect';
import { Modal } from './components/Modal';
import { NewYearEffect } from './components/NewYearEffect';
import { useAuth } from './hooks/useAuth';
import { useTime } from './hooks/useTime';
import { useMessages } from './hooks/useMessages';
import { useWishes } from './hooks/useWishes';
import { useOnlineCount } from './hooks/useOnlineCount';
import { getSkyGradient, isNightTime } from './utils/time';
import { ShieldAlert, Settings, Plus, X as CloseIcon } from 'lucide-react';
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

  const { messages, danmakus, sendMessage } = useMessages();
  const { wishes, sendWish } = useWishes();
  const onlineCount = useOnlineCount();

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
    if (role !== 'admin' && role !== 'root') {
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
            message: `您的权限已变更为: ${data.newRole === 'root' ? 'ROOT' : data.newRole === 'admin' ? '管理员' : '普通用户'}`,
            type: data.newRole === 'user' ? 'warning' : 'success'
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

  const handleSendMessage = (message) => sendMessage(message, username, userColor, timezone);
  const handleSendWish = (wish) => {
    const success = sendWish(wish, username, userColor, timezone);
    if (success) setShowWishEffect(true);
    return success;
  };

  const isAdmin = role === 'admin' || role === 'root';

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
          skyGradient={gradients.current || getSkyGradient(new Date())}
        />
      ) : (
        <div className="min-h-screen relative overflow-hidden flex flex-col">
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
            />
          )}

          {showNewYearEffect && (
            <NewYearEffect onComplete={() => setShowNewYearEffect(false)} />
          )}

          {/* Floating Action Button System */}
          <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-3">
            {isFabOpen && (
              <div className="flex flex-col items-end gap-3 mb-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
                {isAdmin && (
                  <div className="flex items-center gap-3">
                    <span className="bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/20 shadow-lg">管理后台</span>
                    <button
                      onClick={() => {
                        setShowAdminPanel(true);
                        setIsFabOpen(false);
                      }}
                      className="bg-yellow-600 hover:bg-yellow-500 text-white p-3 rounded-full shadow-2xl transition-all transform hover:scale-110 border border-yellow-400/50"
                    >
                      <ShieldAlert className="w-6 h-6" />
                    </button>
                  </div>
                )}

                {isAdmin && (
                  <div className="flex items-center gap-3">
                    <span className="bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/20 shadow-lg">控制面板</span>
                    <button
                      onClick={() => {
                        setShowTestPanel(true);
                        setIsFabOpen(false);
                      }}
                      className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white p-3 rounded-full shadow-2xl transition-all transform hover:scale-110 border border-white/30"
                    >
                      <Settings className="w-6 h-6" />
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => setIsFabOpen(!isFabOpen)}
              className={`p-4 rounded-full shadow-2xl transition-all transform hover:scale-105 active:scale-95 border border-white/30 backdrop-blur-md ${isFabOpen
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
            >
              {isFabOpen ? <CloseIcon className="w-6 h-6" /> : <Plus className="w-8 h-8" />}
            </button>
          </div>

          {/* Main Content */}
          <div className="relative z-20 flex flex-col min-h-screen">
            <Header
              displayTimezone={displayTimezone}
              setDisplayTimezone={setDisplayTimezone}
              onlineCount={onlineCount}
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
          </div>
        </div>
      )}
    </>
  );
};

export default App;
