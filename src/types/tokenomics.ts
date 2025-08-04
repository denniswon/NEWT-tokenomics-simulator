export interface TokenConfig {
    ticker: string;
    totalSupply: number;
    tgeDate: Date;
    maxSupply: number;
    inflationRate: number;
  }
  
  export interface AllocationConfig {
    allocation: number;
    vesting: 'immediate' | 'linear' | 'cliff_linear' | 'staking_rewards';
    cliff: number;
    vestingPeriod: number;
    immediateUnlock?: number;
  }
  
  export interface MonthlyData {
    month: number;
    date: string;
    totalSupply: number;
    circulatingSupply: number;
    distributedSupply: number;
    [key: string]: number | string;
  }
  
  export interface OverviewMetrics {
    totalSupply: number;
    maxSupply: number;
    currentCirculating: number;
    currentDistributed: number;
    communityAllocation: number;
    insiderAllocation: number;
    communityPercentage: string;
    insiderPercentage: string;
    inflationRate: number;
  }
  
  export interface PieDataItem {
    name: string;
    value: number;
    tokens: number;
  }
  