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
  YELLOW_BOXES_PER_GOLD,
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

export function mirrorRunsPerGold(paidPass) {
  let runs =
    YELLOW_BOXES_PER_GOLD / (passLevelsPerMirrorRun() * FREE_PASS_YELLOW_BOXES_PER_LEVEL);
  if (paidPass) {
    runs /= FREE_PASS_YELLOW_BOXES_PER_LEVEL + PAID_PASS_YELLOW_BOXES_PER_LEVEL;
  }
  return runs;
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

// 纺锤折算碎片数：有付费通行证时按设置值的 3 倍计（尚未接入成本公式）
export function effectiveSpindleShards(spindleShards, paidPass) {
  return spindleShards * (paidPass ? PAID_PASS_SPINDLE_MULTIPLIER : 1);
}
