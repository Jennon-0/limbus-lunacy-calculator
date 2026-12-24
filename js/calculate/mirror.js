import {
  LUNACY_COST_STAMINA_PURCHASE_STEP,
  ENKEPHALIN_MODULES_PER_MIRROR_RUN,
  STAMINA_PER_ENKEPHALIN_MODULE,
  STAMINA_BASE,
  STAMINA_TIERS,
  PASS_EXP_PER_MIRROR_RUN,
  PASS_EXP_PER_LEVEL,
  FREE_PASS_YELLOW_BOXES_PER_LEVEL,
  PAID_PASS_YELLOW_BOXES_PER_LEVEL,
  SHARDS_PER_YELLOW_BOX,
  SHARDS_PER_GOLD,
  DAILY_STAMINA_PURCHASE_MIN,
  DAILY_STAMINA_PURCHASE_MAX,
  PAID_PASS_SPINDLE_MULTIPLIER,
} from '../constants.js';

// 第 i 次购买花费 i * STEP，累计 n 次
export function totalLunacyCostForStamina(purchases) {
  return (LUNACY_COST_STAMINA_PURCHASE_STEP * purchases * (purchases + 1)) / 2;
}

export function staminaCapByManagerLevel(level) {
  let cap = STAMINA_BASE;
  let start = 1;
  for (const { endLevel, staminaPerStep, levelsPerStep } of STAMINA_TIERS) {
    const levelsInTier = Math.max(0, Math.min(level, endLevel) - start);
    cap += staminaPerStep * Math.ceil(levelsInTier / levelsPerStep);
    start = endLevel;
  }
  return cap;
}

export function mirrorRunsPerDay(level, purchases) {
  return (
    (staminaCapByManagerLevel(level) * purchases) /
    ENKEPHALIN_MODULES_PER_MIRROR_RUN /
    STAMINA_PER_ENKEPHALIN_MODULE
  );
}

export function passLevelsPerMirrorRun() {
  return PASS_EXP_PER_MIRROR_RUN / PASS_EXP_PER_LEVEL;
}

// 每次镜牢的通行证黄箱开出的期望碎片数
export function shardsPerMirrorRun(paidPass) {
  const boxesPerLevel =
    FREE_PASS_YELLOW_BOXES_PER_LEVEL + (paidPass ? PAID_PASS_YELLOW_BOXES_PER_LEVEL : 0);
  return passLevelsPerMirrorRun() * boxesPerLevel * SHARDS_PER_YELLOW_BOX;
}

export function mirrorRunsPerGold(paidPass) {
  return SHARDS_PER_GOLD / shardsPerMirrorRun(paidPass);
}

export function calculateMirrorLunacyCost({
  managerLevel,
  paidPass,
  dailyStaminaPurchaseLimit,
}) {
  return (
    (totalLunacyCostForStamina(dailyStaminaPurchaseLimit) /
      mirrorRunsPerDay(managerLevel, dailyStaminaPurchaseLimit)) *
    mirrorRunsPerGold(paidPass)
  );
}

// 边际成本：只看最后一次购买花的狂气和它带来的镜牢次数
export function calculateMirrorMarginalCost({
  managerLevel,
  paidPass,
  dailyStaminaPurchaseLimit,
}) {
  return (
    ((LUNACY_COST_STAMINA_PURCHASE_STEP * dailyStaminaPurchaseLimit) /
      mirrorRunsPerDay(managerLevel, 1)) *
    mirrorRunsPerGold(paidPass)
  );
}

// 每一种购买次数对应的本次狂气、平均成本、边际成本
export function mirrorCostTable(configuration) {
  const length = DAILY_STAMINA_PURCHASE_MAX - DAILY_STAMINA_PURCHASE_MIN + 1;
  return Array.from({ length }, (_, index) => {
    const purchases = DAILY_STAMINA_PURCHASE_MIN + index;
    const current = { ...configuration, dailyStaminaPurchaseLimit: purchases };
    return {
      purchases,
      lunacy: LUNACY_COST_STAMINA_PURCHASE_STEP * purchases,
      average: calculateMirrorLunacyCost(current),
      marginal: calculateMirrorMarginalCost(current),
    };
  });
}

// 纺锤折算碎片数：有付费通行证时按设置值的 3 倍计（尚未接入成本公式）
export function effectiveSpindleShards(spindleShards, paidPass) {
  return spindleShards * (paidPass ? PAID_PASS_SPINDLE_MULTIPLIER : 1);
}
