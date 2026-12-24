import { calculate } from './calculate/index.js';
import { mirrorCostTable } from './calculate/mirror.js';
import { validateConfiguration } from './configuration.js';
import {
  GACHA_POOLS,
  GACHA_RATE_EGO,
  GACHA_RATE_ONE_STAR,
  GACHA_RATE_THREE_STAR,
  GACHA_RATE_TWO_STAR,
  GACHA_RATE_TWO_STAR_TENTH_PULL,
} from './constants.js';
import { buildActualFormulas, buildLogicFormulas } from './formulas.js';
import { getDefaultSettings, validateSettings } from './settings.js';
import { TEST_CASES } from './testCases.js';

const TOLERANCE = 1e-9;

const OUTPUT_LABELS = {
  mirror: '刷牢平均成本',
  mirrorMarginal: '刷牢边际成本',
  gacha: '抽卡成本',
  ratio: '成本比值',
  newTwoStars: '新二星数',
  duplicateShards: '十连重复碎片',
  exchanges: '十连定向兑换次数',
  exchangeCost: '定向兑换成本',
};

export function isClose(expected, actual) {
  if (Object.is(expected, actual)) return true;
  if (!Number.isFinite(expected) || !Number.isFinite(actual)) return false;
  const scale = expected === 0 ? 1e-3 : Math.abs(expected);
  return Math.abs(actual - expected) <= TOLERANCE * scale;
}

const numberCheck = (name, expected, actual) => ({ name, expected, actual, pass: isClose(expected, actual) });
const flagCheck = (name, pass, problem = '') => ({
  name,
  expected: '通过',
  actual: pass ? '通过' : problem,
  pass,
});

const allLines = (sections) => sections.flatMap(({ lines }) => lines);
const hasBadText = ({ text }) => /NaN|undefined|Infinity/.test(text);

// 每个检查接收 { configuration, settings, expected }，返回若干检查项；新增检查只需加到这里
const CASE_CHECKS = [
  ({ configuration, settings, expected }) => {
    const result = calculate(configuration, settings);
    return Object.entries(OUTPUT_LABELS).map(([key, label]) => numberCheck(label, expected[key], result[key]));
  },
  ({ configuration, expected }) => {
    const row = mirrorCostTable(configuration)[configuration.dailyStaminaPurchaseLimit - 1];
    return [
      numberCheck('成本表中的平均成本', expected.mirror, row?.average),
      numberCheck('成本表中的边际成本', expected.mirrorMarginal, row?.marginal),
    ];
  },
  ({ configuration, settings }) => {
    const errors = [...validateSettings(settings), ...validateConfiguration(configuration, settings)];
    return [flagCheck('输入与设置通过校验', errors.length === 0, errors.map(({ message }) => message).join('；'))];
  },
  ({ configuration, settings, expected }) => {
    const lines = allLines(buildActualFormulas(configuration, settings));
    const badCount = lines.filter(hasBadText).length;
    const ratioLine = lines.find(({ text }) => text.startsWith('成本比值 ='));
    return [
      flagCheck('算式文本无 NaN / undefined', badCount === 0, `${badCount} 行含异常值`),
      numberCheck('算式中的成本比值', expected.ratio, ratioLine?.value),
    ];
  },
];

// 与具体例子无关的数据与设置检查
const GLOBAL_CHECKS = [
  () => [
    numberCheck(
      '前 9 抽各星级出率之和',
      1,
      GACHA_RATE_EGO + GACHA_RATE_THREE_STAR + GACHA_RATE_TWO_STAR + GACHA_RATE_ONE_STAR
    ),
    numberCheck(
      '第 10 抽各星级出率之和',
      1,
      GACHA_RATE_EGO + GACHA_RATE_THREE_STAR + GACHA_RATE_TWO_STAR_TENTH_PULL
    ),
  ],
  () =>
    Object.values(GACHA_POOLS).map(({ label, threeStarSlices }) =>
      numberCheck(`${label}三星份额之和`, 1, threeStarSlices.reduce((sum, { share }) => sum + share, 0))
    ),
  () =>
    Object.values(GACHA_POOLS).map(({ label, pityPulls }) =>
      flagCheck(
        `${label}的井抽数合法`,
        pityPulls === undefined || (Number.isInteger(pityPulls) && pityPulls > 0),
        `当前为 ${pityPulls}`
      )
    ),
  () => {
    const errors = validateSettings(getDefaultSettings());
    return [flagCheck('默认设置通过设置校验', errors.length === 0, errors.map(({ message }) => message).join('；'))];
  },
  () => [flagCheck('算式逻辑可生成且无 undefined', !allLines(buildLogicFormulas()).some(hasBadText), '含异常文本')],
];

const makeSection = (title, note, checks) => ({
  title,
  note,
  checks,
  pass: checks.every(({ pass }) => pass),
});

function runChecks(checks, context) {
  return checks.flatMap((check) => {
    try {
      return check(context);
    } catch (error) {
      return [{ name: '运行出错', expected: '无异常', actual: error.message, pass: false }];
    }
  });
}

export function runCase({ id, name, note, configuration, settings: overrides = {}, expected }) {
  const settings = { ...getDefaultSettings(), ...overrides };
  return makeSection(`${id} ${name}`, note, runChecks(CASE_CHECKS, { configuration, settings, expected }));
}

export const runAll = (cases = TEST_CASES) => [
  ...cases.map(runCase),
  makeSection('全局检查', '', runChecks(GLOBAL_CHECKS, {})),
];

export function summarize(sections) {
  const checks = sections.flatMap((section) => section.checks);
  return {
    sectionTotal: sections.length,
    sectionFailed: sections.filter(({ pass }) => !pass).length,
    checkTotal: checks.length,
    checkFailed: checks.filter(({ pass }) => !pass).length,
  };
}

