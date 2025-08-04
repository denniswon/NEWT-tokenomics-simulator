export const formatNumber = (num: number): string => {
    if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return num?.toLocaleString() || '0';
  };
  
  export const formatPercentage = (num: number): string => {
    return (num * 100).toFixed(1) + '%';
  };
  
  export const calculateOverview = (data: any[], tokenAllocation: any, totalSupply: number) => {
    const currentData = data[12] || data[0];
    const communityAllocations = ['Community Rewards', 'Network Rewards', 'CEX & DEX Liquidity', 
                                 'Ecosystem Growth Fund', 'Ecosystem Development Fund'];
    const insiderAllocations = ['Foundation Treasury', 'Core Contributors', 'Early Backers', 'Magic Labs'];
  
    const communityTotal = communityAllocations.reduce((sum, key) => 
      sum + (tokenAllocation[key]?.allocation || 0), 0) * totalSupply;
    
    const insiderTotal = insiderAllocations.reduce((sum, key) => 
      sum + (tokenAllocation[key]?.allocation || 0), 0) * totalSupply;
  
    return {
      totalSupply,
      maxSupply: totalSupply,
      currentCirculating: currentData.circulatingSupply,
      currentDistributed: currentData.distributedSupply,
      communityAllocation: communityTotal,
      insiderAllocation: insiderTotal,
      communityPercentage: (communityTotal / totalSupply * 100).toFixed(1),
      insiderPercentage: (insiderTotal / totalSupply * 100).toFixed(1),
      inflationRate: 0,
    };
  };
  