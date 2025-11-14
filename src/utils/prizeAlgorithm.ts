// ==========================================
// PRIZE ALGORITHM - Weighted random selection
// ==========================================

import type { Prize } from '../types';

/**
 * Select a prize using weighted random algorithm
 * This ensures prizes are selected based on their probability
 * 
 * Algorithm:
 * 1. Filter active prizes with remaining > 0
 * 2. Normalize probabilities to sum to 1
 * 3. Generate random number [0, 1)
 * 4. Select prize based on cumulative probability
 */
export function selectPrize(prizes: Prize[]): Prize | null {
  // Filter available prizes
  const availablePrizes = prizes.filter(p => 
    p.remaining > 0 && (p.active === undefined || p.active === true)
  );
  
  if (availablePrizes.length === 0) {
    return null;
  }
  
  // Normalize probabilities
  const totalProbability = availablePrizes.reduce((sum, p) => sum + p.probability, 0);
  
  if (totalProbability === 0) {
    // If all probabilities are 0, select randomly
    const randomIndex = Math.floor(Math.random() * availablePrizes.length);
    return availablePrizes[randomIndex];
  }
  
  // Generate random number
  const random = Math.random();
  
  // Select prize based on cumulative probability
  let cumulativeProbability = 0;
  
  for (const prize of availablePrizes) {
    cumulativeProbability += prize.probability / totalProbability;
    
    if (random < cumulativeProbability) {
      return prize;
    }
  }
  
  // Fallback: return last prize (shouldn't happen with proper probabilities)
  return availablePrizes[availablePrizes.length - 1];
}

/**
 * Simulate prize distribution for testing
 * Run the algorithm N times and return distribution
 */
export function simulatePrizeDistribution(prizes: Prize[], iterations: number = 10000): Map<string, number> {
  const distribution = new Map<string, number>();
  
  // Initialize counters
  prizes.forEach(p => distribution.set(p.name, 0));
  
  // Run simulation
  for (let i = 0; i < iterations; i++) {
    const selectedPrize = selectPrize(prizes);
    if (selectedPrize) {
      const count = distribution.get(selectedPrize.name) || 0;
      distribution.set(selectedPrize.name, count + 1);
    }
  }
  
  return distribution;
}

/**
 * Calculate expected vs actual distribution
 */
export function analyzePrizeDistribution(prizes: Prize[], distribution: Map<string, number>): void {
  const totalIterations = Array.from(distribution.values()).reduce((sum, count) => sum + count, 0);
  
  console.log('📊 Prize Distribution Analysis');
  console.log('================================');
  
  prizes.forEach(prize => {
    const actualCount = distribution.get(prize.name) || 0;
    const actualPercentage = (actualCount / totalIterations) * 100;
    const expectedPercentage = prize.probability * 100;
    const difference = actualPercentage - expectedPercentage;
    
    console.log(`${prize.name}:`);
    console.log(`  Expected: ${expectedPercentage.toFixed(2)}%`);
    console.log(`  Actual:   ${actualPercentage.toFixed(2)}%`);
    console.log(`  Diff:     ${difference > 0 ? '+' : ''}${difference.toFixed(2)}%`);
    console.log('---');
  });
}
