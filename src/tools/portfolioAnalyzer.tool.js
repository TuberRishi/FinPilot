/**
 * FinPilot AI — Portfolio Analyzer Tool
 * 
 * Analyzes investment portfolio for:
 * - Sector and asset type allocation
 * - Concentration risk (HHI index)
 * - Diversification score
 * - Actionable rebalancing suggestions
 */

import { createTool } from '../engine/baseTool.js';

export const portfolioAnalyzerTool = createTool({
  id: 'portfolio-analyzer',
  name: 'Portfolio Analyzer',
  description: 'Analyzes an investment portfolio for diversification, concentration risk, and allocation quality. Provides sector/type breakdowns, HHI score, and rebalancing suggestions.',
  category: 'analysis',

  inputSchema: {
    holdings: {
      type: 'array',
      required: true,
      description: 'Array of holdings. Each: { name, value, sector, type }. Type: "Equity"/"Debt"/"Gold"/"REIT" etc.',
    },
  },

  execute(input, log) {
    const { holdings } = input;

    if (!Array.isArray(holdings) || holdings.length === 0) {
      throw new Error('Holdings array must contain at least one investment.');
    }

    // Normalize each holding to support MongoDB holdings (which have 'current' instead of 'value')
    const normalizedHoldings = holdings.map((h, i) => {
      const val = Number(h.value ?? h.current ?? h.invested ?? 0);
      const name = h.name || `Investment ${i + 1}`;
      const type = h.type || 'Equity';
      const sector = h.sector || h.category || h.type || 'Diversified';
      return {
        name,
        value: val,
        sector,
        type,
      };
    }).filter(h => h.value > 0);

    if (normalizedHoldings.length === 0) {
      throw new Error('Holdings must contain at least one holding with a positive value or current balance.');
    }

    const totalValue = normalizedHoldings.reduce((sum, h) => sum + h.value, 0);
    log.info(`Analyzing portfolio with ${normalizedHoldings.length} holdings, total value: ₹${totalValue.toLocaleString('en-IN')}`);

    // Sector allocation
    const sectorMap = {};
    normalizedHoldings.forEach(h => {
      sectorMap[h.sector] = (sectorMap[h.sector] || 0) + h.value;
    });

    const sectorAllocation = Object.entries(sectorMap)
      .map(([sector, value]) => ({
        sector,
        value,
        percentage: parseFloat(((value / totalValue) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.percentage - a.percentage);

    // Asset type allocation
    const typeMap = {};
    normalizedHoldings.forEach(h => {
      typeMap[h.type] = (typeMap[h.type] || 0) + h.value;
    });

    const typeAllocation = Object.entries(typeMap)
      .map(([type, value]) => ({
        type,
        value,
        percentage: parseFloat(((value / totalValue) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.percentage - a.percentage);

    // HHI concentration index (sum of squared percentages, lower = more diversified)
    const hhi = sectorAllocation.reduce((sum, s) => sum + Math.pow(s.percentage, 2), 0);
    const maxHHI = 10000; // All in one sector
    const minHHI = sectorAllocation.length > 0 ? Math.round(10000 / sectorAllocation.length) : 10000;
    const diversificationScore = Math.min(100, Math.max(0,
      Math.round(((maxHHI - hhi) / (maxHHI - minHHI)) * 100)
    ));

    // Concentration risks
    const risks = [];
    sectorAllocation.forEach(s => {
      if (s.percentage > 40) {
        risks.push({ type: 'high', message: `High concentration in ${s.sector} (${s.percentage}%)` });
      } else if (s.percentage > 25) {
        risks.push({ type: 'moderate', message: `Moderate concentration in ${s.sector} (${s.percentage}%)` });
      }
    });

    // Top holding risk
    const topHolding = holdings.reduce((max, h) => h.value > max.value ? h : max, holdings[0]);
    const topPct = parseFloat(((topHolding.value / totalValue) * 100).toFixed(1));
    if (topPct > 30) {
      risks.push({ type: 'high', message: `Single holding "${topHolding.name}" is ${topPct}% of portfolio` });
    }

    // Suggestions
    const suggestions = [];
    if (diversificationScore < 50) {
      suggestions.push({ priority: 'High', text: 'Spread investments across more sectors to reduce concentration risk.' });
    }
    if (!typeMap['Debt'] && !typeMap['Bond'] && !typeMap['Fixed Deposit']) {
      suggestions.push({ priority: 'Medium', text: 'Add debt/bond allocation (20-30%) for portfolio stability.' });
    }
    if (!typeMap['Gold'] && !typeMap['Commodity']) {
      suggestions.push({ priority: 'Low', text: 'Consider adding 5-10% gold/commodity for inflation hedging.' });
    }
    if (sectorAllocation.length < 4) {
      suggestions.push({ priority: 'Medium', text: 'Increase sector count to at least 4-5 for better risk distribution.' });
    }
    if (typeAllocation.length === 1 && typeAllocation[0].type === 'Equity') {
      suggestions.push({ priority: 'High', text: '100% equity is very aggressive. Add debt for stability unless your horizon is 10+ years.' });
    }

    return {
      totalValue,
      holdingsCount: holdings.length,
      diversificationScore,
      hhi: Math.round(hhi),
      sectorAllocation,
      typeAllocation,
      risks,
      suggestions,
      topHolding: {
        name: topHolding.name,
        value: topHolding.value,
        percentage: topPct,
      },
    };
  },
});

export default portfolioAnalyzerTool;
