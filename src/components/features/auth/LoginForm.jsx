import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, ArrowRight, UserPlus, LogIn } from 'lucide-react';
import { Modal } from '../../ui/common/Modal';
import { cn, getInputClass, getButtonClass } from '../../../utils/classNames';
import { LIMITS } from '../../../utils/constants';

// Sub-components and utilities
import { ColorPicker } from './login/ColorPicker';
import { validateLogin, validateRegister } from './login/validators';

export const LoginForm = ({
  username, setUsername,
  password, setPassword,
  email, setEmail,
  userColor, setUserColor,
  handleLogin,
  handleRegister,
  errorMessage,
  setErrorMessage,
  skyGradient
}) => {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [loginIdentifier, setLoginIdentifier] = useState(''); // Email or Username for login
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'error'
  });

  // Handle external error messages (from backend)
  useEffect(() => {
    if (errorMessage && errorMessage.trim()) {
      setModalConfig({
        isOpen: true,
        title: '身份验证失败',
        message: errorMessage,
        type: 'error'
      });
    }
  }, [errorMessage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (setErrorMessage) setErrorMessage('');

    if (mode === 'login') {
      const error = validateLogin({ identifier: loginIdentifier, password });
      if (error) {
        return setModalConfig({
          isOpen: true,
          title: '提示',
          message: error,
          type: 'warning'
        });
      }
      handleLogin(loginIdentifier, password);
    } else {
      const error = validateRegister({ username, email, password });
      if (error) {
        return setModalConfig({
          isOpen: true,
          title: '提示',
          message: error,
          type: 'warning'
        });
      }
      handleRegister(username, email, password);
    }
  };

  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setModalConfig({ isOpen: false, title: '', message: '', type: 'error' });
    if (setErrorMessage) setErrorMessage('');
  };

  const clearError = () => {
    if (modalConfig.isOpen) {
      setModalConfig(prev => ({ ...prev, isOpen: false }));
    }
    if (setErrorMessage) setErrorMessage('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden text-white" style={{ background: skyGradient }}>
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-white/5 rounded-full blur-3xl animate-pulse delay-700" />
      </div>

      <div className="relative bg-white/10 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-white/20 p-8 md:p-12 w-full max-w-md transition-all duration-500">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-black mb-4 drop-shadow-2xl">
            {mode === 'login' ? '🔑 登录' : '🌟 注册'}
          </h1>
          <p className="text-white/60 font-medium">
            {mode === 'login' ? '输入您的昵称或邮箱继续' : '创建您的跨年派对通行证'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-black/20 p-1 rounded-2xl mb-8">
          <button
            onClick={() => handleModeSwitch('login')}
            className={`flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${mode === 'login' ? 'bg-white text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
          >
            <LogIn className="w-4 h-4" /> 登录
          </button>
          <button
            onClick={() => handleModeSwitch('register')}
            className={`flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${mode === 'register' ? 'bg-white text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
          >
            <UserPlus className="w-4 h-4" /> 注册
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {mode === 'login' ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">昵称 / 邮箱</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                  <input
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => { setLoginIdentifier(e.target.value); clearError(); }}
                    placeholder="请输入昵称或邮箱"
                    className={cn(getInputClass({ fullWidth: true }), 'pl-12')}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">选择昵称</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); clearError(); }}
                    placeholder="您的炫酷称呼"
                    className={cn(getInputClass({ fullWidth: true }), 'pl-12')}
                    maxLength={LIMITS.MAX_WISH_LENGTH}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">邮箱地址</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); clearError(); }}
                    placeholder="example@mail.com"
                    className={cn(getInputClass({ fullWidth: true }), 'pl-12')}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">专属颜色</label>
                <ColorPicker value={userColor} onChange={setUserColor} />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">进入密码</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); clearError(); }}
                placeholder="••••••••"
                className={cn(getInputClass({ fullWidth: true }), 'pl-12')}
              />
            </div>
          </div>

          <button
            type="submit"
            className={cn(getButtonClass({ fullWidth: true, size: 'lg' }), 'bg-white text-black hover:bg-white/90 shadow-xl hover:shadow-white/10')}
          >
            {mode === 'login' ? '立即进入' : '完成注册'}
            <ArrowRight className="w-6 h-6" />
          </button>
        </form>
      </div>

      <Modal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig(prev => ({ ...prev, isOpen: false }))}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />
    </div>
  );
};
