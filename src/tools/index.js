import { registry, registerAlias } from '../engine/toolRegistry.js';

// Import consolidated deep engines
import { tvmEngineTool } from './tvmEngine.tool.js';
import { liquidityEngineTool } from './liquidityEngine.tool.js';
import { counterfactualEngineTool } from './counterfactualEngine.tool.js';

// Import specialized financial analysis & intelligence tools
import { healthEngineTool } from './healthEngine.tool.js';
import { portfolioAnalyzerTool } from './portfolioAnalyzer.tool.js';
import { taxPlannerTool } from './taxPlanner.tool.js';
import { riskAnalyzerTool } from './riskAnalyzer.tool.js';
import { retirementPlannerTool } from './retirementPlanner.tool.js';
import { insuranceAnalyzerTool } from './insuranceAnalyzer.tool.js';
import { knowledgeEngineTool } from './knowledgeEngine.tool.js';
import { marketIntelligenceTool } from './marketIntelligence.tool.js';
import { scenarioSimulatorTool } from './scenarioSimulator.tool.js';
import { webSearchTool } from './webSearch.tool.js';
import { causalRippleSimulatorTool } from './causalRippleSimulator.tool.js';

// Import live database tools (MCP Bridge)
import { dbTools } from './dbTools.js';

// Auto-register consolidated primary tools
registry.registerAll([
  // Consolidated TVM, Liquidity & Counterfactual engines
  tvmEngineTool,
  liquidityEngineTool,
  counterfactualEngineTool,

  // Domain-specific calculation & research modules
  taxPlannerTool,
  healthEngineTool,
  portfolioAnalyzerTool,
  riskAnalyzerTool,
  retirementPlannerTool,
  insuranceAnalyzerTool,
  knowledgeEngineTool,
  marketIntelligenceTool,
  scenarioSimulatorTool,
  webSearchTool,
  causalRippleSimulatorTool,

  // Live database tools (for real-time user data access)
  ...dbTools,
]);

// ─── Register Transparent Backward-Compatible Aliases ───
// These ensure existing chat sessions, tests, and citations continue to route
// seamlessly without bloating the primary tool catalog seen by Gemini.
registerAlias('sip-planner', 'tvm-engine', (input) => ({
  action: 'sip',
  monthlyInvestment: input.monthlyInvestment ?? input.investmentPerMonth ?? input.monthlyAmount,
  interestRate: input.interestRate ?? input.expectedReturn ?? input.annualReturn ?? 12,
  tenureYears: input.tenureYears ?? input.years ?? 10,
  stepUpPercent: input.stepUpPercent ?? 0,
}));

registerAlias('emi-calculator', 'tvm-engine', (input) => ({
  action: 'emi',
  loanAmount: input.loanAmount ?? input.principal ?? 2500000,
  interestRate: input.interestRate ?? input.annualRate ?? 8.5,
  tenureYears: input.tenureYears ?? input.years ?? 15,
  prepaymentAmount: input.prepaymentAmount ?? 0,
  prepaymentYear: input.prepaymentYear ?? 0,
}));

registerAlias('goal-planner', 'tvm-engine', (input) => ({
  action: 'goal',
  targetAmount: input.targetAmount ?? input.target ?? 5000000,
  tenureYears: input.tenureYears ?? input.years ?? 10,
  interestRate: input.interestRate ?? input.expectedReturn ?? 12,
  inflationRate: input.inflationRate ?? 6,
  currentSavings: input.currentSavings ?? 0,
  monthlyIncome: input.monthlyIncome ?? 0,
}));

registerAlias('budget-analyzer', 'liquidity-engine', (input) => ({
  action: 'budget',
  monthlyIncome: input.monthlyIncome ?? 0,
  expenses: input.expenses ?? [],
}));

registerAlias('cash-flow-analyzer', 'liquidity-engine', (input) => ({
  action: 'cash_flow',
  monthlyIncome: input.monthlyIncome ?? 0,
  fixedExpenses: input.fixedExpenses ?? 0,
  variableExpenses: input.variableExpenses ?? 0,
  monthlyInvestments: input.monthlyInvestments ?? 0,
  liquidReserves: input.liquidReserves ?? 0,
  projectionMonths: input.projectionMonths ?? 12,
}));

export {
  registry,
  tvmEngineTool,
  liquidityEngineTool,
  counterfactualEngineTool,
};
export default registry;
