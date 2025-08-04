# NEWT Tokenomics Simulator

A comprehensive Next.js application for visualizing and analyzing the tokenomics of the NEWT token, the native token of the Newton Protocol ecosystem.

## Overview

The NEWT Tokenomics Simulator provides an interactive dashboard to explore the token distribution, vesting schedules, and economic mechanics of the Newton Protocol's native token. Newton Protocol serves as a decentralized policy layer for AI agents, ensuring safe, verifiable, and ethical interactions through programmable constraints and zero-knowledge proofs.

## Features

### 📊 Interactive Dashboard
- **Token Overview**: Real-time metrics including total supply, circulating supply, and key token statistics
- **Supply Analysis**: Visual representation of token supply evolution over time
- **Vesting Schedule**: Detailed breakdown of token allocation vesting across different categories
- **Utility & Goals**: Information about token utility and protocol objectives

### 💰 Token Allocation Categories
- **Community Rewards** (10%): Airdrops and early adopter incentives
- **Network Rewards** (8.5%): Validator staking incentives distributed over 48 months
- **CEX & DEX Liquidity** (5%): Exchange listings and liquidity provision
- **Ecosystem Growth Fund** (15.5%): Ecosystem development with 20% immediate unlock
- **Ecosystem Development Fund** (11.5%): Additional ecosystem support with 20% immediate unlock
- **Foundation Treasury** (9.5%): Operations and governance with 12-month cliff
- **Core Contributors** (18.5%): Team allocations with 12-month cliff and 36-month vesting
- **Early Backers** (16.5%): Investor allocations with 12-month cliff and 36-month vesting
- **Magic Labs** (5%): Company allocation with 12-month cliff and 36-month vesting

### 🎯 Token Utility
- **Network Security**: Staking tokens to secure the Newton Prover Network (AVS)
- **Payment Token**: Native payment for the MagicNewton agent marketplace
- **Governance**: Participation in protocol governance and voting
- **Redistributed Slashing**: Slashed tokens redistributed to stakers and users

## Technology Stack

- **Framework**: Next.js 15.4.5
- **Runtime**: React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd newt-tokenomics-simulator
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   └── NewtTokenomicsSimulator.tsx    # Main simulator component
│   ├── globals.css                        # Global styles
│   ├── layout.tsx                         # Root layout
│   └── page.tsx                          # Home page
├── lib/
│   ├── tokenomics.ts                     # Token calculation logic
│   └── utils.ts                          # Utility functions
└── types/
    └── tokenomics.ts                     # TypeScript interfaces
```

## Token Configuration

The simulator models the NEWT token with the following parameters:
- **Total Supply**: 1,000,000,000 NEWT (1 billion tokens)
- **Max Supply**: 1,000,000,000 NEWT (no additional issuance)
- **Token Standard**: ERC-20
- **Blockchain**: Ethereum
- **TGE Date**: June 24, 2025
- **Inflation Rate**: 0% (no additional token creation)

## About Newton Protocol

Newton Protocol is the decentralized policy layer that allows AI agents to interact safely, verifiably, and ethically. It serves as the programmable substrate for ensuring AI alignment, economic resilience, and pluralistic expression at the infrastructure layer.

Key features of Newton Protocol:
- **Transparency**: All AI actions validated against public or private policies
- **Safety**: Agents cannot exceed assigned authority or deviate from encoded rules
- **Delegation at Scale**: Users can delegate agency to machines without losing control

Built by Magic Labs and governed by the Magic Newton Foundation, the protocol aims to turn automation itself into a trust-minimized primitive for agentic finance across multiple blockchains.

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Deployment

Deploy easily to Vercel:

```bash
npm install -g vercel
vercel
```

Or deploy to other platforms by running `npm run build` and serving the `out` directory.

## Contributing

This project is part of the Newton Protocol ecosystem. For questions or contributions, please refer to the Newton Protocol documentation and community channels.

## License

ISC License
