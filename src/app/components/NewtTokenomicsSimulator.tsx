'use client';

import { AllocationConfig, MonthlyData, OverviewMetrics } from '@/types/tokenomics';
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const NEWTTokenomicsSimulator = () => {
  const [data, setData] = useState<MonthlyData[]>([]);
  const [overview, setOverview] = useState<OverviewMetrics>({
    totalSupply: 0,
    maxSupply: 0,
    currentCirculating: 0,
    currentDistributed: 0,
    communityAllocation: 0,
    insiderAllocation: 0,
    communityPercentage: '0%',
    insiderPercentage: '0%',
    inflationRate: 0,
  });
  const [selectedView, setSelectedView] = useState('overview');

  // NEWT Token Parameters
  const TOKEN_CONFIG = {
    ticker: 'NEWT',
    totalSupply: 1000000000, // 1 billion tokens
    tgeDate: new Date('2025-06-24'), // TGE date
    maxSupply: 1000000000,
    inflationRate: 0, // No additional issuance
  };

  // NEWT Token Distribution
  const TOKEN_ALLOCATION: Record<string, AllocationConfig> = {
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

  // Calculate token distribution over time
  const calculateTokenDistribution = () => {
    const months = 60; // 5 years projection
    const monthlyData: MonthlyData[] = [];

    for (let month = 0; month <= months; month++) {
      const monthData: MonthlyData = {
        month: month,
        date: new Date(TOKEN_CONFIG.tgeDate.getTime() + month * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 7),
        totalSupply: TOKEN_CONFIG.totalSupply,
        circulatingSupply: 0,
        distributedSupply: 0,
        ...Object.keys(TOKEN_ALLOCATION).reduce((acc: { [key: string]: number }, key: string) => {
          acc[key] = 0;
          return acc;
        }, {} as { [key: string]: number })
      };

      // Calculate vesting for each allocation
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
          // Network rewards distributed gradually over 48 months
          const monthlyRewards = allocation / config.vestingPeriod;
          vestedAmount = Math.min(allocation, monthlyRewards * month);
        }

        monthData[name] = Math.round(vestedAmount);
      });

      // Calculate circulating supply (unlocked tokens)
      monthData.circulatingSupply = Number(monthData['Community Rewards']) + 
                                   Number(monthData['CEX & DEX Liquidity']) +
                                   (Number(monthData['Ecosystem Growth Fund']) * 0.2) +
                                   (Number(monthData['Ecosystem Development Fund']) * 0.2) +
                                   (Number(monthData['Foundation Treasury']) > 0 ? Number(monthData['Foundation Treasury']) * 0.25 : 0);

      // Calculate distributed supply (actively claimed/deployed)
      monthData.distributedSupply = Number(monthData['Community Rewards']) * 0.6 + // Assume 60% claimed
                                   Number(monthData['Network Rewards']) * 0.8 + // Assume 80% claimed staking rewards
                                   Number(monthData['CEX & DEX Liquidity']);

      monthlyData.push(monthData);
    }

    return monthlyData;
  };

  // Calculate overview metrics
  const calculateOverview = (data: MonthlyData[]) => {
    const currentData = data[12] || data[0]; // 1 year from TGE
    const communityAllocations = ['Community Rewards', 'Network Rewards', 'CEX & DEX Liquidity', 
                                 'Ecosystem Growth Fund', 'Ecosystem Development Fund'];
    const insiderAllocations = ['Foundation Treasury', 'Core Contributors', 'Early Backers', 'Magic Labs'];

    const communityTotal = communityAllocations.reduce((sum, key) => 
      sum + (TOKEN_ALLOCATION[key]?.allocation || 0), 0) * TOKEN_CONFIG.totalSupply;
    
    const insiderTotal = insiderAllocations.reduce((sum, key) => 
      sum + (TOKEN_ALLOCATION[key]?.allocation || 0), 0) * TOKEN_CONFIG.totalSupply;

    return {
      totalSupply: TOKEN_CONFIG.totalSupply,
      maxSupply: TOKEN_CONFIG.maxSupply,
      currentCirculating: currentData.circulatingSupply,
      currentDistributed: currentData.distributedSupply,
      communityAllocation: communityTotal,
      insiderAllocation: insiderTotal,
      communityPercentage: (communityTotal / TOKEN_CONFIG.totalSupply * 100).toFixed(1),
      insiderPercentage: (insiderTotal / TOKEN_CONFIG.totalSupply * 100).toFixed(1),
      inflationRate: TOKEN_CONFIG.inflationRate,
    };
  };

  useEffect(() => {
    const tokenData = calculateTokenDistribution();
    setData(tokenData);
    setOverview(calculateOverview(tokenData));
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return num?.toLocaleString() || '0';
  };

  const pieData = Object.entries(TOKEN_ALLOCATION).map(([name, config]) => ({
    name,
    value: config.allocation * 100,
    tokens: config.allocation * TOKEN_CONFIG.totalSupply
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C', '#8DD1E1'];

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-4">NEWT Token Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-blue-100">Total Supply</p>
            <p className="text-2xl font-bold">{formatNumber(overview.totalSupply)}</p>
          </div>
          <div>
            <p className="text-blue-100">Max Supply</p>
            <p className="text-2xl font-bold">{formatNumber(overview.maxSupply)}</p>
          </div>
          <div>
            <p className="text-blue-100">Current Circulating</p>
            <p className="text-2xl font-bold">{formatNumber(overview.currentCirculating)}</p>
          </div>
          <div>
            <p className="text-blue-100">Inflation Rate</p>
            <p className="text-2xl font-bold">{overview.inflationRate}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4">Community vs Insider Allocation</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-green-600 font-semibold">Community Allocations</span>
              <span className="font-bold">{overview.communityPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full" 
                style={{width: `${overview.communityPercentage}%`}}
              ></div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-purple-600 font-semibold">Insider Allocations</span>
              <span className="font-bold">{overview.insiderPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-purple-500 h-2 rounded-full" 
                style={{width: `${overview.insiderPercentage}%`}}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4">Key Token Features</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Token Standard:</span>
              <span className="font-semibold">ERC-20</span>
            </div>
            <div className="flex justify-between">
              <span>Blockchain:</span>
              <span className="font-semibold">Ethereum</span>
            </div>
            <div className="flex justify-between">
              <span>TGE Date:</span>
              <span className="font-semibold">June 24, 2024</span>
            </div>
            <div className="flex justify-between">
              <span>Additional Issuance:</span>
              <span className="font-semibold">None</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-bold mb-4">Token Allocation Distribution</h3>
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({name, value}) => `${name}: ${value?.toFixed(1)}%`}
              outerRadius={120}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `${(value as number).toFixed(1)}%`} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderSupplyChart = () => (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h3 className="text-xl font-bold mb-4">Token Supply Evolution</h3>
      <ResponsiveContainer width="100%" height={500}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis tickFormatter={formatNumber} />
          <Tooltip formatter={(value) => formatNumber(value as number)} />
          <Legend />
          <Area 
            type="monotone" 
            dataKey="totalSupply" 
            stackId="1" 
            stroke="#8884d8" 
            fill="#8884d8" 
            name="Total Supply"
          />
          <Area 
            type="monotone" 
            dataKey="circulatingSupply" 
            stackId="2" 
            stroke="#82ca9d" 
            fill="#82ca9d" 
            name="Circulating Supply"
          />
          <Area 
            type="monotone" 
            dataKey="distributedSupply" 
            stackId="3" 
            stroke="#ffc658" 
            fill="#ffc658" 
            name="Distributed Supply"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  const renderAllocationChart = () => (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h3 className="text-xl font-bold mb-4">Token Allocation Vesting Schedule</h3>
      <ResponsiveContainer width="100%" height={500}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis tickFormatter={formatNumber} />
          <Tooltip formatter={(value) => formatNumber(value as number)} />
          <Legend />
          {Object.keys(TOKEN_ALLOCATION).map((allocation, index) => (
            <Line 
              key={allocation}
              type="monotone" 
              dataKey={allocation} 
              stroke={COLORS[index % COLORS.length]} 
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  const renderGoalsAndUtility = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-bold mb-4">NEWT Token Utility</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-semibold text-blue-600">Network Security (Staking)</h4>
              <p className="text-sm text-gray-600">NEWT holders can stake tokens to secure the Newton Prover Network (AVS) and earn protocol rewards.</p>
            </div>
            <div className="border-l-4 border-green-500 pl-4">
              <h4 className="font-semibold text-green-600">Payment Token</h4>
              <p className="text-sm text-gray-600">NEWT serves as the native payment token for the MagicNewton agent marketplace.</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="border-l-4 border-purple-500 pl-4">
              <h4 className="font-semibold text-purple-600">Redistributed Slashing</h4>
              <p className="text-sm text-gray-600">Slashed tokens are redistributed to NEWT stakers and users.</p>
            </div>
            <div className="border-l-4 border-orange-500 pl-4">
              <h4 className="font-semibold text-orange-600">Governance</h4>
              <p className="text-sm text-gray-600">NEWT stakers participate in protocol governance, voting on proposals and guiding the ecosystem's evolution.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-bold mb-4">Newton Protocol Goals</h3>
        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-800">Transparency</h4>
            <p className="text-sm text-blue-600">All AI actions are validated against public or private policies.</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-semibold text-green-800">Safety</h4>
            <p className="text-sm text-green-600">Agents cannot exceed their assigned authority or deviate from encoded rules.</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <h4 className="font-semibold text-purple-800">Delegation at scale</h4>
            <p className="text-sm text-purple-600">Users can delegate agency to machines without losing control over outcome constraints.</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">NEWT Tokenomics Simulator</h1>
          <p className="text-gray-600">Newton Protocol - Secure, Decentralized, Programmable Policy Layer for every AI Agent</p>
        </div>

        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'overview', label: 'Overview' },
              { key: 'supply', label: 'Supply Analysis' },
              { key: 'allocation', label: 'Vesting Schedule' },
              { key: 'goals', label: 'Goals & Utility' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setSelectedView(tab.key)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedView === tab.key 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-white text-gray-600 hover:bg-blue-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          {selectedView === 'overview' && renderOverview()}
          {selectedView === 'supply' && renderSupplyChart()}
          {selectedView === 'allocation' && renderAllocationChart()}
          {selectedView === 'goals' && renderGoalsAndUtility()}
        </div>

        <div className="mt-8 bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">Key Allocation Details</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Allocation</th>
                  <th className="text-right py-2">Percentage</th>
                  <th className="text-right py-2">Tokens</th>
                  <th className="text-left py-2">Vesting</th>
                  <th className="text-left py-2">Details</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(TOKEN_ALLOCATION).map(([name, config]) => (
                  <tr key={name} className="border-b">
                    <td className="py-2 font-medium">{name}</td>
                    <td className="text-right py-2">{(config.allocation * 100).toFixed(1)}%</td>
                    <td className="text-right py-2">{formatNumber(config.allocation * TOKEN_CONFIG.totalSupply)}</td>
                    <td className="py-2">
                      {config.vesting === 'immediate' ? 'Immediate' :
                       config.vesting === 'linear' ? `Linear ${config.vestingPeriod}m` :
                       config.vesting === 'cliff_linear' ? `${config.cliff}m cliff + ${config.vestingPeriod}m linear` :
                       config.vesting === 'staking_rewards' ? 'Staking rewards' : config.vesting}
                    </td>
                    <td className="py-2 text-xs text-gray-600">
                      {name === 'Community Rewards' ? 'Airdrops, early adopters' :
                       name === 'Network Rewards' ? 'Validator staking incentives' :
                       name === 'CEX & DEX Liquidity' ? 'Exchange listings, LP' :
                       name.includes('Fund') ? 'Ecosystem development' :
                       name === 'Foundation Treasury' ? 'Operations, governance' :
                       'Team/investor allocations'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 bg-gray-50 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">About Newton Protocol</h4>
          <p className="text-sm text-gray-600 mb-2">
          Newton Protocol is the decentralized policy layer that allows these agents to interact safely, verifiably, and ethically.
          It is the programmable substrate for ensuring AI alignment, economic resilience, and pluralistic expression at the infrastructure layer.
          As the Constrained Execution Layer for AI Agents, Newton’s architecture is built around verifiable NewtonPermissions and Policies, enforced cryptographically
          on-chain using Zero-knowledge (zk) proofs or AVS (Actively Validated Services) operators backed by Ethereum’s economic security.
          </p>
          <p className="text-sm text-gray-600">
            Built by Magic Labs and governed by the Magic Newton Foundation, the protocol aims to turn automation itself 
            into a trust-minimized primitive for agentic finance across multiple blockchains.
          </p>
        </div>
      </div>
    </div>
  );
};

export default NEWTTokenomicsSimulator;
