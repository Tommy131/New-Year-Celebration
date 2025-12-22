const badWords = [
  // 中文拼音缩写
  "tmd", "tmD", "TMD",
  "nnd", "NND",
  "cnm", "CNM",
  "nmsl", "NMSL",
  "woc", "WOC",
  "sb", "SB",
  "shabi", "傻逼", "沙比",
  "cao", "CAO",
  "md", "MD",
  "mlgb", "MLGB",
  "wtf", "WTF",
  "rnm", "RNM",
  "mmp", "MMP",
  "gcd", "GCD",
  "nc", "NC",
  "zz", "ZZ",

  // 中文常见脏话
  "妈的", "你妈", "草泥马",
  "傻X", "傻x", "煞笔",
  "脑残", "智障",
  "贱人", "婊子",
  "混蛋", "王八蛋",
  "狗东西", "畜生",
  "滚蛋", "去死",

  // 英文脏话
  "fuck", "fucking", "fucker", "fuk", "fck",
  "shit", "shitty", "bullshit",
  "bitch", "bitches", "biatch",
  "asshole", "ass", "arse",
  "crap", "crappy",
  "damn", "dammit",
  "bastard",
  "dick", "cock",
  "pussy", "cunt",
  "whore", "slut",
  "piss", "pissed",
  "hell",
  "douche", "douchebag",
  "jackass",
  "motherfucker",
  "retard", "retarded",
];

export class ProfanityFilter {
  constructor() {
    this.words = new Set(badWords.map(w => w.toLowerCase()));

    // 变体映射（处理数字字母替换）
    this.variants = {
      '0': 'o',
      '1': 'i',
      '3': 'e',
      '4': 'a',
      '5': 's',
      '7': 't',
      '8': 'b',
      '@': 'a',
      '$': 's',
      '!': 'i',
    };
  }

  // 标准化文本（处理变体）
  normalizeText(text) {
    let normalized = text.toLowerCase();
    for (const [variant, original] of Object.entries(this.variants)) {
      normalized = normalized.replace(new RegExp(variant, 'g'), original);
    }
    // 移除空格、点、横线等分隔符
    normalized = normalized.replace(/[\s\.\-_]/g, '');
    return normalized;
  }

  containsProfanity(text) {
    if (!text) return false;

    const lowerText = text.toLowerCase();
    const normalizedText = this.normalizeText(text);

    for (const word of this.words) {
      // 直接匹配
      if (lowerText.includes(word)) {
        return true;
      }
      // 标准化后匹配
      if (normalizedText.includes(word)) {
        return true;
      }
    }
    return false;
  }

  filter(text, replacement = '*') {
    if (!text) return text;
    let filteredText = text;

    // 第一遍：直接替换
    for (const word of this.words) {
      const regex = new RegExp(word, 'gi');
      filteredText = filteredText.replace(regex, replacement.repeat(word.length));
    }

    // 第二遍：处理变体（如 f@ck, sh!t 等）
    const words = text.split(/\s+/);
    const filteredWords = words.map(word => {
      const normalized = this.normalizeText(word);
      for (const badWord of this.words) {
        if (normalized.includes(badWord)) {
          return replacement.repeat(word.length);
        }
      }
      return word;
    });

    return filteredWords.join(' ');
  }

  // 高级过滤：返回详细信息
  filterWithDetails(text) {
    const found = [];
    const lowerText = text.toLowerCase();

    for (const word of this.words) {
      if (lowerText.includes(word)) {
        const regex = new RegExp(word, 'gi');
        const matches = [...text.matchAll(regex)];
        matches.forEach(match => {
          found.push({
            word: match[0],
            position: match.index,
            length: word.length
          });
        });
      }
    }

    return {
      hasProfanity: found.length > 0,
      matches: found,
      filtered: this.filter(text),
      original: text
    };
  }

  addWord(word) {
    this.words.add(word.toLowerCase());
  }

  addWords(words) {
    words.forEach(word => this.addWord(word));
  }

  removeWord(word) {
    this.words.delete(word.toLowerCase());
  }

  // 获取所有脏话列表
  getWords() {
    return Array.from(this.words);
  }

  // 清空所有脏话
  clear() {
    this.words.clear();
  }

  // 严格模式：检查整个单词而不是子串
  containsProfanityStrict(text) {
    if (!text) return false;

    const words = text.toLowerCase().split(/\b/);

    for (const word of words) {
      if (this.words.has(word)) {
        return true;
      }
    }
    return false;
  }
}

export const profanityFilter = new ProfanityFilter();

// 使用示例
/*
console.log(profanityFilter.containsProfanity("你个sb")); // true
console.log(profanityFilter.filter("fuck this shit")); // **** this ****
console.log(profanityFilter.filter("f@ck")); // ****
console.log(profanityFilter.filterWithDetails("What the fuck"));

// 添加自定义词汇
profanityFilter.addWord("custom_bad_word");
profanityFilter.addWords(["word1", "word2"]);
*/
