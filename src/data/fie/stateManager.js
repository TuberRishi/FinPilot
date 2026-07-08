/**
 * FinPilot AI — State Manager
 * Tracks multi-turn conversation state per workflow session.
 * Enables progressive information collection and workflow resumption.
 */

/**
 * Create a new workflow state
 * @param {string} workflowId - e.g. 'goal-planning', 'investment-simulation'
 * @param {string} intent - detected intent
 * @param {object} extractedData - data extracted from the initial query
 * @returns {object} Fresh workflow state
 */
export function createWorkflowState(workflowId, intent, extractedData = {}) {
  return {
    id: `ws-${Date.now()}`,
    workflowId,
    intent,
    status: 'collecting',  // collecting | executing | complete | error
    collectedData: { ...extractedData },
    missingFields: [],
    currentQuestion: null,
    questionQueue: [],
    executionPlan: [],
    executionResults: {},
    report: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

/**
 * Set which fields are missing and build the question queue
 * @param {object} state - Current state
 * @param {string[]} missingFields - Fields that need to be collected
 * @param {object} fieldMetadata - Metadata for each field (label, type, etc.)
 * @returns {object} Updated state
 */
export function setMissingFields(state, missingFields, fieldMetadata) {
  const questionQueue = missingFields.map(field => ({
    field,
    ...(fieldMetadata[field] || { label: field, type: 'number' }),
    answered: false,
  }));

  return {
    ...state,
    status: missingFields.length > 0 ? 'collecting' : 'ready',
    missingFields,
    questionQueue,
    currentQuestion: questionQueue.length > 0 ? questionQueue[0] : null,
    updatedAt: Date.now(),
  };
}

/**
 * Record a user's answer and advance to the next question
 * @param {object} state - Current state
 * @param {string} field - The field being answered
 * @param {*} value - The answer value
 * @returns {object} Updated state with answer recorded
 */
export function recordAnswer(state, field, value) {
  const updatedCollected = {
    ...state.collectedData,
    [field]: value,
  };

  const updatedMissing = state.missingFields.filter(f => f !== field);

  const updatedQueue = state.questionQueue.map(q =>
    q.field === field ? { ...q, answered: true } : q
  );

  const nextUnanswered = updatedQueue.find(q => !q.answered);

  return {
    ...state,
    collectedData: updatedCollected,
    missingFields: updatedMissing,
    questionQueue: updatedQueue,
    currentQuestion: nextUnanswered || null,
    status: updatedMissing.length === 0 ? 'ready' : 'collecting',
    updatedAt: Date.now(),
  };
}

/**
 * Transition state to executing
 */
export function startExecution(state, executionPlan) {
  return {
    ...state,
    status: 'executing',
    executionPlan,
    updatedAt: Date.now(),
  };
}

/**
 * Record a module's execution result
 */
export function recordModuleResult(state, moduleName, result) {
  return {
    ...state,
    executionResults: {
      ...state.executionResults,
      [moduleName]: result,
    },
    updatedAt: Date.now(),
  };
}

/**
 * Mark workflow as complete with the final report
 */
export function completeWorkflow(state, report) {
  return {
    ...state,
    status: 'complete',
    report,
    updatedAt: Date.now(),
  };
}

/**
 * Mark workflow as errored
 */
export function errorWorkflow(state, error) {
  return {
    ...state,
    status: 'error',
    error: error.message || String(error),
    updatedAt: Date.now(),
  };
}

/**
 * Check if all required data is collected
 */
export function isDataComplete(state) {
  return state.missingFields.length === 0;
}

/**
 * Get a summary of collection progress
 */
export function getCollectionProgress(state) {
  const total = state.questionQueue.length;
  const answered = state.questionQueue.filter(q => q.answered).length;
  return {
    total,
    answered,
    remaining: total - answered,
    percentage: total > 0 ? Math.round((answered / total) * 100) : 100,
  };
}
