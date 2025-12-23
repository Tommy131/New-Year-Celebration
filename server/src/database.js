import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, '../database.sqlite');

const db = new Database(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    uuid TEXT PRIMARY KEY,
    username TEXT UNIQUE,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'user',
    is_banned INTEGER DEFAULT 0,
    ban_reason TEXT,
    ban_expires DATETIME,
    banned_by_uuid TEXT,
    banned_at DATETIME,
    is_muted INTEGER DEFAULT 0,
    mute_expires DATETIME,
    muted_by_uuid TEXT,
    ip TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    user_uuid TEXT,
    username TEXT,
    text TEXT,
    color TEXT,
    timezone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_uuid) REFERENCES users(uuid)
  );

  CREATE TABLE IF NOT EXISTS wishes (
    id TEXT PRIMARY KEY,
    user_uuid TEXT,
    username TEXT,
    text TEXT,
    color TEXT,
    timezone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_uuid) REFERENCES users(uuid)
  );

  CREATE TABLE IF NOT EXISTS profanity (
    word TEXT PRIMARY KEY
  );

  CREATE TABLE IF NOT EXISTS global_settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS profanity_violations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_uuid TEXT,
    violated_word TEXT,
    message_text TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_uuid) REFERENCES users(uuid)
  );

  CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY,
    user_uuid TEXT,
    username TEXT,
    url TEXT NOT NULL,
    time TEXT,
    thoughts TEXT,
    x REAL DEFAULT 0,
    y REAL DEFAULT 0,
    rotate REAL DEFAULT 0,
    scale REAL DEFAULT 1,
    fixed INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    is_violated INTEGER DEFAULT 0,
    violation_reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    md5 TEXT,
    FOREIGN KEY(user_uuid) REFERENCES users(uuid)
  );

  CREATE TABLE IF NOT EXISTS photo_comments (
    id TEXT PRIMARY KEY,
    photo_id TEXT,
    user_uuid TEXT,
    username TEXT,
    text TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(photo_id) REFERENCES photos(id),
    FOREIGN KEY(user_uuid) REFERENCES users(uuid)
  );

  CREATE TABLE IF NOT EXISTS photo_likes (
    photo_id TEXT,
    user_uuid TEXT,
    PRIMARY KEY(photo_id, user_uuid),
    FOREIGN KEY(photo_id) REFERENCES photos(id),
    FOREIGN KEY(user_uuid) REFERENCES users(uuid)
  );
`);

// 补丁：为旧版数据库添加 md5 字段
try {
  db.prepare('ALTER TABLE photos ADD COLUMN md5 TEXT').run();
} catch (e) {}

// Migration helpers
const addColumn = (table, column, type) => {
    try {
        db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
    } catch (e) {
        // Column likely exists
    }
};

addColumn('users', 'email', 'TEXT UNIQUE');
addColumn('users', 'role', "TEXT DEFAULT 'user'");
addColumn('users', 'is_banned', 'INTEGER DEFAULT 0');
addColumn('users', 'ban_reason', 'TEXT');
addColumn('users', 'ban_expires', 'DATETIME');
addColumn('users', 'banned_by_uuid', 'TEXT');
addColumn('users', 'banned_at', 'DATETIME');
addColumn('users', 'is_muted', 'INTEGER DEFAULT 0');
addColumn('users', 'mute_expires', 'DATETIME');
addColumn('users', 'muted_by_uuid', 'TEXT');
addColumn('users', 'mute_reason', 'TEXT');

// Password hashing using bcrypt
// We use bcryptjs for better compatibility, but the logic remains the same
import bcrypt from 'bcryptjs';

const hashPassword = (password) => {
  if (!password) return null;
  const salt = bcrypt.genSaltSync(12);
  return bcrypt.hashSync(password, salt);
};

export const database = {
  // User operations
  findUserByUsername: (username) => {
    const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
    return stmt.get(username);
  },

  findUserByEmail: (email) => {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email);
  },

  findUserByIdentifier: (identifier) => {
    const stmt = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?');
    return stmt.get(identifier, identifier);
  },

  createUser: (username, email, password, ip, role = 'user') => {
    const uuid = uuidv4();
    const passwordHash = hashPassword(password);
    const stmt = db.prepare('INSERT INTO users (uuid, username, email, password, role, ip, last_login) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)');
    stmt.run(uuid, username, email, passwordHash, role, ip);
    return { uuid, username, email, ip, role };
  },

  verifyUser: (identifier, password) => {
    const user = database.findUserByIdentifier(identifier);
    if (!user) return null;

    // Legacy support for plain text or old hashing can be handled here if needed
    // For now, we assume everything is hashed with bcrypt or needs migration
    if (!user.password) return user;

    try {
      if (bcrypt.compareSync(password, user.password)) {
        return user;
      }
    } catch (e) {
      console.error('Password verification error:', e);
    }
    return null;
  },

  updateUserLogin: (uuid, ip) => {
    const stmt = db.prepare('UPDATE users SET last_login = CURRENT_TIMESTAMP, ip = ? WHERE uuid = ?');
    stmt.run(ip, uuid);
  },

  getUserByUuid: (uuid) => {
    const stmt = db.prepare('SELECT * FROM users WHERE uuid = ?');
    return stmt.get(uuid);
  },

  updateUserRole: (uuid, role) => {
    const stmt = db.prepare('UPDATE users SET role = ? WHERE uuid = ?');
    stmt.run(role, uuid);
  },

  banUser: (uuid, reason, bannerUuid, expires = null) => {
    const stmt = db.prepare('UPDATE users SET is_banned = 1, ban_reason = ?, banned_by_uuid = ?, ban_expires = ?, banned_at = CURRENT_TIMESTAMP WHERE uuid = ?');
    stmt.run(reason, bannerUuid, expires, uuid);
  },

  unbanUser: (uuid) => {
    const stmt = db.prepare('UPDATE users SET is_banned = 0, ban_reason = NULL, ban_expires = NULL, banned_by_uuid = NULL, banned_at = NULL WHERE uuid = ?');
    stmt.run(uuid);
  },

  countBannedUsersByIp: (ip) => {
    const stmt = db.prepare('SELECT COUNT(*) as count FROM users WHERE ip = ? AND is_banned = 1');
    return stmt.get(ip).count;
  },

  muteUser: (uuid, expires, mutedByUuid, reason = null) => {
    const stmt = db.prepare('UPDATE users SET is_muted = 1, mute_expires = ?, muted_by_uuid = ?, mute_reason = ? WHERE uuid = ?');
    stmt.run(expires, mutedByUuid, reason, uuid);
  },

  unmuteUser: (uuid) => {
    const stmt = db.prepare('UPDATE users SET is_muted = 0, mute_expires = NULL, muted_by_uuid = NULL, mute_reason = NULL WHERE uuid = ?');
    stmt.run(uuid);
  },

  unmuteAllSystemMutedUsers: () => {
    const stmt = db.prepare("UPDATE users SET is_muted = 0, mute_expires = NULL, muted_by_uuid = NULL, mute_reason = NULL WHERE is_muted = 1 AND muted_by_uuid = 'system'");
    stmt.run();
  },

  getUserWithBanInfo: (uuid) => {
    return db.prepare(`
        SELECT u1.*, u2.username as banned_by_name
        FROM users u1
        LEFT JOIN users u2 ON u1.banned_by_uuid = u2.uuid
        WHERE u1.uuid = ?
    `).get(uuid);
  },

  getAllUsers: () => {
    return db.prepare(`
        SELECT
            u1.uuid, u1.username, u1.email, u1.role,
            u1.is_banned, u1.ban_reason, u1.ban_expires, u1.banned_at,
            u1.is_muted, u1.mute_expires, u1.muted_by_uuid, u1.mute_reason,
            u1.ip,
            u2.username as banned_by_name,
            u3.username as muted_by_name
        FROM users u1
        LEFT JOIN users u2 ON u1.banned_by_uuid = u2.uuid
        LEFT JOIN users u3 ON u1.muted_by_uuid = u3.uuid
        ORDER BY u1.created_at DESC
    `).all();
  },

  // Message operations
  createMessage: (userUuid, username, text, color, timezone) => {
    const id = uuidv4();
    const stmt = db.prepare('INSERT INTO messages (id, user_uuid, username, text, color, timezone) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run(id, userUuid, username, text, color, timezone);
    return { id, userUuid, username, text, color, timezone, created_at: new Date().toISOString() };
  },

  getRecentMessages: (limit = 100) => {
    const stmt = db.prepare(`
      SELECT m.*, u.role
      FROM messages m
      LEFT JOIN users u ON m.user_uuid = u.uuid
      ORDER BY m.created_at DESC LIMIT ?
    `);
    return stmt.all(limit).reverse();
  },

  // Wish operations
  createWish: (userUuid, username, text, color, timezone) => {
    const id = uuidv4();
    const stmt = db.prepare('INSERT INTO wishes (id, user_uuid, username, text, color, timezone) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run(id, userUuid, username, text, color, timezone);
    return { id, userUuid, username, text, color, timezone, created_at: new Date().toISOString() };
  },

  getRecentWishes: (limit = 50) => {
    const stmt = db.prepare(`
      SELECT w.*, u.role
      FROM wishes w
      LEFT JOIN users u ON w.user_uuid = u.uuid
      ORDER BY w.created_at DESC LIMIT ?
    `);
    return stmt.all(limit).reverse();
  },

  hasUserWished: (userUuid) => {
    const stmt = db.prepare('SELECT COUNT(*) as count FROM wishes WHERE user_uuid = ?');
    const result = stmt.get(userUuid);
    return result.count > 0;
  },

  // Profanity operations
  getProfanityList: () => {
    return db.prepare('SELECT word FROM profanity').all().map(r => r.word);
  },

  addProfanity: (word) => {
    const stmt = db.prepare('INSERT OR IGNORE INTO profanity (word) VALUES (?)');
    stmt.run(word.toLowerCase());
  },

  removeProfanity: (word) => {
    const stmt = db.prepare('DELETE FROM profanity WHERE word = ?');
    stmt.run(word.toLowerCase());
  },

  // Profanity violations tracking
  recordProfanityViolation: (userUuid, violatedWord, messageText) => {
    const stmt = db.prepare('INSERT INTO profanity_violations (user_uuid, violated_word, message_text) VALUES (?, ?, ?)');
    stmt.run(userUuid, violatedWord, messageText);
  },

  getProfanityViolationCount: (userUuid, sinceHours = 24) => {
    const stmt = db.prepare(`
      SELECT COUNT(*) as count FROM profanity_violations
      WHERE user_uuid = ?
      AND datetime(timestamp) > datetime('now', '-' || ? || ' hours')
    `);
    return stmt.get(userUuid, sinceHours).count;
  },

  clearProfanityViolations: (userUuid) => {
    const stmt = db.prepare('DELETE FROM profanity_violations WHERE user_uuid = ?');
    stmt.run(userUuid);
  },

  getStats: () => {
    const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
    const msgCount = db.prepare('SELECT COUNT(*) as c FROM messages').get().c;
    const wishCount = db.prepare('SELECT COUNT(*) as c FROM wishes').get().c;
    return { userCount, msgCount, wishCount };
  },

  // Root Admin Init
  initRootAdmin: (defaultUsername, defaultEmail, defaultPassword) => {
    const count = db.prepare('SELECT COUNT(*) as c FROM users WHERE role = ? OR role = ?').get('root', 'admin').c;
    if (count === 0) {
      console.log('🚀 Initializing Root Admin account...');
      return database.createUser(defaultUsername, defaultEmail, defaultPassword, '127.0.0.1', 'root');
    }
    return null;
  },

  // Settings operations
  getSetting: (key, defaultValue = null) => {
    const stmt = db.prepare('SELECT value FROM global_settings WHERE key = ?');
    const result = stmt.get(key);
    return result ? result.value : defaultValue;
  },

  setSetting: (key, value) => {
    const stmt = db.prepare('INSERT OR REPLACE INTO global_settings (key, value) VALUES (?, ?)');
    stmt.run(key, value.toString());
  },

  // Photo operations
  createPhoto: (userUuid, username, url, time, thoughts, x, y, md5) => {
    const id = uuidv4();
    const stmt = db.prepare('INSERT INTO photos (id, user_uuid, username, url, time, thoughts, x, y, md5) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    stmt.run(id, userUuid, username, url, time, thoughts, x, y, md5);
    const createdAt = new Date().toISOString();
    return {
      id, userId: username, url, time, thoughts, x, y, md5,
      rotate: 0, scale: 1, fixed: 0, likes: 0,
      isViolated: false, violationReason: null,
      isLikedByMe: false,
      createdAt,
      comments: []
    };
  },

  getAllPhotos: (currentUserUuid) => {
    const photos = db.prepare('SELECT * FROM photos ORDER BY created_at ASC').all();
    // 为每张照片获取评论和点赞状态
    return photos.map(photo => {
      let isLikedByMe = false;
      if (currentUserUuid) {
        const liked = db.prepare('SELECT 1 FROM photo_likes WHERE photo_id = ? AND user_uuid = ?').get(photo.id, currentUserUuid);
        isLikedByMe = !!liked;
      }

      return {
        id: photo.id,
        userId: photo.username,
        userUuid: photo.user_uuid,
        url: photo.url,
        time: photo.time,
        thoughts: photo.thoughts,
        x: photo.x,
        y: photo.y,
        rotate: photo.rotate,
        scale: photo.scale,
        fixed: photo.fixed === 1,
        likes: photo.likes,
        isViolated: photo.is_violated === 1,
        violationReason: photo.violation_reason,
        isLikedByMe,
        createdAt: photo.created_at,
        md5: photo.md5,
        comments: database.getPhotoComments(photo.id)
      };
    });
  },

  getPhotoByMd5: (md5) => {
    return db.prepare('SELECT * FROM photos WHERE md5 = ? LIMIT 1').get(md5);
  },

  getPhotoById: (id) => {
    return db.prepare('SELECT * FROM photos WHERE id = ?').get(id);
  },

  updatePhoto: (id, updates) => {
    const fields = [];
    const values = [];

    if (updates.x !== undefined) {
      fields.push('x = ?');
      values.push(updates.x);
    }
    if (updates.y !== undefined) {
      fields.push('y = ?');
      values.push(updates.y);
    }
    if (updates.rotate !== undefined) {
      fields.push('rotate = ?');
      values.push(updates.rotate);
    }
    if (updates.scale !== undefined) {
      fields.push('scale = ?');
      values.push(updates.scale);
    }
    if (updates.fixed !== undefined) {
      fields.push('fixed = ?');
      values.push(updates.fixed ? 1 : 0);
    }
    if (updates.is_violated !== undefined) {
      fields.push('is_violated = ?');
      values.push(updates.is_violated ? 1 : 0);
    }
    if (updates.violation_reason !== undefined) {
      fields.push('violation_reason = ?');
      values.push(updates.violation_reason);
    }

    if (fields.length > 0) {
      values.push(id);
      const stmt = db.prepare(`UPDATE photos SET ${fields.join(', ')} WHERE id = ?`);
      stmt.run(...values);
    }
  },

  deletePhoto: (id) => {
    // 先删除评论和点赞
    db.prepare('DELETE FROM photo_comments WHERE photo_id = ?').run(id);
    db.prepare('DELETE FROM photo_likes WHERE photo_id = ?').run(id);
    // 再删除照片
    db.prepare('DELETE FROM photos WHERE id = ?').run(id);
  },

  countPhotosByUrl: (url) => {
    const result = db.prepare('SELECT COUNT(*) as count FROM photos WHERE url = ?').get(url);
    return result ? result.count : 0;
  },

  togglePhotoLike: (photoId, userUuid) => {
    const existing = db.prepare('SELECT 1 FROM photo_likes WHERE photo_id = ? AND user_uuid = ?').get(photoId, userUuid);

    if (existing) {
      // 取消点赞
      db.prepare('DELETE FROM photo_likes WHERE photo_id = ? AND user_uuid = ?').run(photoId, userUuid);
      db.prepare('UPDATE photos SET likes = MAX(0, likes - 1) WHERE id = ?').run(photoId);
      return { liked: false };
    } else {
      // 添加点赞
      db.prepare('INSERT INTO photo_likes (photo_id, user_uuid) VALUES (?, ?)').run(photoId, userUuid);
      db.prepare('UPDATE photos SET likes = likes + 1 WHERE id = ?').run(photoId);
      return { liked: true };
    }
  },

  // Photo comment operations
  addPhotoComment: (photoId, userUuid, username, text) => {
    const id = uuidv4();
    const created_at = new Date().toISOString();
    const stmt = db.prepare('INSERT INTO photo_comments (id, photo_id, user_uuid, username, text) VALUES (?, ?, ?, ?, ?)');
    stmt.run(id, photoId, userUuid, username, text);
    return { id, photoId, userUuid, username, text, created_at };
  },

  getPhotoComments: (photoId) => {
    const stmt = db.prepare('SELECT id, user_uuid, username, text, created_at FROM photo_comments WHERE photo_id = ? ORDER BY created_at ASC');
    return stmt.all(photoId).map(c => ({
      id: c.id,
      userUuid: c.user_uuid,
      username: c.username,
      text: c.text,
      createdAt: c.created_at
    }));
  },

  deletePhotoComment: (id) => {
    db.prepare('DELETE FROM photo_comments WHERE id = ?').run(id);
  },

  getCommentById: (id) => {
    return db.prepare('SELECT * FROM photo_comments WHERE id = ?').get(id);
  }
};
