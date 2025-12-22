/**
 * CSS类名辅助工具
 * 用于简化条件类名的生成和组合
 */

/**
 * 组合多个类名，过滤掉假值
 * @param  {...any} classes - 类名列表，可以是字符串、对象或数组
 * @returns {string} 组合后的类名字符串
 *
 * @example
 * cn('base-class', isActive && 'active', { 'disabled': isDisabled })
 * // => 'base-class active disabled'
 */
export const cn = (...classes) => {
  return classes
    .flat()
    .filter(Boolean)
    .map(cls => {
      if (typeof cls === 'string') return cls;
      if (typeof cls === 'object') {
        return Object.entries(cls)
          .filter(([_, value]) => value)
          .map(([key]) => key)
          .join(' ');
      }
      return '';
    })
    .join(' ')
    .trim();
};

/**
 * 根据用户角色生成徽章样式
 * @param {string} role - 用户角色
 * @param {Object} options - 可选配置
 * @returns {string} 类名字符串
 */
export const getRoleBadgeClass = (role, options = {}) => {
  const { size = 'default', variant = 'default' } = options;

  const baseClasses = 'flex items-center gap-1 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider';

  const sizeClasses = {
    sm: 'text-[9px]',
    default: 'text-[10px]',
    lg: 'text-xs',
  };

  const roleClasses = {
    root: 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-[0_0_10px_rgba(251,191,36,0.5)]',
    admin: 'bg-blue-500 text-white',
    user: 'bg-white/5 text-white/40 border border-white/10',
  };

  return cn(
    baseClasses,
    sizeClasses[size],
    roleClasses[role] || roleClasses.user
  );
};

/**
 * 根据用户状态生成消息容器样式
 * @param {Object} status - 用户状态对象 { role, isMuted, isBanned }
 * @returns {string} 类名字符串
 */
export const getMessageContainerClass = (status) => {
  const { role, isMuted, isBanned } = status;

  const baseClasses = 'backdrop-blur-sm rounded-lg p-2 shadow-sm border relative group transition-all duration-300';

  // 如果用户受限，显示弱化样式
  if (isBanned || isMuted) {
    return cn(
      baseClasses,
      'bg-white/5 border-white/5 opacity-50 grayscale-[0.8] scale-[0.98] origin-left'
    );
  }

  // 根据角色显示不同样式
  const roleClasses = {
    root: 'bg-gradient-to-r from-yellow-500/30 via-orange-500/30 to-yellow-500/30 border-yellow-400/50 ring-1 ring-yellow-400/20',
    admin: 'bg-gradient-to-br from-blue-500/30 to-purple-500/30 border-white/20',
    user: 'bg-white/5 border-white/10 hover:bg-white/10',
  };

  return cn(baseClasses, roleClasses[role] || roleClasses.user);
};

/**
 * 生成许愿卡片的容器类名
 * @param {Object} status - 用户状态对象 { role, isMuted, isBanned }
 * @returns {string} 类名字符串
 */
export const getWishCardClass = (status) => {
  const { role, isMuted, isBanned } = status;
  const baseClasses = 'backdrop-blur-md rounded-2xl p-3 shadow-xl border relative transition-all duration-300';

  if (isBanned || isMuted) {
    return cn(
      baseClasses,
      'bg-white/5 border-white/5 opacity-50 grayscale-[0.8] scale-[0.98] origin-left shadow-none'
    );
  }

  const roleClasses = {
    root: 'bg-gradient-to-r from-yellow-500/20 via-pink-500/20 to-orange-500/20 border-yellow-400/50 ring-1 ring-yellow-400/20',
    admin: 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-400/30',
    user: 'bg-white/10 border-white/10 hover:bg-white/15',
  };

  return cn(baseClasses, roleClasses[role] || roleClasses.user);
};

/**
 * 生成按钮样式
 * @param {Object} options - 按钮配置
 * @returns {string} 类名字符串
 */
export const getButtonClass = (options = {}) => {
  const {
    variant = 'primary',
    size = 'default',
    disabled = false,
    fullWidth = false,
  } = options;

  const baseClasses = 'flex justify-center items-center gap-2 rounded-xl font-bold transition-all transform active:scale-95';

  const variantClasses = {
    primary: 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg hover:brightness-110',
    secondary: 'bg-white/10 text-white border border-white/20 hover:bg-white/20',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    success: 'bg-green-600 text-white hover:bg-green-700',
    ghost: 'bg-transparent text-white hover:bg-white/10',
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    default: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const disabledClasses = disabled
    ? 'opacity-50 cursor-not-allowed pointer-events-none'
    : 'cursor-pointer';

  return cn(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    disabledClasses,
    { 'w-full': fullWidth }
  );
};

/**
 * 生成输入框样式
 * @param {Object} options - 输入框配置
 * @returns {string} 类名字符串
 */
export const getInputClass = (options = {}) => {
  const {
    disabled = false,
    error = false,
    fullWidth = false,
  } = options;

  const baseClasses = 'bg-black/40 border rounded-xl px-4 py-3 text-white outline-none transition-all';

  const stateClasses = cn(
    disabled && 'opacity-50 cursor-not-allowed',
    error ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-pink-500/50'
  );

  return cn(
    baseClasses,
    stateClasses,
    { 'w-full': fullWidth }
  );
};

/**
 * 生成模态框容器样式
 * @param {Object} options - 模态框配置
 * @returns {string} 类名字符串
 */
export const getModalClass = (options = {}) => {
  const { size = 'default' } = options;

  const baseClasses = 'bg-gray-900/95 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl overflow-hidden';

  const sizeClasses = {
    sm: 'max-w-md',
    default: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return cn(baseClasses, sizeClasses[size]);
};

/**
 * 生成状态指示器样式
 * @param {string} status - 状态类型: 'online', 'offline', 'muted', 'banned'
 * @returns {string} 类名字符串
 */
export const getStatusIndicatorClass = (status) => {
  const baseClasses = 'inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase';

  const statusClasses = {
    online: 'bg-green-500/20 text-green-400 border border-green-500/30',
    offline: 'bg-gray-500/20 text-gray-400 border border-gray-500/30',
    muted: 'bg-orange-500/20 text-orange-400 border border-orange-500/30 animate-pulse',
    banned: 'bg-red-500/20 text-red-400 border border-red-500/30',
  };

  return cn(baseClasses, statusClasses[status] || statusClasses.offline);
};
