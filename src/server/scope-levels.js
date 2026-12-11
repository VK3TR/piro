'use strict';

// RF waterfall colours (v178). The client colours the RF waterfall with
// Google's Turbo map from 0 up to S9, then red, orange, yellow and white at
// S9+60 dB (src/client/scope.js). The radio's scope samples aren't
// calibrated in S-units, so the raw sample values at S9 and at S9+60 are
// settings: SCOPE_S9_LEVEL and SCOPE_TOP_LEVEL. The defaults assume the
// IC-7300's samples run 0 to 160 at about 1 dB a step. Not yet checked
// against a real signal.

const DEFAULT_SCOPE_LEVELS = Object.freeze({ s9: 100, top: 160 });

/**
 * Reads SCOPE_S9_LEVEL and SCOPE_TOP_LEVEL. Each is a whole number from 1
 * to 255, and the top must be above S9; a bad value warns and uses the
 * default.
 * @param {Record<string, string|undefined>} env
 * @param {(msg: string) => void} [warn]
 * @returns {{s9: number, top: number}}
 */
function parseScopeLevels(env, warn = console.warn) {
  const read = (name, fallback) => {
    const raw = (env[name] || '').trim();
    if (!raw) return fallback;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 1 || n > 255) {
      warn(`${name}="${raw}" is not a whole number from 1 to 255; using ${fallback}.`);
      return fallback;
    }
    return n;
  };
  const s9 = read('SCOPE_S9_LEVEL', DEFAULT_SCOPE_LEVELS.s9);
  const top = read('SCOPE_TOP_LEVEL', DEFAULT_SCOPE_LEVELS.top);
  if (top <= s9) {
    warn(`SCOPE_TOP_LEVEL (${top}) must be above SCOPE_S9_LEVEL (${s9}); using ${DEFAULT_SCOPE_LEVELS.s9} and ${DEFAULT_SCOPE_LEVELS.top}.`);
    return { ...DEFAULT_SCOPE_LEVELS };
  }
  return { s9, top };
}

module.exports = { DEFAULT_SCOPE_LEVELS, parseScopeLevels };
