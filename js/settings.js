const STORAGE_KEY = 'limbusCalculator.settings';

// 新增设置只需在此加一项：修改页会自动生成输入框，读取、保存、校验也自动覆盖
export const SETTINGS_SCHEMA = [
  { key: 'newEgoShards', label: '新 EGO 折算碎片数', defaultValue: 400, integer: true, min: 0, note: '400 碎片 = 一金（200 黄箱）' },
  { key: 'newThreeStarShards', label: '新三星人格折算碎片数', defaultValue: 400, integer: true, min: 0 },
  { key: 'newTwoStarShards', label: '新二星人格折算碎片数', defaultValue: 150, integer: true, min: 0, note: '新二星处理方式选“折算为碎片”时使用' },
  { key: 'newAnnouncerShards', label: '新播报员折算碎片数', defaultValue: 400, integer: true, min: 0, note: '暂未参与计算' },
  { key: 'spindleShards', label: '纺锤折算碎片数', defaultValue: 1, integer: false, min: 0, note: '有付费通行证时，实际计算使用填写数据的三倍；暂未参与计算' },
  { key: 'gachaShardRatio', label: '抽卡侧碎片计算比例', defaultValue: 1, integer: false, min: 0, minExclusive: true, note: '只影响结果：抽卡成本 ÷ 该比例，越小抽卡成本越高' },
  { key: 'twoStarMax', label: '可抽取二星人格上限', defaultValue: 40, integer: true, min: 1 },
  { key: 'threeStarMax', label: '可抽取三星人格上限', defaultValue: 90, integer: true, min: 1 },
  { key: 'walpurgisCount', label: '瓦夜人格数', defaultValue: 15, integer: true, min: 0, note: '暂未参与计算' },
];

export function getDefaultSettings() {
  return Object.fromEntries(SETTINGS_SCHEMA.map(({ key, defaultValue }) => [key, defaultValue]));
}

// 含瓦夜的三星人格总数（暂未使用）
export const totalThreeStarCount = (settings) => settings.threeStarMax + settings.walpurgisCount;

function fieldError({ label, integer, min, minExclusive }, value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return `${label}需为数字`;
  if (integer && !Number.isInteger(value)) return `${label}需为整数`;
  if (minExclusive ? value <= min : value < min) {
    return `${label}需${minExclusive ? '大于' : '不小于'} ${min}`;
  }
  return null;
}

// 返回 [{ key, message }]，空数组表示通过
export function validateSettings(values) {
  return SETTINGS_SCHEMA.flatMap((field) => {
    const message = fieldError(field, values[field.key]);
    return message ? [{ key: field.key, message }] : [];
  });
}

// 读取失败或数据无效时，对应项使用默认值
export function loadSettings() {
  const settings = getDefaultSettings();
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    for (const field of SETTINGS_SCHEMA) {
      if (!Object.hasOwn(stored, field.key)) continue;
      const message = fieldError(field, stored[field.key]);
      if (message) console.warn(`已保存的设置无效，使用默认值：${message}`);
      else settings[field.key] = stored[field.key];
    }
  } catch (error) {
    console.warn('读取设置失败，使用默认值：', error);
  }
  return settings;
}

// 只保存与默认值不同的项，以后默认值调整时，未改过的项会跟着更新
export function saveSettings(settings) {
  const defaults = getDefaultSettings();
  const changed = Object.fromEntries(
    SETTINGS_SCHEMA.filter(({ key }) => settings[key] !== defaults[key]).map(({ key }) => [key, settings[key]])
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(changed));
}
