/**
 * 脏字过滤工具
 * 将敏感词替换为星号
 */

// 简单的脏字列表（示例）
const profanityWords = [
  '傻逼', '操', '妈的', '草', '靠', '艹', '日', '尼玛', '卧槽',
  'fuck', 'shit', 'damn', 'bitch', 'ass', 'dick'
];

/**
 * 过滤文本中的脏字
 * @param {string} text - 要过滤的文本
 * @returns {string} - 过滤后的文本
 */
export function filterProfanity(text) {
  if (!text) return text;

  let filteredText = text;

  // 遍历脏字列表，替换为星号
  profanityWords.forEach(word => {
    const regex = new RegExp(word, 'gi');
    filteredText = filteredText.replace(regex, '*'.repeat(word.length));
  });

  return filteredText;
}

/**
 * 检查文本是否包含脏字
 * @param {string} text - 要检查的文本
 * @returns {boolean} - 是否包含脏字
 */
export function containsProfanity(text) {
  if (!text) return false;

  return profanityWords.some(word => {
    const regex = new RegExp(word, 'i');
    return regex.test(text);
  });
}
