import {
  DEFAULT_GACHA_POOL,
  DEFAULT_NEW_TWO_STAR_MODE,
  DEFAULT_REACH_PITY,
  GACHA_POOLS,
  NEW_TWO_STAR_MODES,
  LUNACY_COST_TEN_PULL,
  TEN_PULL_SIZE,
  GACHA_RATE_EGO,
  GACHA_RATE_THREE_STAR,
  GACHA_RATE_TWO_STAR,
  GACHA_RATE_ONE_STAR,
  GACHA_RATE_TWO_STAR_TENTH_PULL,
  SHARD_YIELD_THREE_STAR,
  SHARD_YIELD_TWO_STAR,
  SHARD_YIELD_ONE_STAR,
  SHARDS_PER_GOLD,
} from '../constants.js';

export const threeStarDuplicateRate = (owned, settings) => owned / settings.threeStarMax;
export const twoStarDuplicateRate = (owned, settings) => owned / settings.twoStarMax;

// 新抽到的 EGO / 三星人格折合的金数
export const newEgoGold = (settings) => settings.newEgoShards / SHARDS_PER_GOLD;
export const newThreeStarGold = (settings) => settings.newThreeStarShards / SHARDS_PER_GOLD;

function poolOf(poolId = DEFAULT_GACHA_POOL) {
  const pool = GACHA_POOLS[poolId];
  if (!pool) throw new Error(`未知卡池：${poolId}`);
  return pool;
}

// 每个十连折算到的井：每 pityPulls 抽可定向兑换一金，卡池没有井或不抽满时为 0
export const pityGoldPerTenPull = ({ pityPulls }, reachPity = DEFAULT_REACH_PITY) =>
  pityPulls && reachPity ? TEN_PULL_SIZE / pityPulls : 0;

// 每抽三星部分的期望金数：新人格按 newGold 计，重复人格按碎片折算
export function threeStarGoldPerPull(pool, duplicateRate, newGold) {
  let gold = 0;
  for (const { share, duplicable } of pool.threeStarSlices) {
    const rate = GACHA_RATE_THREE_STAR * share;
    gold += duplicable
      ? rate * (1 - duplicateRate) * newGold +
        (rate * duplicateRate * SHARD_YIELD_THREE_STAR) / SHARDS_PER_GOLD
      : rate * newGold;
  }
  return gold;
}

// 每抽三星部分的期望重复碎片数：只有可能重复的段会产生
export function threeStarDuplicateShardsPerPull(pool, duplicateRate) {
  let shards = 0;
  for (const { share, duplicable } of pool.threeStarSlices) {
    if (duplicable) {
      shards += GACHA_RATE_THREE_STAR * share * duplicateRate * SHARD_YIELD_THREE_STAR;
    }
  }
  return shards;
}

// 一次十连抽到二星人格的期望数量（二星不受 UP 池影响）
export function twoStarPullsPerTenPull() {
  return GACHA_RATE_TWO_STAR * (TEN_PULL_SIZE - 1) + GACHA_RATE_TWO_STAR_TENTH_PULL;
}

// 一次十连抽到新二星人格的期望数量
export function expectedNewTwoStarPerTenPull(ownedTwoStarCount, settings) {
  return twoStarPullsPerTenPull() * (1 - twoStarDuplicateRate(ownedTwoStarCount, settings));
}

// 新二星折算的碎片数：折算时取设置值，不折算时为 0
export function newTwoStarShardsFor(modeId, settings) {
  const mode = NEW_TWO_STAR_MODES[modeId];
  if (!mode) throw new Error(`未知新二星处理方式：${modeId}`);
  return mode.convertToShards ? settings.newTwoStarShards : 0;
}

// 一次十连中重复二星转成的碎片数
export function twoStarDuplicateShardsPerTenPull(ownedTwoStarCount, settings) {
  return (
    twoStarPullsPerTenPull() *
    twoStarDuplicateRate(ownedTwoStarCount, settings) *
    SHARD_YIELD_TWO_STAR
  );
}

// 重复的二星按碎片折算；新二星按所选方式折算或不计
export function twoStarGoldPerTenPull(ownedTwoStarCount, modeId, settings) {
  return (
    (twoStarDuplicateShardsPerTenPull(ownedTwoStarCount, settings) +
      expectedNewTwoStarPerTenPull(ownedTwoStarCount, settings) *
        newTwoStarShardsFor(modeId, settings)) /
    SHARDS_PER_GOLD
  );
}

// 一星人格一律按重复处理
export function oneStarShardsPerTenPull() {
  return GACHA_RATE_ONE_STAR * (TEN_PULL_SIZE - 1) * SHARD_YIELD_ONE_STAR;
}

export function oneStarGoldPerTenPull() {
  return oneStarShardsPerTenPull() / SHARDS_PER_GOLD;
}

// 十连的期望金数：新 EGO、新三星人格按设置折合，其余人格按碎片折算，井按定向金计一金
export function expectedGoldPerTenPull(
  {
    ownedThreeStarCount,
    gachaPool,
    reachPity,
    ownedTwoStarCount = 0,
    newTwoStarMode = DEFAULT_NEW_TWO_STAR_MODE,
  },
  settings
) {
  const pool = poolOf(gachaPool);
  const threeStarGold = threeStarGoldPerPull(
    pool,
    threeStarDuplicateRate(ownedThreeStarCount, settings),
    newThreeStarGold(settings)
  );
  const egoAndThreeStar = (GACHA_RATE_EGO * newEgoGold(settings) + threeStarGold) * TEN_PULL_SIZE;
  return (
    egoAndThreeStar +
    twoStarGoldPerTenPull(ownedTwoStarCount, newTwoStarMode, settings) +
    oneStarGoldPerTenPull() +
    pityGoldPerTenPull(pool, reachPity)
  );
}

// 抽卡收益折算倍率乘在全部收益上：倍率越小，成本越高
export function calculateGachaLunacyCost(configuration, settings) {
  return (
    LUNACY_COST_TEN_PULL /
    (expectedGoldPerTenPull(configuration, settings) * settings.gachaShardRatio)
  );
}

// 一次十连的期望重复碎片总数（重复三星 + 重复二星 + 一星）
export function duplicateShardsPerTenPull(
  { ownedThreeStarCount, gachaPool, ownedTwoStarCount = 0 },
  settings
) {
  const threeStarShards = threeStarDuplicateShardsPerPull(
    poolOf(gachaPool),
    threeStarDuplicateRate(ownedThreeStarCount, settings)
  );
  return (
    threeStarShards * TEN_PULL_SIZE +
    twoStarDuplicateShardsPerTenPull(ownedTwoStarCount, settings) +
    oneStarShardsPerTenPull()
  );
}

// 每十连的定向兑换次数：重复碎片每 SHARDS_PER_GOLD 个兑换一次，加上井；抽卡收益折算倍率同样生效
export function directedExchangesPerTenPull(configuration, settings) {
  const pityGold = pityGoldPerTenPull(
    poolOf(configuration.gachaPool),
    configuration.reachPity
  );
  return (
    (duplicateShardsPerTenPull(configuration, settings) / SHARDS_PER_GOLD + pityGold) *
    settings.gachaShardRatio
  );
}

// 只靠抽卡的重复碎片和井定向兑换一次所需的狂气
export function calculateDirectedExchangeLunacyCost(configuration, settings) {
  return LUNACY_COST_TEN_PULL / directedExchangesPerTenPull(configuration, settings);
}
