import { ToolLoopAgent, isStepCount, type LanguageModel } from 'ai';
import { applyPatchTool, auditWcagTool, scanSecretsTool } from './mcpTools.js';

export const MAX_AGENT_STEPS = 15;

export const TOOL_APPROVAL_POLICY = {
  applyPatch: 'user-approval',
} as const;

export const qaTools = {
  scanSecrets: scanSecretsTool,
  auditWcag: auditWcagTool,
  applyPatch: applyPatchTool,
};

/**
 * Bounded Autonomous QA Agent (Lab 6 Slide 14 & Slide 27):
 * - Bounded execution via stopWhen: isStepCount(15) (zero runaway loops)
 * - Human-in-the-Loop approval gate on mutating applyPatchTool (needsApproval: true)
 */
export function createQaAgent(model: LanguageModel) {
  return new ToolLoopAgent({
    id: 'web-dev-qa-agent',
    model,
    instructions:
      'Autonomously audit project files for WCAG 2.2 AA violations and secret leaks. ' +
      'Never apply file patches without explicit developer approval.',
    tools: qaTools,
    stopWhen: isStepCount(MAX_AGENT_STEPS),
  });
}
