import { B3InvestorData, FlowAnalysis, MarketSummary } from '@/types';

export const analyzeFlowChanges = (data: B3InvestorData[]): FlowAnalysis[] => {
  const analyses: FlowAnalysis[] = [];
  
  for (let i = 0; i < data.length; i++) {
    const current = data[i];
    const previous = i > 0 ? data[i - 1] : null;
    
    const totalFlow = current.investors.reduce((sum, inv) => sum + Math.abs(inv.netFlow), 0);
    
    for (const investor of current.investors) {
      const previousInvestor = previous?.investors.find(inv => inv.type === investor.type);
      const flowChange = previousInvestor ? investor.netFlow - previousInvestor.netFlow : 0;
      
      // Detect direction change (positive to negative or vice versa)
      const directionChange = previousInvestor 
        ? (investor.netFlow > 0 && previousInvestor.netFlow < 0) ||
          (investor.netFlow < 0 && previousInvestor.netFlow > 0)
        : false;
      
      analyses.push({
        date: current.date,
        investorType: investor.type,
        netFlow: investor.netFlow,
        flowChange,
        dominance: totalFlow > 0 ? (Math.abs(investor.netFlow) / totalFlow) * 100 : 0,
        directionChange,
      });
    }
  }
  
  return analyses;
};

export const getMarketSummary = (data: B3InvestorData): MarketSummary => {
  const totalBuyVolume = data.investors.reduce((sum, inv) => sum + inv.buyVolume, 0);
  const totalSellVolume = data.investors.reduce((sum, inv) => sum + inv.sellVolume, 0);
  
  // Find dominant investor by absolute net flow
  const dominant = data.investors.reduce((max, inv) => 
    Math.abs(inv.netFlow) > Math.abs(max.netFlow) ? inv : max
  );
  
  const netMarketFlow = totalBuyVolume - totalSellVolume;
  const flowDirection = netMarketFlow > 0 ? 'bullish' : netMarketFlow < 0 ? 'bearish' : 'neutral';
  
  return {
    totalBuyVolume,
    totalSellVolume,
    dominantInvestor: dominant.type,
    flowDirection,
  };
};

export const detectStructuralBreaks = (analyses: FlowAnalysis[], investorType: string): Date[] => {
  const investorData = analyses.filter(a => a.investorType === investorType);
  const breaks: Date[] = [];
  
  // Simple structural break detection: significant direction changes
  for (let i = 1; i < investorData.length; i++) {
    if (investorData[i].directionChange) {
      const flowMagnitude = Math.abs(investorData[i].flowChange);
      const avgMagnitude = investorData
        .slice(Math.max(0, i - 5), i)
        .reduce((sum, a) => sum + Math.abs(a.netFlow), 0) / 5;
      
      // If change is > 2x average, consider it a structural break
      if (flowMagnitude > avgMagnitude * 2) {
        breaks.push(investorData[i].date);
      }
    }
  }
  
  return breaks;
};
