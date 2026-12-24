import { calculateMirrorLunacyCost, calculateMirrorMarginalCost } from './mirror.js';
import {
  calculateDirectedExchangeLunacyCost,
  calculateGachaLunacyCost,
  directedExchangesPerTenPull,
  duplicateShardsPerTenPull,
  expectedNewTwoStarPerTenPull,
} from './gacha.js';

export function calculate(configuration, settings) {
  const mirror = calculateMirrorLunacyCost(configuration);
  const gacha = calculateGachaLunacyCost(configuration, settings);
  return {
    mirror,
    mirrorMarginal: calculateMirrorMarginalCost(configuration),
    gacha,
    ratio: mirror / gacha,
    newTwoStars: expectedNewTwoStarPerTenPull(configuration.ownedTwoStarCount, settings),
    duplicateShards: duplicateShardsPerTenPull(configuration, settings),
    exchanges: directedExchangesPerTenPull(configuration, settings),
    exchangeCost: calculateDirectedExchangeLunacyCost(configuration, settings),
  };
}
