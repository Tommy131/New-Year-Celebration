// ==================== User & Roles ====================
export const ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  ROOT: 'root',
};

export const ROLE_LABELS = {
  [ROLES.ROOT]: 'ROOT',
  [ROLES.ADMIN]: '管理员',
  [ROLES.USER]: '普通用户',
};

// ==================== Game States ====================
export const GAME_STATE = {
  IDLE: 'IDLE',
  INVITING: 'INVITING',
  PLAYING: 'PLAYING',
};

// ==================== Socket Events ====================
export const SOCKET_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',

  // Authentication
  LOGIN: 'login',
  REGISTER: 'register',
  LOGIN_SUCCESS: 'login_success',
  LOGIN_ERROR: 'login_error',
  FORCE_DISCONNECT: 'force_disconnect',

  // Messages
  SEND_MESSAGE: 'send_message',
  NEW_MESSAGE: 'new_message',

  // Wishes
  SEND_WISH: 'send_wish',
  NEW_WISH: 'new_wish',
  WISH_ERROR: 'wish_error',

  // Users
  ONLINE_COUNT: 'online_count',
  ONLINE_USERS_LIST: 'online_users_list',
  USER_ONLINE: 'user_online',
  USER_OFFLINE: 'user_offline',
  ROLE_UPDATED: 'role_updated',
  USER_ROLE_CHANGED: 'user_role_changed',
  USER_ROLES_LIST: 'user_roles_list',

  // Admin
  ADMIN_USER_LIST: 'admin_user_list',
  ADMIN_PROFANITY_LIST: 'admin_profanity_list',

  // Game
  IDIOM_GAME_INVITE: 'idiom_game_invite',
  IDIOM_GAME_STATE: 'idiom_game_state',
  IDIOM_GAME_JOIN: 'idiom_game_join',
  IDIOM_GAME_SUBMIT: 'idiom_game_submit',
  IDIOM_GAME_CHALLENGE: 'idiom_game_challenge',
  IDIOM_GAME_VOTE: 'idiom_game_vote',

  // Generic
  ERROR: 'error',
  SUCCESS: 'success',
};

// ==================== Colors & UI ====================
export const COLORS = {
  DEFAULT: '#3b82f6',
  PRIMARY: '#3b82f6',
  SUCCESS: '#10b981',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
};

export const BADGE_STYLES = {
  [ROLES.ROOT]: {
    gradient: 'from-yellow-400 to-orange-500',
    shadow: '0_0_10px_rgba(251,191,36,0.5)',
    border: 'border-yellow-400/50',
    text: 'text-white',
  },
  [ROLES.ADMIN]: {
    gradient: 'from-blue-500 to-purple-500',
    shadow: '',
    border: 'border-blue-500/30',
    text: 'text-white',
  },
  [ROLES.USER]: {
    gradient: '',
    shadow: '',
    border: 'border-white/10',
    text: 'text-white/40',
  },
};

// ==================== Storage ====================
export const STORAGE_KEYS = {
  USER_AUTH: 'userAuth',
  MESSAGE_PREFIX: 'msg:',
  WISH_PREFIX: 'wish:',
  USER_PREFIX: 'user:',
};

// ==================== Limits & Timing ====================
export const LIMITS = {
  MIN_PASSWORD_LENGTH: 6,
  MAX_MESSAGES: 50,
  MAX_WISHES: 20,
  REFRESH_INTERVAL: 3000,
  DANMAKU_DURATION: 15000,

  // Game limits
  MIN_PLAYERS: 2,
  DEFAULT_TURN_TIME: 30,
  DEFAULT_ASSEMBLY_TIMEOUT: 60,
  DEFAULT_MUTE_DURATION: 5,
};

// ==================== Validation ====================
export const VALIDATION = {
  USERNAME_MIN_LENGTH: 2,
  USERNAME_MAX_LENGTH: 20,
  PASSWORD_MIN_LENGTH: 6,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  IDIOM_REGEX: /^[\u4e00-\u9fa5]{4}$/,
};

// ==================== Time Zones ====================
export const TIMEZONES = {
  LOCAL: 'local',
  BEIJING: 'Asia/Shanghai',
};

// ==================== Modal Types ====================
export const MODAL_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
};

// ==================== 关键字触发配置 ====================
export const KEYWORD_TRIGGERS = {
  '666': { text: '666', effect: 'awesome' },
  '老铁666': { text: '老铁666', effect: 'awesome' },
  '给力': { text: '给力', effect: 'awesome' },
  '牛': { text: '牛', effect: 'awesome' },
  '厉害': { text: '厉害', effect: 'awesome' },
  '棒': { text: '棒', effect: 'awesome' },
  '赞': { text: '赞', effect: 'thumbsUp' },
  '爱了': { text: '爱了', effect: 'hearts' },
  '么么哒': { text: '么么哒', effect: 'hearts' },
  '❤️': { text: '❤️', effect: 'hearts' },
  '❤': { text: '❤', effect: 'hearts' }
};
