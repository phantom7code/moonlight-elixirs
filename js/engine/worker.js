/**
 * Moonlight Elixirs — Background Solver & Level Generator Web Worker
 * Offloads A* solving, shuffling, and board verification off the main UI thread.
 */

import {
  generateCampaignLevel,
  generateDailyLevel,
  generateZenLevel,
  safeShuffleState,
} from './generator.js';
import { findHintMove } from './solver.js';

self.onmessage = (event) => {
  const { id, type, payload } = event.data || {};
  try {
    let result = null;
    if (type === 'hint') {
      result = findHintMove(payload.state);
    } else if (type === 'shuffle') {
      result = safeShuffleState(payload.state);
    } else if (type === 'campaign') {
      result = generateCampaignLevel(payload.levelNum, payload.options);
    } else if (type === 'zen') {
      result = generateZenLevel(payload.difficulty, payload.sessionSeed, payload.pureClassic);
    } else if (type === 'daily') {
      result = generateDailyLevel(payload.dateKey, payload.pureClassic);
    } else {
      throw new Error(`Unknown worker task: ${type}`);
    }
    self.postMessage({ id, ok: true, result });
  } catch (err) {
    self.postMessage({ id, ok: false, error: err && err.message ? err.message : String(err) });
  }
};
