import { TokenConfig, AllocationConfig, MonthlyData } from '@/types/tokenomics';

export const TOKEN_CONFIG: TokenConfig = {
  ticker: 'NEWT',
  totalSupply: 1000000000, // 1 billion tokens
  tgeDate: new Date('2024-06-24'),
  maxSupply: 1000000000,
  inflationRate: 0,
};

export const TOKEN_ALLOCATION: Record<string, AllocationConfig> = {
  'Community Rewards': { allocation: 0.10, vesting: 'immediate', cliff: 0, vestingPeriod: 0 },
  'Network Rewards': { allocation: 0.085, vesting: 'staking_rewards', cliff: 0, vestingPeriod: 48 },
  'CEX & DEX Liquidity': { allocation: 0.05, vesting: 'immediate', cliff: 0, vestingPeriod: 0 },
  'Ecosystem Growth Fund': { allocation: 0.155, vesting: 'linear', cliff: 0, vestingPeriod: 48, immediateUnlock: 0.20 },
  'Ecosystem Development Fund': { allocation: 0.115, vesting: 'linear', cliff: 0, vestingPeriod: 48, immediateUnlock: 0.20 },
  'Foundation Treasury': { allocation: 0.095, vesting: 'cliff_linear', cliff: 12, vestingPeriod: 36, immediateUnlock: 0.333 },
  'Core Contributors': { allocation: 0.185, vesting: 'cliff_linear', cliff: 12, vestingPeriod: 36, immediateUnlock: 0.333 },
  'Early Backers': { allocation: 0.165, vesting: 'cliff_linear', cliff: 12, vestingPeriod: 36, immediateUnlock: 0.333 },
  'Magic Labs': { allocation: 0.05, vesting: 'cliff_linear', cliff: 12, vestingPeriod: 36, immediateUnlock: 0.333 },
};

export const calculateTokenDistribution = (): MonthlyData[] => {
  const months = 60;
  const monthlyData: MonthlyData[] = [];

  for (let month = 0; month <= months; month++) {
    const monthData: MonthlyData = {
      month: month,
      date: new Date(TOKEN_CONFIG.tgeDate.getTime() + month * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 7),
      totalSupply: TOKEN_CONFIG.totalSupply,
      circulatingSupply: 0,
      distributedSupply: 0,
    };

    // Add allocation calculations
    Object.entries(TOKEN_ALLOCATION).forEach(([name, config]) => {
      const allocation = config.allocation * TOKEN_CONFIG.totalSupply;
      let vestedAmount = 0;

      if (config.vesting === 'immediate') {
        vestedAmount = allocation;
      } else if (config.vesting === 'linear') {
        if (month === 0 && config.immediateUnlock) {
          vestedAmount = allocation * config.immediateUnlock;
        } else if (month > 0) {
          const remainingAllocation = allocation * (1 - (config.immediateUnlock || 0));
          const monthlyVesting = remainingAllocation / config.vestingPeriod;
          vestedAmount = (allocation * (config.immediateUnlock || 0)) + 
                        Math.min(remainingAllocation, monthlyVesting * month);
        }
      } else if (config.vesting === 'cliff_linear') {
        if (month >= config.cliff) {
          const cliffAmount = allocation * (config.immediateUnlock || 0);
          const remainingAmount = allocation - cliffAmount;
          const monthsAfterCliff = month - config.cliff;
          const monthlyVesting = remainingAmount / config.vestingPeriod;
          vestedAmount = cliffAmount + Math.min(remainingAmount, monthlyVesting * monthsAfterCliff);
        }
      } else if (config.vesting === 'staking_rewards') {
        const monthlyRewards = allocation / config.vestingPeriod;
        vestedAmount = Math.min(allocation, monthlyRewards * month);
      }

      monthData[name] = Math.round(vestedAmount);
    });

    // Calculate circulating and distributed supply
    monthData.circulatingSupply = (monthData['Community Rewards'] as number) + 
                                 (monthData['CEX & DEX Liquidity'] as number) +
                                 ((monthData['Ecosystem Growth Fund'] as number) * 0.2) +
                                 ((monthData['Ecosystem Development Fund'] as number) * 0.2) +
                                 ((monthData['Foundation Treasury'] as number) > 0 ? (monthData['Foundation Treasury'] as number) * 0.25 : 0);

    monthData.distributedSupply = (monthData['Community Rewards'] as number) * 0.6 +
                                (monthData['Network Rewards'] as number) * 0.8 +
                                (monthData['CEX & DEX Liquidity'] as number);

    monthlyData.push(monthData);
  }

  return monthlyData;
};