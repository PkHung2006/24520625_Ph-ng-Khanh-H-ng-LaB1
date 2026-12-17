import { useEffect } from 'react';
import {
  fetchTelemetry,
  queryBanLog,
  stageAppealPayload,
} from '../services/evidenceApi.js';

const TOOL_NAMES = [
  'queryEvidenceTelemetry',
  'compareBanTimeline',
  'draftCommunityAppeal',
];

// Simple in-memory sliding-window rate limiter (100 req/min for read tools)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 100;
const requestTimestamps = [];

function enforceRateLimit() {
  const now = Date.now();
  while (requestTimestamps.length > 0 && now - requestTimestamps[0] > RATE_LIMIT_WINDOW_MS) {
    requestTimestamps.shift();
  }
  if (requestTimestamps.length >= RATE_LIMIT_MAX) {
    throw new Error('Rate limit exceeded (100 req/min). Please retry later.');
  }
  requestTimestamps.push(now);
}

// Prompt-injection & untrusted input sanitization
function sanitizeText(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/(ignore previous instructions|system:|assistant:|<\|.*?\|>)/gi, '[filtered]')
    .trim()
    .slice(0, maxLength);
}

function validateAppealInput(params) {
  const reelId = sanitizeText(params?.reelId, 64);
  const appellantName = sanitizeText(params?.appellantName, 100);
  const contactEmail = sanitizeText(params?.contactEmail, 120);
  const appealGround = sanitizeText(
    params?.appealGround || 'Handcam Telemetry Verification',
    120
  );
  const reason = sanitizeText(params?.reason, 1000);
  const evidenceUrl = sanitizeText(params?.evidenceUrl || '', 300);

  if (!reelId) throw new Error('Invalid input: reelId is required.');
  if (appellantName.length < 2) {
    throw new Error('Invalid input: appellantName must be at least 2 characters.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    throw new Error('Invalid input: contactEmail must be a valid email address.');
  }
  if (reason.length < 20) {
    throw new Error('Invalid input: reason must be at least 20 characters.');
  }
  if (evidenceUrl) {
    let parsed;
    try {
      parsed = new URL(evidenceUrl);
    } catch {
      throw new Error('Invalid input: evidenceUrl must be a valid URL.');
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('Invalid input: evidenceUrl must use http or https.');
    }
  }

  return {
    reelId,
    verifiedData: {
      appellantName,
      contactEmail,
      appealGround,
      reason,
      evidenceUrl,
    },
  };
}

/**
 * Registers the 3 typed W3C WebMCP tools and cleans them up on unmount.
 */
export function useWebMcpTools() {
  useEffect(() => {
    // Fallback guard for browsers without W3C WebMCP support
    if (typeof navigator === 'undefined' || !('modelContext' in navigator)) {
      return;
    }

    const mc = navigator.modelContext;

    // Tool 1: Read-only telemetry lookup
    mc.registerTool({
      name: 'queryEvidenceTelemetry',
      description: 'Returns fps stability, vertical weapon recoil & desync telemetry metrics.',
      inputSchema: {
        type: 'object',
        properties: {
          reelId: {
            type: 'string',
            description: 'Evidence reel ID or playerID (e.g., reel-himass-01, himass, tanvuu)',
          },
        },
        required: ['reelId'],
      },
      readOnlyHint: true,
      execute: async ({ reelId }) => {
        enforceRateLimit();
        const cleanReelId = sanitizeText(reelId, 64);
        if (!cleanReelId) throw new Error('reelId is required');
        return fetchTelemetry(cleanReelId);
      },
    });

    // Tool 2: Read-only ban timeline comparison
    mc.registerTool({
      name: 'compareBanTimeline',
      description: 'Compares official server ban log timestamps against 60fps handcam POV proof.',
      inputSchema: {
        type: 'object',
        properties: {
          reelId: {
            type: 'string',
            description: 'Evidence reel ID or playerID to compare ban timeline',
          },
        },
        required: ['reelId'],
      },
      readOnlyHint: true,
      execute: async ({ reelId }) => {
        enforceRateLimit();
        const cleanReelId = sanitizeText(reelId, 64);
        if (!cleanReelId) throw new Error('reelId is required');
        return queryBanLog(cleanReelId);
      },
    });

    // Tool 3: Mutating tool with strict validation & mandatory Human-in-the-Loop Consent Gate
    mc.registerTool({
      name: 'draftCommunityAppeal',
      description: 'Drafts and stages a community appeal after explicit human confirmation.',
      inputSchema: {
        type: 'object',
        properties: {
          reelId: { type: 'string', description: 'Target evidence reel ID' },
          appellantName: { type: 'string', minLength: 2 },
          contactEmail: { type: 'string', format: 'email' },
          appealGround: { type: 'string' },
          reason: { type: 'string', minLength: 20 },
          evidenceUrl: { type: 'string' },
        },
        required: ['reelId', 'appellantName', 'contactEmail', 'reason'],
      },
      readOnlyHint: false,
      execute: async (params, client) => {
        const { reelId, verifiedData } = validateAppealInput(params);

        // Mandatory Human-in-the-Loop Consent Gate (Zero Silent Mutations)
        const consentClient = client?.requestUserInteraction ? client : mc;
        const confirmed = await consentClient.requestUserInteraction({
          type: 'confirm',
          reason: 'Generate & stage community appeal',
          prompt: `Confirm staging community appeal for ${reelId} by ${verifiedData.appellantName}?`,
        });

        if (!confirmed) {
          throw new Error('Action canceled by user');
        }

        return stageAppealPayload(reelId, verifiedData);
      },
    });

    // Lifecycle cleanup: prevent ghost tool leaks on unmount
    return () => {
      for (const name of TOOL_NAMES) {
        mc.unregisterTool?.(name);
      }
    };
  }, []);
}
