import { registry } from '../engine/toolRegistry.js';

// Import all financial calculation tools
import { sipPlannerTool } from './sipPlanner.tool.js';
import { emiCalculatorTool } from './emiCalculator.tool.js';
import { goalPlannerTool } from './goalPlanner.tool.js';
import { healthEngineTool } from './healthEngine.tool.js';
import { portfolioAnalyzerTool } from './portfolioAnalyzer.tool.js';
import { taxPlannerTool } from './taxPlanner.tool.js';
import { riskAnalyzerTool } from './riskAnalyzer.tool.js';
import { budgetAnalyzerTool } from './budgetAnalyzer.tool.js';
import { cashFlowAnalyzerTool } from './cashFlowAnalyzer.tool.js';
import { retirementPlannerTool } from './retirementPlanner.tool.js';
import { insuranceAnalyzerTool } from './insuranceAnalyzer.tool.js';
import { knowledgeEngineTool } from './knowledgeEngine.tool.js';
import { marketIntelligenceTool } from './marketIntelligence.tool.js';
import { scenarioSimulatorTool } from './scenarioSimulator.tool.js';
import { webSearchTool } from './webSearch.tool.js';
import { causalRippleSimulatorTool } from './causalRippleSimulator.tool.js';

// Import live database tools (MCP Bridge)
import { dbTools } from './dbTools.js';

// Auto-register all tools
registry.registerAll([
  // Financial calculation & analysis tools
  sipPlannerTool,
  emiCalculatorTool,
  goalPlannerTool,
  healthEngineTool,
  portfolioAnalyzerTool,
  taxPlannerTool,
  riskAnalyzerTool,
  budgetAnalyzerTool,
  cashFlowAnalyzerTool,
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

export { registry };
export default registry;
