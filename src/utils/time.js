export const getSkyGradient = (localTime) => {
  const hour = localTime.getHours();
  const minute = localTime.getMinutes();
  const timeInMinutes = hour * 60 + minute;

  // 凌晨 (0:00 - 5:29) - 深色星空
  if (timeInMinutes < 330) {
    return 'linear-gradient(to bottom, #0a0e27, #1a1438)';
  }
  // 日出前 (5:30 - 6:29) - 渐亮的深蓝
  else if (timeInMinutes < 390) {
    return 'linear-gradient(to bottom, #1a1438, #2d1b4e, #1e3a5f)';
  }
  // 日出 (6:30 - 7:29) - 橙红渐变
  else if (timeInMinutes < 450) {
    return 'linear-gradient(to bottom, #1e3a5f, #ff6b6b, #feca57)';
  }
  // 白天上午 (7:30 - 11:59) - 明亮蓝天
  else if (timeInMinutes < 720) {
    return 'linear-gradient(to bottom, #4facfe, #00f2fe)';
  }
  // 白天下午 (12:00 - 15:59) - 天蓝色
  else if (timeInMinutes < 960) {
    return 'linear-gradient(to bottom, #56ccf2, #2f80ed)';
  }
  // 黄昏 (16:00 - 16:59) - 橙紫渐变（冬季提前1小时）
  else if (timeInMinutes < 1020) {
    return 'linear-gradient(to bottom, #ff6b6b, #ff8e53, #9b59b6)';
  }
  // 傍晚 (17:00 - 17:59) - 深蓝紫（冬季提前）
  else if (timeInMinutes < 1080) {
    return 'linear-gradient(to bottom, #2c3e50, #3d3d66, #1a1438)';
  }
  // 晚上 (18:00 - 23:59) - 深色夜空（冬季提前开始）
  else {
    return 'linear-gradient(to bottom, #0a0e27, #1a1438)';
  }
};

// 判断是否是夜晚（需要显示星星）
export const isNightTime = (localTime) => {
  const hour = localTime.getHours();
  const timeInMinutes = hour * 60 + localTime.getMinutes();

  // 冬季：晚上 18:00 到早上 5:29 显示星星
  return timeInMinutes >= 1080 || timeInMinutes < 330;
};

// 获取季节信息（可选，用于更精确的控制）
export const getSeason = (date) => {
  const month = date.getMonth() + 1; // 0-11 转换为 1-12

  // 北半球季节划分
  if (month >= 3 && month <= 5) {
    return 'spring'; // 春季
  } else if (month >= 6 && month <= 8) {
    return 'summer'; // 夏季
  } else if (month >= 9 && month <= 11) {
    return 'autumn'; // 秋季
  } else {
    return 'winter'; // 冬季
  }
};

// 根据季节获取天空渐变（更精确的版本）
export const getSeasonalSkyGradient = (localTime) => {
  const hour = localTime.getHours();
  const minute = localTime.getMinutes();
  const timeInMinutes = hour * 60 + minute;
  const season = getSeason(localTime);

  // 根据季节调整时间段
  const isDarkEarly = season === 'winter' || season === 'autumn'; // 秋冬天黑早
  const isLightEarly = season === 'spring' || season === 'summer'; // 春夏天亮早

  // 凌晨
  if (timeInMinutes < (isLightEarly ? 300 : 330)) {
    return 'linear-gradient(to bottom, #0a0e27, #1a1438)';
  }
  // 日出前
  else if (timeInMinutes < (isLightEarly ? 360 : 390)) {
    return 'linear-gradient(to bottom, #1a1438, #2d1b4e, #1e3a5f)';
  }
  // 日出
  else if (timeInMinutes < (isLightEarly ? 420 : 450)) {
    return 'linear-gradient(to bottom, #1e3a5f, #ff6b6b, #feca57)';
  }
  // 白天上午
  else if (timeInMinutes < 720) {
    return 'linear-gradient(to bottom, #4facfe, #00f2fe)';
  }
  // 白天下午
  else if (timeInMinutes < (isDarkEarly ? 960 : 1020)) {
    return 'linear-gradient(to bottom, #56ccf2, #2f80ed)';
  }
  // 黄昏（冬季提前1-2小时）
  else if (timeInMinutes < (isDarkEarly ? 1020 : 1080)) {
    return 'linear-gradient(to bottom, #ff6b6b, #ff8e53, #9b59b6)';
  }
  // 傍晚（冬季提前）
  else if (timeInMinutes < (isDarkEarly ? 1080 : 1140)) {
    return 'linear-gradient(to bottom, #2c3e50, #3d3d66, #1a1438)';
  }
  // 晚上（冬季18:00开始，夏季19:00开始）
  else {
    return 'linear-gradient(to bottom, #0a0e27, #1a1438)';
  }
};

// 根据季节判断是否是夜晚
export const isSeasonalNightTime = (localTime) => {
  const hour = localTime.getHours();
  const timeInMinutes = hour * 60 + localTime.getMinutes();
  const season = getSeason(localTime);

  const isDarkEarly = season === 'winter' || season === 'autumn';
  // const isLightEarly = season === 'spring' || season === 'summer';

  // 冬秋：18:00-5:30 显示星星
  // 春夏：19:00-5:00 显示星星
  if (isDarkEarly) {
    return timeInMinutes >= 1080 || timeInMinutes < 330;
  } else {
    return timeInMinutes >= 1140 || timeInMinutes < 300;
  }
};

export const formatDateTime = (timestamp, timeZone) => {
  const date = new Date(timestamp);
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  };

  // 如果指定了特定时区且不是 'local'，则使用该时区进行转换
  if (timeZone && timeZone !== 'local') {
    // 处理特殊值 'beijing'
    if (timeZone === 'beijing') {
        options.timeZone = 'Asia/Shanghai';
    } else {
        options.timeZone = timeZone;
    }
  }

  return date.toLocaleString('zh-CN', options);
};

export const getBeijingTime = (now) => {
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const beijingOffset = 8 * 60 * 60000;
  return new Date(utc + beijingOffset);
};

// 获取距离下一个1月1日的天数
export const getDaysToNewYear = (date) => {
  const currentYear = date.getFullYear();
  const nextNewYear = new Date(currentYear + 1, 0, 1);
  const diffTime = nextNewYear - date;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// 农历新年日期列表 (2025-2030)
const LUNAR_NEW_YEAR_DATES = [
  '2025-01-29',
  '2026-02-17',
  '2027-02-06',
  '2028-01-26',
  '2029-02-13',
  '2030-02-03'
];

// 获取距离下一个农历新年的信息
export const getDaysToLunarNewYear = (date) => {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  for (const dateStr of LUNAR_NEW_YEAR_DATES) {
    const lnyDate = new Date(dateStr);
    if (lnyDate > today) {
      const diffTime = lnyDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return {
        days: diffDays,
        date: lnyDate,
        year: lnyDate.getFullYear()
      };
    }
  }
  return null;
};
