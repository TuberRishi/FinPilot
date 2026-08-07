/**
 * FinPilot AI — Base Tool Interface
 * 
 * Every financial module in the system is wrapped as a "Tool" using this interface.
 * This creates a standardized contract so the Orchestrator can call any tool uniformly.
 * 
 * A Tool has:
 * - id:          Unique identifier (e.g., 'tax-planner')
 * - name:        Human-readable name (e.g., 'Tax Planner')
 * - description: What the tool does (used by the Planner to select tools)
 * - category:    Grouping ('calculation', 'analysis', 'research', 'knowledge')
 * - inputSchema: Describes required and optional inputs with types
 * - execute():   The main function — validates input, runs logic, returns Result
 * 
 * Result Format:
 * {
 *   success: true/false,
 *   data: { ... },                    // The actual output
 *   error: { code, message, details }, // Only if success=false
 *   meta: { toolId, executionTime, timestamp }
 * }
 */

import { createLogger } from './logger.js';

// ─── Error Codes ───
export const ToolErrors = {
  INVALID_INPUT: 'INVALID_INPUT',
  MISSING_FIELD: 'MISSING_FIELD',
  CALCULATION_ERROR: 'CALCULATION_ERROR',
  EXTERNAL_API_ERROR: 'EXTERNAL_API_ERROR',
  DATA_NOT_FOUND: 'DATA_NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  TIMEOUT: 'TIMEOUT',
};

/**
 * Validate input against the tool's schema
 * @param {object} input - The input to validate
 * @param {object} schema - The input schema { fieldName: { type, required, default, min, max, description } }
 * @returns {{ valid: boolean, errors: string[], sanitized: object }}
 */
export function validateInput(input, schema) {
  const errors = [];
  const sanitized = { ...input };

  for (const [field, rules] of Object.entries(schema)) {
    const value = input[field];

    // Check required fields
    if (rules.required && (value === undefined || value === null || value === '')) {
      errors.push(`Missing required field: "${field}" — ${rules.description || field}`);
      continue;
    }

    // Apply defaults for missing optional fields
    if ((value === undefined || value === null) && rules.default !== undefined) {
      sanitized[field] = rules.default;
      continue;
    }

    // Skip further validation if field is absent and not required
    if (value === undefined || value === null) continue;

    // Type checking
    if (rules.type === 'number') {
      const num = Number(value);
      if (isNaN(num)) {
        errors.push(`"${field}" must be a number, got: "${value}"`);
        continue;
      }
      sanitized[field] = num;

      if (rules.min !== undefined && num < rules.min) {
        errors.push(`"${field}" must be at least ${rules.min}, got: ${num}`);
      }
      if (rules.max !== undefined && num > rules.max) {
        errors.push(`"${field}" must be at most ${rules.max}, got: ${num}`);
      }
    }

    if (rules.type === 'string' && typeof value !== 'string') {
      errors.push(`"${field}" must be a string, got: ${typeof value}`);
    }

    if (rules.type === 'boolean' && typeof value !== 'boolean') {
      sanitized[field] = Boolean(value);
    }

    if (rules.type === 'array' && !Array.isArray(value)) {
      errors.push(`"${field}" must be an array, got: ${typeof value}`);
    }

    // Enum validation
    if (rules.enum && !rules.enum.includes(sanitized[field])) {
      errors.push(`"${field}" must be one of: [${rules.enum.join(', ')}], got: "${sanitized[field]}"`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized,
  };
}

/**
 * Create a standardized success result
 */
export function successResult(toolId, data, executionTime) {
  return {
    success: true,
    data,
    error: null,
    meta: {
      toolId,
      executionTime,
      timestamp: Date.now(),
    },
  };
}

/**
 * Create a standardized error result
 */
export function errorResult(toolId, code, message, details = null) {
  return {
    success: false,
    data: null,
    error: {
      code,
      message,
      details,
    },
    meta: {
      toolId,
      executionTime: 0,
      timestamp: Date.now(),
    },
  };
}

/**
 * Create a Tool from a config object
 * Wraps the raw execute function with validation, logging, timing, and error handling.
 * 
 * @param {object} config
 * @param {string} config.id - Unique tool identifier
 * @param {string} config.name - Human-readable name
 * @param {string} config.description - What this tool does
 * @param {string} config.category - 'calculation' | 'analysis' | 'research' | 'knowledge'
 * @param {object} config.inputSchema - Input field definitions
 * @param {Function} config.execute - The actual logic: (sanitizedInput) => data
 * @returns {object} A Tool object with a wrapped execute method
 */
export function createTool(config) {
  const { id, name, description, category, inputSchema, execute: rawExecute } = config;
  const log = createLogger(name);

  if (!id || !name || !rawExecute) {
    throw new Error(`Tool creation failed: id, name, and execute are required. Got id="${id}", name="${name}"`);
  }

  const tool = {
    id,
    name,
    description: description || '',
    category: category || 'calculation',
    inputSchema: inputSchema || {},

    /**
     * Execute the tool with full validation, logging, timing, and error handling
     * @param {object} input - Raw input from the user/orchestrator
     * @returns {object} Standardized Result object
     */
    async execute(input = {}) {
      const endTimer = log.time(`${name}.execute`);

      try {
        // 1. Validate input
        const validation = validateInput(input, inputSchema);
        if (!validation.valid) {
          log.error(ToolErrors.INVALID_INPUT, `Validation failed for ${name}`, { errors: validation.errors });
          return errorResult(id, ToolErrors.INVALID_INPUT, 
            `Input validation failed: ${validation.errors.join('; ')}`,
            { fields: validation.errors }
          );
        }

        log.debug(`Input validated`, { inputFields: Object.keys(validation.sanitized) });

        // 2. Execute the actual logic
        const data = await rawExecute(validation.sanitized, log);

        // 3. Return success
        const duration = endTimer({ success: true });
        return successResult(id, data, duration);

      } catch (err) {
        const duration = endTimer({ success: false, error: err.message });
        log.error(ToolErrors.INTERNAL_ERROR, `${name} execution failed: ${err.message}`, { 
          stack: err.stack,
        });
        return errorResult(id, ToolErrors.INTERNAL_ERROR, 
          `${name} encountered an error: ${err.message}`
        );
      }
    },

    /**
     * Get the tool's metadata (useful for the Planner/LLM)
     */
    describe() {
      return {
        id,
        name,
        description,
        category,
        inputSchema,
      };
    },
  };

  return tool;
}

export default { createTool, validateInput, successResult, errorResult, ToolErrors };
