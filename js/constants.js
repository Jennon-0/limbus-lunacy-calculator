// 游戏固定数据（对应 C++ constants.h）。
// 命名：X_PER_Y 表示“每个 Y 的 X”；lunacy=狂气，stamina=体力，shard=碎片，mirror=镜牢。

// 狂气花费
export const LUNACY_COST_STAMINA_PURCHASE_STEP = 26; // 第 i 次购买花费 i * 26
export const LUNACY_COST_TEN_PULL = 1300;

// 卡池
export const TEN_PULL_SIZE = 10;
export const GACHA_RATE_EGO = 0.013;
export const GACHA_RATE_THREE_STAR = 0.029;
export const GACHA_RATE_TWO_STAR = 0.128;
export const GACHA_RATE_ONE_STAR = 0.83;
export const GACHA_RATE_TWO_STAR_TENTH_PULL = 0.958; // 第 10 抽保底位

// 三星出率按 share 拆分；duplicable 为 false 的部分假定不会出已拥有的人格
// pityPulls 为一井所需抽数（该池内投入这么多抽可定向兑换一金，各池独立）；常驻池没有井，不写此项
// 新增卡池只需在此加一项，表单选项会自动生成
export const GACHA_POOLS = {
  normal: {
    label: '普通池',
    threeStarSlices: [{ share: 1, duplicable: true }],
  },
  personaUp: {
    label: '人格UP池',
    pityPulls: 200,
    threeStarSlices: [
      { share: 0.5, duplicable: false }, // UP 人格，假定尚未拥有
      { share: 0.5, duplicable: true },
    ],
  },
};
export const DEFAULT_GACHA_POOL = 'normal';
// 是否在当前卡池抽满一井；不抽满则不计井
export const DEFAULT_REACH_PITY = true;

// 新抽到的二星人格（非重复）的处理方式：折算为碎片，或保留为人格不计入碎片
export const NEW_TWO_STAR_MODES = {
  shards: { label: '折算为碎片', convertToShards: true },
  keep: { label: '保留，不折算', convertToShards: false },
};
export const DEFAULT_NEW_TWO_STAR_MODE = 'keep';

// 碎片（人格转换所得）
export const SHARD_YIELD_THREE_STAR = 50;
export const SHARD_YIELD_TWO_STAR = 15;
export const SHARD_YIELD_ONE_STAR = 3;
export const SHARDS_PER_GOLD = 400;

// 镜牢
export const MANAGER_LEVEL_MAX = 300;
export const DAILY_STAMINA_PURCHASE_MIN = 1;
export const DAILY_STAMINA_PURCHASE_MAX = 10;
// 体力上限 = STAMINA_BASE + 各档增量；每档从上一档终点（第一档从 1 级）起，每 levelsPerStep 级加 staminaPerStep
export const STAMINA_BASE = 60;
export const STAMINA_TIERS = [
  { endLevel: 7, staminaPerStep: 3, levelsPerStep: 1 },
  { endLevel: 20, staminaPerStep: 2, levelsPerStep: 1 },
  { endLevel: 41, staminaPerStep: 1, levelsPerStep: 1 },
  { endLevel: 69, staminaPerStep: 1, levelsPerStep: 2 },
  { endLevel: MANAGER_LEVEL_MAX, staminaPerStep: 1, levelsPerStep: 3 },
];
export const PASS_EXP_PER_MIRROR_RUN = 30;
export const PASS_EXP_PER_LEVEL = 10;
export const ENKEPHALIN_MODULES_PER_MIRROR_RUN = 5;
export const STAMINA_PER_ENKEPHALIN_MODULE = 20;
export const FREE_PASS_YELLOW_BOXES_PER_LEVEL = 1;
export const PAID_PASS_YELLOW_BOXES_PER_LEVEL = 2; // 与免费轨叠加
export const SHARDS_PER_YELLOW_BOX = 2; // 每箱开 1–3 个碎片，概率相等，取期望
export const PAID_PASS_SPINDLE_MULTIPLIER = 3; // 有付费通行证时纺锤折算按 3 倍
