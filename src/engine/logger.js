/**
 * FinPilot AI — Centralized Logger
 * 
 * Every module in the system uses this logger. It provides:
 * - Contextual logging (which tool, which operation)
 * - Execution timing
 * - Error tracking with codes
 * - Log history for debugging
 * 
 * Usage:
 *   import { createLogger } from '../engine/logger';
 *   const log = createLogger('TaxPlanner');
 *   log.info('Starting tax calculation', { regime: 'new' });
 *   log.error('INVALID_INPUT', 'Income must be positive', { income: -5000 });
 */

// ─── Log Levels ───
const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  FATAL: 4,
};

const LEVEL_LABELS = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'];

const LEVEL_COLORS = {
  DEBUG: '\x1b[36m',  // Cyan
  INFO: '\x1b[32m',   // Green
  WARN: '\x1b[33m',   // Yellow
  ERROR: '\x1b[31m',  // Red
  FATAL: '\x1b[35m',  // Magenta
};
const RESET = '\x1b[0m';

// ─── Global Log Store ───
const logStore = [];
const MAX_LOG_STORE = 1000;

// Global minimum log level (can be changed at runtime)
let globalMinLevel = LOG_LEVELS.DEBUG;

/**
 * Set the global minimum log level
 * @param {'DEBUG'|'INFO'|'WARN'|'ERROR'|'FATAL'} level
 */
export function setLogLevel(level) {
  if (LOG_LEVELS[level] !== undefined) {
    globalMinLevel = LOG_LEVELS[level];
  }
}

/**
 * Get all stored log entries (for debugging UI or export)
 * @param {object} filter - Optional filter { module, level, since }
 * @returns {Array} Filtered log entries
 */
export function getLogHistory(filter = {}) {
  let logs = [...logStore];
  if (filter.module) {
    logs = logs.filter(l => l.module === filter.module);
  }
  if (filter.level) {
    const minLevel = LOG_LEVELS[filter.level] || 0;
    logs = logs.filter(l => LOG_LEVELS[l.level] >= minLevel);
  }
  if (filter.since) {
    logs = logs.filter(l => l.timestamp >= filter.since);
  }
  return logs;
}

/**
 * Clear the log store
 */
export function clearLogHistory() {
  logStore.length = 0;
}

/**
 * Create a scoped logger for a specific module
 * @param {string} moduleName - Name of the module (e.g., 'TaxPlanner', 'Orchestrator')
 * @returns {object} Logger with debug/info/warn/error/fatal/time methods
 */
export function createLogger(moduleName) {
  function log(level, message, data = null) {
    if (LOG_LEVELS[level] < globalMinLevel) return;

    const entry = {
      timestamp: Date.now(),
      isoTime: new Date().toISOString(),
      module: moduleName,
      level,
      message,
      data: data || undefined,
    };

    // Store in memory
    logStore.push(entry);
    if (logStore.length > MAX_LOG_STORE) {
      logStore.shift(); // Keep bounded
    }

    // Console output
    const color = LEVEL_COLORS[level] || '';
    const prefix = `${color}[${level}]${RESET} [${moduleName}]`;
    
    if (data) {
      console.log(`${prefix} ${message}`, data);
    } else {
      console.log(`${prefix} ${message}`);
    }
  }

  /**
   * Create a timer for measuring execution duration
   * @param {string} operationName - What is being timed
   * @returns {Function} Call the returned function to stop the timer and log duration
   */
  function time(operationName) {
    const start = performance.now();
    log('DEBUG', `⏱ Starting: ${operationName}`);
    
    return (extraData = null) => {
      const duration = Math.round((performance.now() - start) * 100) / 100;
      log('INFO', `⏱ Completed: ${operationName} (${duration}ms)`, {
        duration,
        operation: operationName,
        ...extraData,
      });
      return duration;
    };
  }

  return {
    debug: (msg, data) => log('DEBUG', msg, data),
    info: (msg, data) => log('INFO', msg, data),
    warn: (msg, data) => log('WARN', msg, data),
    error: (code, msg, data) => log('ERROR', `[${code}] ${msg}`, data),
    fatal: (code, msg, data) => log('FATAL', `[${code}] ${msg}`, data),
    time,
  };
}

export default { createLogger, setLogLevel, getLogHistory, clearLogHistory };
