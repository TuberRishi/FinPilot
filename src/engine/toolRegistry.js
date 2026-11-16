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
 * Get a tool by its id
 * @param {string} toolId
 * @returns {object|null} The tool or null
 */
export function getTool(toolId) {
  const tool = tools.get(toolId);
  if (!tool) {
    log.warn(`Tool "${toolId}" not found in registry.`);
    return null;
  }
  return tool;
}

/**
 * Invoke a tool by its id with the given input
 * @param {string} toolId - The tool's unique identifier
 * @param {object} input - Input data for the tool
 * @returns {object} Standardized Result object
 */
export async function invoke(toolId, input = {}) {
  const tool = tools.get(toolId);
  
  if (!tool) {
    log.error('TOOL_NOT_FOUND', `Cannot invoke "${toolId}": not registered`, {
      available: Array.from(tools.keys()),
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

  log.info(`Invoking tool: ${tool.name} (${toolId})`);
  try {
    return await tool.execute(input);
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
 * Check if a tool is registered
 * @param {string} toolId
 * @returns {boolean}
 */
export function hasTool(toolId) {
  return tools.has(toolId);
}

/**
 * Get the count of registered tools
 * @returns {number}
 */
export function getToolCount() {
  return tools.size;
}

/**
 * Unregister a tool (useful for testing)
 * @param {string} toolId
 */
export function unregister(toolId) {
  if (tools.has(toolId)) {
    tools.delete(toolId);
    log.info(`Unregistered tool: ${toolId}`);
  }
}

/**
 * Clear all registered tools (useful for testing)
 */
export function clearRegistry() {
  tools.clear();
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
