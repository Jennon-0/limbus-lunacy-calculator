
import {
  ENKEPHALIN_MODULES_PER_MIRROR_RUN,
  FREE_PASS_YELLOW_BOXES_PER_LEVEL,
  GACHA_POOLS,
  GACHA_RATE_EGO,
  GACHA_RATE_ONE_STAR,
  GACHA_RATE_THREE_STAR,
  GACHA_RATE_TWO_STAR,
  GACHA_RATE_TWO_STAR_TENTH_PULL,
  LUNACY_COST_STAMINA_PURCHASE_STEP,
  LUNACY_COST_TEN_PULL,
  NEW_TWO_STAR_MODES,
  PAID_PASS_YELLOW_BOXES_PER_LEVEL,
  PASS_EXP_PER_LEVEL,
  PASS_EXP_PER_MIRROR_RUN,
  SHARDS_PER_GOLD,
  SHARDS_PER_YELLOW_BOX,
  SHARD_YIELD_ONE_STAR,
  SHARD_YIELD_THREE_STAR,
  SHARD_YIELD_TWO_STAR,
  STAMINA_BASE,
  STAMINA_PER_ENKEPHALIN_MODULE,
  STAMINA_TIERS,
  TEN_PULL_SIZE,
} from './constants.js';
import { calculate } from './calculate/index.js';
import {
  calculateDirectedExchangeLunacyCost,
  calculateGachaLunacyCost,
  directedExchangesPerTenPull,
  duplicateShardsPerTenPull,
  expectedGoldPerTenPull,
  expectedNewTwoStarPerTenPull,
  newEgoGold,
  newThreeStarGold,
  newTwoStarShardsFor,
  oneStarGoldPerTenPull,
  oneStarShardsPerTenPull,
  pityGoldPerTenPull,
  threeStarDuplicateRate,
  threeStarDuplicateShardsPerPull,
  threeStarGoldPerPull,
  twoStarDuplicateRate,
  twoStarDuplicateShardsPerTenPull,
  twoStarGoldPerTenPull,
  twoStarPullsPerTenPull,
} from './calculate/gacha.js';
import {
  calculateMirrorLunacyCost,
  calculateMirrorMarginalCost,
  mirrorRunsPerDay,
  mirrorRunsPerGold,
  passLevelsPerMirrorRun,
  shardsPerMirrorRun,
  staminaCapByManagerLevel,
  totalLunacyCostForStamina,
} from './calculate/mirror.js';

// 参数：[说明占位, 取值(配置, 设置)]
const PARAMS = {
  level: ['经理等级', (c) => c.managerLevel],
  purchases: ['每日购买体力次数', (c) => c.dailyStaminaPurchaseLimit],
  ownedThree: ['已拥有三星人格数', (c) => c.ownedThreeStarCount],
  ownedTwo: ['已拥有二星人格数', (c) => c.ownedTwoStarCount],
  stepCost: ['购买体力的狂气步长', () => LUNACY_COST_STAMINA_PURCHASE_STEP],
  staminaBase: ['1 级体力上限', () => STAMINA_BASE],
  modulesPerRun: ['每次镜牢消耗的脑啡肽模块数', () => ENKEPHALIN_MODULES_PER_MIRROR_RUN],
  staminaPerModule: ['每个脑啡肽模块对应的体力', () => STAMINA_PER_ENKEPHALIN_MODULE],
  expPerRun: ['每次镜牢获得的通行证经验', () => PASS_EXP_PER_MIRROR_RUN],
  expPerLevel: ['通行证每级所需经验', () => PASS_EXP_PER_LEVEL],
  shardsPerBox: ['每个黄箱折算碎片数', () => SHARDS_PER_YELLOW_BOX],
  freeBoxes: ['免费轨每级黄箱数', () => FREE_PASS_YELLOW_BOXES_PER_LEVEL],
  paidBoxes: ['付费轨每级黄箱数', () => PAID_PASS_YELLOW_BOXES_PER_LEVEL],
  threeTotal: ['可抽取三星人格上限', (c, s) => s.threeStarMax],
  twoTotal: ['可抽取二星人格上限', (c, s) => s.twoStarMax],
  pityPulls: ['一井所需抽数', (c) => GACHA_POOLS[c.gachaPool].pityPulls],
  egoRate: ['EGO 出率', () => GACHA_RATE_EGO],
  threeRate: ['三星出率', () => GACHA_RATE_THREE_STAR],
  twoRate: ['二星出率', () => GACHA_RATE_TWO_STAR],
  twoTenthRate: ['第十抽二星出率', () => GACHA_RATE_TWO_STAR_TENTH_PULL],
  oneRate: ['一星出率', () => GACHA_RATE_ONE_STAR],
  shard3: ['三星人格转换碎片数', () => SHARD_YIELD_THREE_STAR],
  shard2: ['二星人格转换碎片数', () => SHARD_YIELD_TWO_STAR],
  shard1: ['一星人格转换碎片数', () => SHARD_YIELD_ONE_STAR],
  shardsPerGold: ['一金所需碎片数', () => SHARDS_PER_GOLD],
  newEgoShards: ['新 EGO 折算碎片数', (c, s) => s.newEgoShards],
  newThreeShards: ['新三星人格折算碎片数', (c, s) => s.newThreeStarShards],
  newTwoSetting: ['新二星人格折算碎片数', (c, s) => s.newTwoStarShards],
  shardRatio: ['抽卡收益折算倍率', (c, s) => s.gachaShardRatio],
  tenPull: ['十连抽数', () => TEN_PULL_SIZE],
  tenPullPrice: ['十连的狂气价格', () => LUNACY_COST_TEN_PULL],
};
// 中间结果：[名称, 取值(配置, 设置)]，取值直接调用计算代码
const RESULTS = {
  dailyLunacy: ['每日购买体力的狂气', (c) => totalLunacyCostForStamina(c.dailyStaminaPurchaseLimit)],
  staminaCap: ['体力上限', (c) => staminaCapByManagerLevel(c.managerLevel)],
  runsPerDay: ['每日镜牢次数', (c) => mirrorRunsPerDay(c.managerLevel, c.dailyStaminaPurchaseLimit)],
  levelsPerRun: ['每次镜牢通行证等级', () => passLevelsPerMirrorRun()],
  shardsPerRun: ['每次镜牢黄箱折算碎片', (c) => shardsPerMirrorRun(c.paidPass)],
  runsPerGold: ['每金所需镜牢次数', (c) => mirrorRunsPerGold(c.paidPass)],
  mirrorCost: ['刷牢平均成本', (c) => calculateMirrorLunacyCost(c)],
  mirrorMarginal: ['刷牢边际成本', (c) => calculateMirrorMarginalCost(c)],
  threeDup: ['三星重复率', (c, s) => threeStarDuplicateRate(c.ownedThreeStarCount, s)],
  newThreeGold: ['新三星人格金数', (c, s) => newThreeStarGold(s)],
  threeGold: [
    '三星每抽期望金数',
    (c, s) =>
      threeStarGoldPerPull(
        GACHA_POOLS[c.gachaPool],
        threeStarDuplicateRate(c.ownedThreeStarCount, s),
        newThreeStarGold(s)
      ),
  ],
  twoDup: ['二星重复率', (c, s) => twoStarDuplicateRate(c.ownedTwoStarCount, s)],
  twoPulls: ['十连二星期望数', () => twoStarPullsPerTenPull()],
  newTwoShards: ['新二星折算碎片', (c, s) => newTwoStarShardsFor(c.newTwoStarMode, s)],
  twoGold: ['二星期望金数', (c, s) => twoStarGoldPerTenPull(c.ownedTwoStarCount, c.newTwoStarMode, s)],
  oneGold: ['一星期望金数', () => oneStarGoldPerTenPull()],
  pityGold: ['井折算金数', (c) => pityGoldPerTenPull(GACHA_POOLS[c.gachaPool], c.reachPity)],
  newEgoGold: ['新 EGO 金数', (c, s) => newEgoGold(s)],
  tenGold: ['十连期望金数', (c, s) => expectedGoldPerTenPull(c, s)],
  gachaCost: ['抽卡成本', (c, s) => calculateGachaLunacyCost(c, s)],
  threeDupShards: [
    '三星每抽重复碎片',
    (c, s) =>
      threeStarDuplicateShardsPerPull(
        GACHA_POOLS[c.gachaPool],
        threeStarDuplicateRate(c.ownedThreeStarCount, s)
      ),
  ],
  twoDupShards: ['二星重复碎片', (c, s) => twoStarDuplicateShardsPerTenPull(c.ownedTwoStarCount, s)],
  oneShards: ['一星碎片', () => oneStarShardsPerTenPull()],
  dupShards: ['十连重复碎片', (c, s) => duplicateShardsPerTenPull(c, s)],
  exchanges: ['每十连期望定向兑换次数', (c, s) => directedExchangesPerTenPull(c, s)],
  exchangeCost: ['抽卡期望定向兑换成本', (c, s) => calculateDirectedExchangeLunacyCost(c, s)],
  ratio: ['成本比值', (c, s) => calculate(c, s).ratio],
  newTwoStars: ['获得新二星人格数', (c, s) => expectedNewTwoStarPerTenPull(c.ownedTwoStarCount, s)],
};

const fmt = (value) => String(Number(value.toPrecision(6)));

const logicRenderer = {
  isLogic: true,
  param: (key) => `【${PARAMS[key][0]}】`,
  ref: (key) => RESULTS[key][0],
};

const actualRenderer = (c, s) => ({
  isLogic: false,
  param: (key) => fmt(PARAMS[key][1](c, s)),
  ref: (key) => fmt(RESULTS[key][1](c, s)),
});

function buildSections(r, c, s) {
  const { param: p, ref: f } = r;
  const step = (key, expression, label = RESULTS[key][0]) => {
    if (r.isLogic) return { text: `${label} = ${expression}` };
    const value = RESULTS[key][1](c, s);
    return { text: `${label} = ${expression} = ${fmt(value)}`, expression, value };
  };

  let start = 1;
  const staminaExpression = r.isLogic
    ? `${p('staminaBase')} + Σ 各档 [ 【该档每步体力】 × 向上取整(max(0, min(${p('level')}, 【该档终点等级】) − 【该档起点等级】) ÷ 【该档每步级数】) ]（第 1 档起点为 1 级，之后每档起点为上一档终点）`
    : [
        p('staminaBase'),
        ...STAMINA_TIERS.map(({ endLevel, staminaPerStep, levelsPerStep }) => {
          const term = `${staminaPerStep} × 向上取整(max(0, min(${p('level')}, ${endLevel}) − ${start}) ÷ ${levelsPerStep})`;
          start = endLevel;
          return term;
        }),
      ].join(' + ');

  const freeShards = `${f('levelsPerRun')} × ${p('freeBoxes')} × ${p('shardsPerBox')}`;
  const paidShards = `${f('levelsPerRun')} × (${p('freeBoxes')} + ${p('paidBoxes')}) × ${p('shardsPerBox')}`;
  const shardsPerRunSteps = r.isLogic
    ? [
        step('shardsPerRun', freeShards, '每次镜牢黄箱折算碎片（无付费通行证）'),
        step('shardsPerRun', paidShards, '每次镜牢黄箱折算碎片（有付费通行证）'),
      ]
    : [step('shardsPerRun', c.paidPass ? paidShards : freeShards)];

  const mirror = [
    step('dailyLunacy', `${p('stepCost')} × ${p('purchases')} × (${p('purchases')} + 1) ÷ 2`),
    step('staminaCap', staminaExpression),
    step('runsPerDay', `${f('staminaCap')} × ${p('purchases')} ÷ ${p('modulesPerRun')} ÷ ${p('staminaPerModule')}`),
    step('levelsPerRun', `${p('expPerRun')} ÷ ${p('expPerLevel')}`),
    ...shardsPerRunSteps,
    step('runsPerGold', `${p('shardsPerGold')} ÷ ${f('shardsPerRun')}`),
    step('mirrorCost', `${f('dailyLunacy')} ÷ ${f('runsPerDay')} × ${f('runsPerGold')}`),
    step('mirrorMarginal', `${p('stepCost')} × ${p('purchases')} ÷ (${f('staminaCap')} ÷ ${p('modulesPerRun')} ÷ ${p('staminaPerModule')}) × ${f('runsPerGold')}`),
  ];

  const sliceTerm = (share, duplicable) => {
    const rate = `(${p('threeRate')} × ${share})`;
    return duplicable
      ? `${rate} × (1 − ${f('threeDup')}) × ${f('newThreeGold')} + (${rate} × ${f('threeDup')} × ${p('shard3')}) ÷ ${p('shardsPerGold')}`
      : `${rate} × ${f('newThreeGold')}`;
  };
  const threeGoldLines = r.isLogic
    ? [
        { text: `三星段出率 = ${p('threeRate')} × 【该段份额】` },
        step(
          'threeGold',
          `各段之和。可能重复的段：三星段出率 × (1 − ${f('threeDup')}) × ${f('newThreeGold')} + (三星段出率 × ${f('threeDup')} × ${p('shard3')}) ÷ ${p('shardsPerGold')}；不会重复的段：三星段出率 × ${f('newThreeGold')}`
        ),
      ]
    : [
        { text: `当前卡池：${GACHA_POOLS[c.gachaPool].label}` },
        step(
          'threeGold',
          GACHA_POOLS[c.gachaPool].threeStarSlices
            .map(({ share, duplicable }) => sliceTerm(fmt(share), duplicable))
            .join(' + ')
        ),
      ];

  const newTwoShardsLine = r.isLogic
    ? step(
        'newTwoShards',
        Object.values(NEW_TWO_STAR_MODES)
          .map(({ label, convertToShards }) => `选「${label}」时取 ${convertToShards ? p('newTwoSetting') : '0'}`)
          .join('；')
      )
    : {
        text: `新二星折算碎片 = ${fmt(RESULTS.newTwoShards[1](c, s))}（当前方式：${NEW_TWO_STAR_MODES[c.newTwoStarMode].label}）`,
        expression: fmt(RESULTS.newTwoShards[1](c, s)),
        value: RESULTS.newTwoShards[1](c, s),
      };

  const noPity = (reason) => ({ text: `井折算金数 = 0（${reason}）`, expression: '0', value: 0 });
  const pityExpression = () => `${p('tenPull')} ÷ ${p('pityPulls')}`; // 没有井的卡池不能取参数
  let pityLine;
  if (r.isLogic) pityLine = step('pityGold', `${pityExpression()}（卡池没有井或没有抽满一井时为 0）`);
  else if (!GACHA_POOLS[c.gachaPool].pityPulls) pityLine = noPity('当前卡池没有井');
  else if (c.reachPity === false) pityLine = noPity('没有抽满一井');
  else pityLine = step('pityGold', pityExpression());

  const gacha = [
    step('threeDup', `${p('ownedThree')} ÷ ${p('threeTotal')}`),
    step('newThreeGold', `${p('newThreeShards')} ÷ ${p('shardsPerGold')}`),
    ...threeGoldLines,
    step('twoDup', `${p('ownedTwo')} ÷ ${p('twoTotal')}`),
    step('twoPulls', `${p('twoRate')} × (${p('tenPull')} − 1) + ${p('twoTenthRate')}`),
    step('newTwoStars', `${f('twoPulls')} × (1 − ${f('twoDup')})`),
    newTwoShardsLine,
    step(
      'twoGold',
      `(${f('twoPulls')} × ${f('twoDup')} × ${p('shard2')} + ${f('newTwoStars')} × ${f('newTwoShards')}) ÷ ${p('shardsPerGold')}`
    ),
    step('oneGold', `${p('oneRate')} × (${p('tenPull')} − 1) × ${p('shard1')} ÷ ${p('shardsPerGold')}`),
    step('newEgoGold', `${p('newEgoShards')} ÷ ${p('shardsPerGold')}`),
    pityLine,
    step('tenGold', `(${p('egoRate')} × ${f('newEgoGold')} + ${f('threeGold')}) × ${p('tenPull')} + ${f('twoGold')} + ${f('oneGold')} + ${f('pityGold')}`),
    step('gachaCost', `${p('tenPullPrice')} ÷ (${f('tenGold')} × ${p('shardRatio')})`),
  ];

  const threeDupShardsLine = r.isLogic
    ? step(
        'threeDupShards',
        `各段之和。可能重复的段：三星段出率 × ${f('threeDup')} × ${p('shard3')}；不会重复的段不产生重复碎片`
      )
    : step(
        'threeDupShards',
        GACHA_POOLS[c.gachaPool].threeStarSlices
          .filter(({ duplicable }) => duplicable)
          .map(({ share }) => `(${p('threeRate')} × ${fmt(share)}) × ${f('threeDup')} × ${p('shard3')}`)
          .join(' + ') || '0'
      );

  const shards = [
    threeDupShardsLine,
    step('twoDupShards', `${f('twoPulls')} × ${f('twoDup')} × ${p('shard2')}`),
    step('oneShards', `${p('oneRate')} × (${p('tenPull')} − 1) × ${p('shard1')}`),
    step('dupShards', `${f('threeDupShards')} × ${p('tenPull')} + ${f('twoDupShards')} + ${f('oneShards')}`),
    step('exchanges', `(${f('dupShards')} ÷ ${p('shardsPerGold')} + ${f('pityGold')}) × ${p('shardRatio')}`),
    step('exchangeCost', `${p('tenPullPrice')} ÷ ${f('exchanges')}`),
  ];

  const compare = [step('ratio', `${f('mirrorCost')} ÷ ${f('gachaCost')}`)];

  return [
    { title: '刷牢兑换一金的狂气成本', lines: mirror },
    { title: '抽卡获得一泛金的狂气成本', lines: gacha },
    { title: '抽卡重复碎片与定向兑换', lines: shards },
    { title: '成本比值', lines: compare },
  ];
}

export function buildLogicFormulas() {
  const note = {
    text: '【】内是参数的说明占位（来自常量、修改页中的设置或你的输入）；没有【】的名称是前面某一步的结果。',
  };
  const sections = buildSections(logicRenderer);
  sections[0].lines.unshift(note);
  return sections;
}

export function buildActualFormulas(configuration, settings) {
  return buildSections(actualRenderer(configuration, settings), configuration, settings);
}
