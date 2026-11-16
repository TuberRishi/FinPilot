/**
 * FinPilot AI — LangChain Tool Bridge
 * 
 * Converts our existing FinPilot ToolRegistry tools into LangChain-compatible
 * DynamicStructuredTool instances. This bridge allows LangGraph agents to
 * discover and invoke our 14 financial modules seamlessly.
 * 
 * Architecture:
 *   FinPilot Tool (baseTool.js) → Bridge → LangChain DynamicStructuredTool → LangGraph Agent
 */

import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import registry from './toolRegistry.js';

// Ensure all tools are registered
import '../tools/index.js';

/**
 * Convert a FinPilot inputSchema field definition to a Zod schema
 * Our tools use: { type: 'number'|'string'|'boolean'|'array', required, min, max, default, description, enum }
 */
function fieldToZod(fieldName, fieldDef) {
  let schema;

  switch (fieldDef.type) {
    case 'number':
      schema = z.number();
      if (fieldDef.min !== undefined) schema = schema.min(fieldDef.min);
      if (fieldDef.max !== undefined) schema = schema.max(fieldDef.max);
      break;
    case 'string':
      schema = z.string();
      if (fieldDef.enum) schema = z.enum(fieldDef.enum);
      break;
    case 'boolean':
      schema = z.boolean();
      break;
    case 'array':
      schema = z.array(z.any());
      break;
    default:
      schema = z.any();
  }

  // Add description
  if (fieldDef.description) {
    schema = schema.describe(fieldDef.description);
  }

  // Handle optional fields with defaults
  if (!fieldDef.required) {
    schema = schema.optional();
    if (fieldDef.default !== undefined) {
      schema = schema.default(fieldDef.default);
    }
  }

  return schema;
}

/**
 * Convert a FinPilot tool's inputSchema to a Zod object schema
 */
function inputSchemaToZod(inputSchema) {
  const shape = {};
  for (const [fieldName, fieldDef] of Object.entries(inputSchema)) {
    shape[fieldName] = fieldToZod(fieldName, fieldDef);
  }
  return z.object(shape);
}

/**
 * Convert a single FinPilot tool to a LangChain DynamicStructuredTool
 */
function convertTool(finpilotTool) {
  const description = finpilotTool.describe();
  const zodSchema = inputSchemaToZod(description.inputSchema);

  return new DynamicStructuredTool({
    name: description.id,
    description: description.description,
    schema: zodSchema,
    func: async (input) => {
      try {
        const result = await registry.invoke(description.id, input);
        if (result && result.success) {
          // Return a JSON string so the LLM can parse and reason over it
          return JSON.stringify(result.data, null, 2);
        } else {
          const errMessage = result?.error?.message || result?.error || 'Tool execution failed';
          return JSON.stringify({ error: errMessage });
        }
      } catch (err) {
        return JSON.stringify({ error: err?.message || 'Tool execution encountered an internal error' });
      }
    },
  });
}

/**
 * Get all FinPilot tools as LangChain tools
 * @returns {DynamicStructuredTool[]}
 */
export function getAllLangChainTools() {
  const finpilotTools = registry.listTools();
  return finpilotTools.map(toolMeta => {
    const tool = registry.getTool(toolMeta.id);
    return convertTool(tool);
  });
}

/**
 * Get a specific LangChain tool by its FinPilot tool ID
 * @param {string} toolId 
 * @returns {DynamicStructuredTool|null}
 */
export function getLangChainTool(toolId) {
  const tool = registry.getTool(toolId);
  if (!tool) return null;
  return convertTool(tool);
}

export default { getAllLangChainTools, getLangChainTool };
