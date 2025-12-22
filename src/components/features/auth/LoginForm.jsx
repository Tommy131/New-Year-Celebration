import React, { useState, useEffect, useRef } from 'react';
import { User, Mail, Palette, Lock, ArrowRight, UserPlus, LogIn } from 'lucide-react';
import { Modal } from '../../ui/common/Modal';
import { cn, getInputClass, getButtonClass } from '../../../utils/classNames';
import { validateEmail } from '../../../utils/validation';
import { LIMITS } from '../../../utils/constants';

const COLOR_OPTIONS = [
  { value: '#FF6B6B', label: '热情红', gradient: 'from-red-400 to-red-600' },
  { value: '#4ECDC4', label: '清新蓝', gradient: 'from-cyan-400 to-cyan-600' },
  { value: '#95E1D3', label: '薄荷绿', gradient: 'from-emerald-400 to-emerald-600' },
  { value: '#F38181', label: '粉红色', gradient: 'from-pink-400 to-pink-600' },
  { value: '#AA96DA', label: '淡紫色', gradient: 'from-purple-400 to-purple-600' },
  { value: '#FCBAD3', label: '樱花粉', gradient: 'from-pink-300 to-pink-500' },
  { value: '#A8D8EA', label: '天空蓝', gradient: 'from-blue-300 to-blue-500' },
  { value: '#FFD93D', label: '阳光黄', gradient: 'from-yellow-400 to-yellow-600' },
  { value: '#FF9A8B', label: '珊瑚橙', gradient: 'from-orange-400 to-orange-600' },
  { value: '#C7B8EA', label: '薰衣草', gradient: 'from-indigo-300 to-indigo-500' },
  { value: '#FFB6B9', label: '蜜桃粉', gradient: 'from-rose-300 to-rose-500' },
  { value: '#BAE1FF', label: '冰川蓝', gradient: 'from-sky-300 to-sky-500' },
];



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
  const [identifier, setIdentifier] = useState(''); // Email or Username for login
  const [showColorPicker, setShowColorPicker] = useState(false);
  const colorPickerRef = useRef(null);

  const [modalConfig, setModalConfig] = useState({ isOpen: false, title: '', message: '', type: 'error' });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (colorPickerRef.current && !colorPickerRef.current.contains(e.target)) setShowColorPicker(false);
    };
    if (showColorPicker) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showColorPicker]);

  useEffect(() => {
    if (errorMessage && errorMessage.trim()) {
      setModalConfig({ isOpen: true, title: '身份验证失败', message: errorMessage, type: 'error' });
    }
  }, [errorMessage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (setErrorMessage) setErrorMessage('');
    if (mode === 'login') {
      if (!identifier.trim() || !password) return setModalConfig({ isOpen: true, title: '提示', message: '请输入账号和密码', type: 'warning' });
      handleLogin(identifier, password);
    } else {
      if (!username.trim() || username.length < LIMITS.MIN_USERNAME_LENGTH) return setModalConfig({ isOpen: true, title: '提示', message: `昵称至少${LIMITS.MIN_USERNAME_LENGTH}个字符`, type: 'warning' });
      if (!validateEmail(email)) return setModalConfig({ isOpen: true, title: '提示', message: '请输入有效的邮箱', type: 'warning' });
      if (!password || password.length < LIMITS.MIN_PASSWORD_LENGTH) return setModalConfig({ isOpen: true, title: '提示', message: `密码至少${LIMITS.MIN_PASSWORD_LENGTH}位`, type: 'warning' });
      handleRegister(username, email, password);
    }
  };

  // 当切换登录/注册模式时清除错误
  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setModalConfig({ isOpen: false, title: '', message: '', type: 'error' });
    if (setErrorMessage) setErrorMessage(''); // 清除后端错误消息
  };

  // 当用户输入时清除错误状态
  const clearError = () => {
    if (modalConfig.isOpen) {
      setModalConfig({ ...modalConfig, isOpen: false });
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
                    value={identifier}
                    onChange={(e) => { setIdentifier(e.target.value); clearError(); }}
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
                    maxLength={LIMITS.MAX_WISH_LENGTH} // Using a generic limit or adding a specific one later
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
                <div className="relative" ref={colorPickerRef}>
                  <button
                    type="button"
                    onClick={() => setShowColorPicker(!showColorPicker)}
                    className={cn(getInputClass({ fullWidth: true }), 'flex items-center justify-between hover:bg-white/10')}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full border border-white/40" style={{ backgroundColor: userColor }} />
                      <span className="text-sm">{COLOR_OPTIONS.find(c => c.value === userColor)?.label || '选取颜色'}</span>
                    </div>
                    <Palette className="w-5 h-5 text-white/30" />
                  </button>

                  {showColorPicker && (
                    <div className="absolute bottom-full mb-3 left-0 w-full bg-[#1A1A1A]/95 backdrop-blur-3xl border border-white/10 rounded-3xl p-4 shadow-2xl grid grid-cols-4 gap-3 z-50 animate-in fade-in slide-in-from-bottom-2">
                      {COLOR_OPTIONS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => { setUserColor(c.value); setShowColorPicker(false); }}
                          className={`w-full aspect-square rounded-2xl border-2 transition-all hover:scale-110 ${userColor === c.value ? 'border-white ring-2 ring-white/20' : 'border-transparent'}`}
                          style={{ backgroundColor: c.value }}
                          title={c.label}
                        />
                      ))}
                    </div>
                  )}
                </div>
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
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />
    </div>
  );
};
