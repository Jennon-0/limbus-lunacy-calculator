import {
  DAILY_STAMINA_PURCHASE_MAX,
  DAILY_STAMINA_PURCHASE_MIN,
  DEFAULT_GACHA_POOL,
  DEFAULT_NEW_TWO_STAR_MODE,
  DEFAULT_REACH_PITY,
  GACHA_POOLS,
  MANAGER_LEVEL_MAX,
  NEW_TWO_STAR_MODES,
} from './constants.js';

const toOptions = (items) =>
  Object.entries(items).map(([value, { label }]) => ({ value, label }));

// key 与 index.html 中控件的 name 对应；默认值与原 C++ 一致
const INPUT_FIELDS = [
  { key: 'managerLevel', label: '经理等级', type: 'number', defaultValue: 1, min: 1, max: MANAGER_LEVEL_MAX },
  { key: 'paidPass', label: '付费通行证', type: 'checkbox', defaultValue: false },
  { key: 'dailyStaminaPurchaseLimit', label: '每日购买体力次数', type: 'number', defaultValue: 1, min: DAILY_STAMINA_PURCHASE_MIN, max: DAILY_STAMINA_PURCHASE_MAX },
  { key: 'ownedThreeStarCount', label: '已拥有可抽取三星人格数', type: 'number', defaultValue: 0, min: 0, max: (settings) => settings.threeStarMax },
  {
    key: 'gachaPool',
    label: '抽卡卡池',
    type: 'select',
    defaultValue: DEFAULT_GACHA_POOL,
    options: toOptions(GACHA_POOLS),
  },
  { key: 'reachPity', label: '本池抽满一井', type: 'checkbox', defaultValue: DEFAULT_REACH_PITY },
  { key: 'ownedTwoStarCount', label: '已拥有可抽取二星人格数', type: 'number', defaultValue: 0, min: 0, max: (settings) => settings.twoStarMax },
  {
    key: 'newTwoStarMode',
    label: '新二星处理方式',
    type: 'select',
    defaultValue: DEFAULT_NEW_TWO_STAR_MODE,
    options: toOptions(NEW_TWO_STAR_MODES),
  },
];

// max 可以是数字，也可以是依据设置计算的函数
const maxOf = (field, settings) =>
  typeof field.max === 'function' ? field.max(settings) : field.max;

function getControl(form, key) {
  const control = form.elements[key];
  if (!control) throw new Error(`表单中找不到名为 ${key} 的控件`);
  return control;
}

// 返回 [{ key, message }]，空数组表示通过（空输入为 NaN，同样会被拦下）
export function validateConfiguration(configuration, settings) {
  const errors = [];
  for (const field of INPUT_FIELDS) {
    const { key, label, type, min, options } = field;
    const max = maxOf(field, settings);
    const value = configuration[key];
    if (type === 'select') {
      if (!options.some((option) => option.value === value)) {
        errors.push({ key, message: `${label}无效` });
      }
      continue;
    }
    if (type !== 'number') continue;
    if (!Number.isInteger(value) || value < min || value > max) {
      errors.push({ key, message: `${label}需为 ${min}–${max} 的整数` });
    }
  }
  return errors;
}

// 同时设置 default*，type="reset" 才会恢复默认值而不是清空
export function applyFormConfiguration(form, settings) {
  for (const field of INPUT_FIELDS) {
    const { key, type, defaultValue, min, options } = field;
    const input = getControl(form, key);
    if (type === 'checkbox') {
      input.defaultChecked = defaultValue;
      input.checked = defaultValue;
      continue;
    }
    if (type === 'select') {
      input.replaceChildren(
        ...options.map(({ value, label }) => {
          const isDefault = value === defaultValue;
          return new Option(label, value, isDefault, isDefault);
        })
      );
      continue;
    }
    input.required = true;
    input.min = min;
    input.max = maxOf(field, settings);
    input.inputMode = 'numeric';
    input.defaultValue = String(defaultValue);
    input.value = String(defaultValue);
  }
}

export function readConfiguration(form) {
  const configuration = {};
  for (const { key, type } of INPUT_FIELDS) {
    const input = getControl(form, key);
    if (type === 'checkbox') configuration[key] = input.checked;
    else if (type === 'select') configuration[key] = input.value;
    else configuration[key] = input.valueAsNumber;
  }
  return configuration;
}
