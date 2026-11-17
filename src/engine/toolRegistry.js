/**
 * FinPilot AI — Tool Registry
 * 
 * Central registry where all financial modules (tools) register themselves.
 * The Orchestrator and Planner use this registry to discover and invoke tools.
 * 
 * Think of this as the "MCP Server" — it knows what tools are available,
 * what they can do, and how to call them.
 * 
 * Usage:
 *   import { registry } from '../engine/toolRegistry';
 *   registry.register(myTool);
 *   const result = await registry.invoke('tax-planner', { income: 1200000 });
 *   const allTools = registry.listTools();
 */

import { createLogger } from './logger.js';

const log = createLogger('ToolRegistry');

// ─── The Registry Store ───
const tools = new Map();
const aliases = new Map();

/**
 * Register a tool in the registry
 * @param {object} tool - A tool created with createTool()
 * @throws {Error} if tool with same id already exists
 */
export function register(tool) {
  if (!tool || !tool.id) {
    log.error('REGISTRATION_ERROR', 'Cannot register tool: missing id', { tool });
    throw new Error('Cannot register tool: tool must have an "id" property.');
  }

  if (tools.has(tool.id)) {
    log.warn(`Tool "${tool.id}" is already registered. Overwriting.`);
  }

  tools.set(tool.id, tool);
  log.info(`✓ Registered tool: ${tool.name} (${tool.id}) [${tool.category}]`);
}

/**
 * Register an alias that transparently forwards to a primary tool
 * @param {string} aliasId - Legacy tool identifier (e.g. 'sip-planner')
 * @param {string} targetToolId - Target primary tool identifier (e.g. 'tvm-engine')
 * @param {Function} [inputTransform] - Optional transform function for arguments
 */
export function registerAlias(aliasId, targetToolId, inputTransform = null) {
  if (!aliasId || !targetToolId) {
    throw new Error('Cannot register alias: must provide aliasId and targetToolId');
  }
  aliases.set(aliasId, { targetToolId, inputTransform });
  log.info(`✓ Registered alias: "${aliasId}" → "${targetToolId}"`);
}

/**
 * Register multiple tools at once
 * @param {Array} toolList - Array of tools
 */
export function registerAll(toolList) {
  for (const tool of toolList) {
    register(tool);
  }
  log.info(`Registry now has ${tools.size} tools.`);
}

/**
 * Get a tool by its id (resolves aliases to wrapped tool)
 * @param {string} toolId
 * @returns {object|null} The tool or null
 */
export function getTool(toolId) {
  if (tools.has(toolId)) {
    return tools.get(toolId);
  }
  if (aliases.has(toolId)) {
    const { targetToolId, inputTransform } = aliases.get(toolId);
    const targetTool = tools.get(targetToolId);
    if (!targetTool) {
      log.warn(`Alias target "${targetToolId}" for "${toolId}" not found in registry.`);
      return null;
    }
    return {
      ...targetTool,
      id: toolId,
      name: `${targetTool.name} (via ${toolId})`,
      execute: async (input = {}) => {
        const transformed = typeof inputTransform === 'function' ? inputTransform(input) : input;
        return targetTool.execute(transformed);
      },
      describe: () => {
        const desc = targetTool.describe();
        return {
          ...desc,
          id: toolId,
          isAlias: true,
          targetToolId,
        };
      },
    };
  }

  log.warn(`Tool "${toolId}" not found in registry.`);
  return null;
}

/**
 * Invoke a tool by its id with the given input
 * @param {string} toolId - The tool's unique identifier (or alias)
 * @param {object} input - Input data for the tool
 * @returns {object} Standardized Result object
 */
export async function invoke(toolId, input = {}) {
  let targetId = toolId;
  let finalInput = input;

  if (aliases.has(toolId)) {
    const { targetToolId, inputTransform } = aliases.get(toolId);
    targetId = targetToolId;
    finalInput = typeof inputTransform === 'function' ? inputTransform(input) : input;
    log.info(`Forwarding legacy alias "${toolId}" → "${targetId}"`);
  }

  const tool = tools.get(targetId);
  
  if (!tool) {
    log.error('TOOL_NOT_FOUND', `Cannot invoke "${toolId}": not registered`, {
      available: Array.from(tools.keys()),
      aliases: Array.from(aliases.keys()),
    });
    return {
      success: false,
      data: null,
      error: {
        code: 'TOOL_NOT_FOUND',
        message: `Tool "${toolId}" is not registered. Available tools: ${Array.from(tools.keys()).join(', ')}`,
      },
      meta: { toolId, executionTime: 0, timestamp: Date.now() },
    };
  }

  log.info(`Invoking tool: ${tool.name} (${targetId})`);
  try {
    return await tool.execute(finalInput);
  } catch (err) {
    log.error('INVOCATION_ERROR', `Failed invoking ${toolId}: ${err.message}`, { stack: err.stack });
    return {
      success: false,
      data: null,
      error: {
        code: 'EXECUTION_ERROR',
        message: err.message || 'Tool execution threw an unexpected error',
      },
      meta: { toolId, executionTime: 0, timestamp: Date.now() },
    };
  }
}

/**
 * List all registered tools (metadata only)
 * @param {string} [category] - Optional category filter
 * @returns {Array} Array of tool descriptions
 */
export function listTools(category = null) {
  const all = Array.from(tools.values()).map(t => t.describe());
  if (category) {
    return all.filter(t => t.category === category);
  }
  return all;
}

/**
 * Check if a tool or alias is registered
 * @param {string} toolId
 * @returns {boolean}
 */
export function hasTool(toolId) {
  return tools.has(toolId) || aliases.has(toolId);
}

/**
 * Get the count of registered primary tools
 * @returns {number}
 */
export function getToolCount() {
  return tools.size;
}

/**
 * Unregister a tool or alias (useful for testing)
 * @param {string} toolId
 */
export function unregister(toolId) {
  if (tools.has(toolId)) {
    tools.delete(toolId);
    log.info(`Unregistered tool: ${toolId}`);
  }
  if (aliases.has(toolId)) {
    aliases.delete(toolId);
    log.info(`Unregistered alias: ${toolId}`);
  }
}

/**
 * Clear all registered tools and aliases (useful for testing)
 */
export function clearRegistry() {
  tools.clear();
  aliases.clear();
  log.info('Registry cleared.');
}

/**
 * Get a summary of all tools for the Planner/LLM
 * Returns a compact description of what's available
 */
export function getToolSummary() {
  const categories = {};
  for (const tool of tools.values()) {
    const cat = tool.category || 'uncategorized';
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push({
      id: tool.id,
      name: tool.name,
      description: tool.description,
    });
  }
  return categories;
}

// Export as a namespace object too
export const registry = {
  register,
  registerAlias,
  registerAll,
  getTool,
  invoke,
  listTools,
  hasTool,
  getToolCount,
  unregister,
  clearRegistry,
  getToolSummary,
};

export default registry;
