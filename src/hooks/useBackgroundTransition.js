import React from 'react';
import { LoginForm } from './components/LoginForm';
import { Header } from './components/Header';
import { FlipClock } from './components/FlipClock';
import { Countdown } from './components/Countdown';
import { Danmaku } from './components/Danmaku';
import { ChatRoom } from './components/ChatRoom';
import { WishWall } from './components/WishWall';
import { Fireworks } from './components/Fireworks';
import { TestPanel } from './components/TestPanel';
import { Stars } from './components/Stars';
import { useAuth } from './hooks/useAuth';
import { useTime } from './hooks/useTime';
import { useMessages } from './hooks/useMessages';
import { useWishes } from './hooks/useWishes';
import { useOnlineCount } from './hooks/useOnlineCount';
import { useBackgroundTransition } from './hooks/useBackgroundTransition';
import { getSkyGradient, isNightTime } from './utils/time';
import './styles/animations.css';

const App = () => {
  const {
    username,
    setUsername,
    email,
    setEmail,
    userColor,
    setUserColor,
    isLoggedIn,
    errorMessage,
    handleLogin,
  } = useAuth();

  const {
    localTime,
    beijingTime,
    displayTimezone,
    setDisplayTimezone,
    countdown,
    showFireworks,
    currentPreset,
    setTestTimePreset,
    triggerFireworks,
  } = useTime();

  const { messages, danmakus, sendMessage } = useMessages(username);
  const { wishes, sendWish } = useWishes();
  const onlineCount = useOnlineCount();

  // 使用背景过渡 Hook
  const background = useBackgroundTransition(() => getSkyGradient(localTime));

  const showStars = isNightTime(localTime);
  const displayTime = displayTimezone === 'local' ? localTime : beijingTime;

  const handleSendMessage = (message) => {
    return sendMessage(message, username, userColor);
  };

  const handleSendWish = (wish) => {
    return sendWish(wish, username, userColor);
  };

  if (!isLoggedIn) {
    return (
      <LoginForm
        username={username}
        setUsername={setUsername}
        email={email}
        setEmail={setEmail}
        userColor={userColor}
        setUserColor={setUserColor}
        handleLogin={handleLogin}
        errorMessage={errorMessage}
        skyGradient={background.base || getSkyGradient(new Date())}
      />
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col">
      {/* 背景基础层 */}
      <div
        className="fixed inset-0"
        style={{
          background: background.base,
          zIndex: 0
        }}
      />

      {/* 背景过渡层 */}
      <div
        className="fixed inset-0"
        style={{
          background: background.overlay,
          zIndex: 1,
          opacity: background.showOverlay ? 1 : 0,
          transition: 'opacity 2s ease-in-out',
          pointerEvents: 'none'
        }}
      />

      {/* 星星背景 */}
      <Stars show={showStars} />

      {/* 烟花效果 */}
      <Fireworks showFireworks={showFireworks} />

      {/* 测试面板 */}
      <TestPanel
        onTimeChange={setTestTimePreset}
        onTriggerFireworks={triggerFireworks}
        currentPreset={currentPreset}
      />

      {/* 内容层 */}
      <div className="relative z-20 flex flex-col min-h-screen">
        <Header
          displayTimezone={displayTimezone}
          setDisplayTimezone={setDisplayTimezone}
          onlineCount={onlineCount}
        />

        <Countdown countdown={countdown} />

        <Danmaku danmakus={danmakus} />

        <FlipClock displayTime={displayTime} />

        <div className="bg-black/10 backdrop-blur-sm p-4">
          <div className="max-w-7xl mx-auto flex gap-4">
            <ChatRoom
              messages={messages}
              onSendMessage={handleSendMessage}
            />
            <WishWall
              wishes={wishes}
              onSendWish={handleSendWish}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
