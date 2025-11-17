// B3 Investor Data Types
export interface B3InvestorData {
  date: Date; // Real date from line 2 (not filename)
  investors: {
    type: string;
    buyVolume: number; // In thousands of BRL
    buyPercentage: number;
    sellVolume: number; // In thousands of BRL
    sellPercentage: number;
    netFlow: number; // buyVolume - sellVolume
  }[];
}

// WINFUT Data Types
export interface WINFUTCandle {
  date: Date;
  time: string;
  open: number; // Points (NOT divided by 1000)
  high: number;
  low: number;
  close: number;
  volume: number; // In millions of BRL
  quantity: number;
}

// Analysis Results
export interface FlowAnalysis {
  date: Date;
  investorType: string;
  netFlow: number;
  flowChange: number; // Change from previous period
  dominance: number; // Percentage of total flow
  directionChange: boolean; // True if flow direction changed
}

export interface MarketSummary {
  totalBuyVolume: number;
  totalSellVolume: number;
  dominantInvestor: string;
  flowDirection: 'bullish' | 'bearish' | 'neutral';
  volatility?: number;
}

export type InvestorType = 'Institucionais' | 'Instituições Financeiras' | 'Investidor Estrangeiro' | 'Investidores Individuais';

// EWZ Data Types (proxy for foreign investor)
export interface EWZData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
