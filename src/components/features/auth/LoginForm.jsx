import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, ArrowRight, UserPlus, LogIn, Eye, EyeOff } from 'lucide-react';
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
  skyGradient,
  isAuthenticating // Added prop
}) => {
  const [mode, setMode] = useState('login');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [isSuccess, setIsSuccess] = useState(false); // Success state for registration
  const [showPassword, setShowPassword] = useState(false); // Password visibility state

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'error'
  });

  // Handle external errors
  useEffect(() => {
    if (errorMessage && errorMessage.trim()) {
      setModalConfig({
        isOpen: true,
        title: '身份验证失败',
        message: errorMessage,
        type: 'error'
      });
      setIsSuccess(false); // Reset success state if an error message comes in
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
      // Registration local success UI first
      setIsSuccess(true);
      setTimeout(() => {
        handleRegister(username, email, password);
      }, 2000);
    }
  };

  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setModalConfig({ isOpen: false, title: '', message: '', type: 'error' });
    if (setErrorMessage) setErrorMessage('');
  };

  const clearError = () => {
    if (modalConfig.isOpen) setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (setErrorMessage) setErrorMessage('');
    setIsSuccess(false);
  };

  // 渲染加载中状态 (解决闪烁)
  if (isAuthenticating) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-white" style={{ background: skyGradient }}>
        <div className="relative">
          <div className="w-24 h-24 border-4 border-white/20 border-t-white rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-2xl animate-pulse">🕰️</div>
        </div>
        <div className="mt-8 text-xl font-black tracking-widest opacity-80 animate-pulse">正在同步跨年通行证...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden text-white" style={{ background: skyGradient }}>
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      <div className={cn(
        "relative bg-black/40 backdrop-blur-3xl rounded-[3rem] shadow-2xl border border-white/10 p-8 md:p-12 w-full max-w-lg transition-all duration-700",
        isSuccess ? "scale-95 opacity-0 translate-y-10" : "scale-100 opacity-100 translate-y-0"
      )}>
        {/* Success Overlay */}
        {isSuccess && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-3xl rounded-[3rem] animate-in fade-in duration-500">
            <div className="text-6xl mb-6 animate-bounce">🎊</div>
            <h2 className="text-3xl font-black mb-2">欢迎加入!</h2>
            <p className="text-white/80">正在为您开启庆典大门...</p>
          </div>
        )}

        <div className="text-center mb-10">
          <div className="inline-block px-4 py-1.5 bg-white/20 rounded-full text-[10px] font-black tracking-[0.3em] uppercase mb-4 border border-white/20 text-white">
            Countdown {new Date().getFullYear() + (new Date().getMonth() >= 10 ? 1 : 0)}
          </div>
          <h1 className="text-5xl font-black mb-4 tracking-tighter">
            {mode === 'login' ? '🔑 开启庆典' : '🌟 注册席位'}
          </h1>
          <p className="text-white/80 font-medium tracking-wide">
            {mode === 'login' ? '用您的身份锁开启云端跨年之门' : '创建一个永远记录在这一刻的派对数字身份'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-black/40 p-1.5 rounded-2xl mb-10 border border-white/10">
          <button
            onClick={() => handleModeSwitch('login')}
            className={cn(
              "flex-1 py-3.5 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all duration-300",
              mode === 'login' ? "bg-white text-black shadow-2xl" : "text-white/60 hover:text-white"
            )}
          >
            <LogIn className="w-4 h-4" /> 登录
          </button>
          <button
            onClick={() => handleModeSwitch('register')}
            className={cn(
              "flex-1 py-3.5 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all duration-300",
              mode === 'register' ? "bg-white text-black shadow-2xl" : "text-white/60 hover:text-white"
            )}
          >
            <UserPlus className="w-4 h-4" /> 注册
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {mode === 'login' ? (
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80 ml-1">身份凭证 / 邮箱</label>
              <div className="relative group">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50 group-focus-within:text-white transition-colors" />
                <input
                  type="text"
                  value={loginIdentifier}
                  onChange={(e) => { setLoginIdentifier(e.target.value); clearError(); }}
                  placeholder="请输入您的昵称或邮箱"
                  className="w-full h-14 bg-black/30 border border-white/20 rounded-2xl pl-14 pr-6 text-sm font-bold focus:outline-none focus:border-white/50 focus:bg-black/50 transition-all placeholder:text-white/30"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80 ml-1">庆典昵称</label>
                  <div className="relative group">
                    <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50 group-focus-within:text-white transition-colors" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => { setUsername(e.target.value); clearError(); }}
                      placeholder="您的炫酷称呼"
                      className="w-full h-14 bg-black/30 border border-white/20 rounded-2xl pl-14 pr-6 text-sm font-bold focus:outline-none focus:border-white/50 transition-all placeholder:text-white/30"
                      maxLength={LIMITS.MAX_WISH_LENGTH}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80 ml-1">邮箱地址</label>
                  <div className="relative group">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50 group-focus-within:text-white transition-colors" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); clearError(); }}
                      placeholder="mail@example.com"
                      className="w-full h-14 bg-black/30 border border-white/20 rounded-2xl pl-14 pr-6 text-sm font-bold focus:outline-none focus:border-white/50 transition-all placeholder:text-white/30"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80 ml-1">专属视觉特征 (颜色)</label>
                <ColorPicker value={userColor} onChange={setUserColor} />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80 ml-1">准入密码</label>
            <div className="relative group">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50 group-focus-within:text-white transition-colors" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); clearError(); }}
                placeholder="••••••••"
                className="w-full h-14 bg-black/30 border border-white/20 rounded-2xl pl-14 pr-14 text-sm font-bold focus:outline-none focus:border-white/50 transition-all placeholder:text-white/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSuccess}
            className="w-full h-16 bg-white text-black rounded-[1.25rem] font-black text-lg flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_20px_40px_rgba(255,255,255,0.1)] hover:shadow-[0_20px_50px_rgba(255,255,255,0.2)] disabled:opacity-50"
          >
            {mode === 'login' ? '立即进入' : '签发通行证'}
            <ArrowRight className="w-6 h-6" />
          </button>
        </form>
      </div>

      <Modal
        isOpen={modalConfig.isOpen}
        onClose={clearError}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />
    </div>
  );
};
