// @ts-check
/**
 * Единая точка доступа к предзагруженным объектам треков (SSOT-мост для Фаз C и D).
 */

const EMPTY_TRACK = { units: [], notes: {}, decks: {}, unitTests: {} };

/** @type {Record<string, any>} */
const rawTracks = (/** @type {any} */ (globalThis).__TRACKS_DATA__) || {};

export const HR_MASTERY = rawTracks.HR_MASTERY || EMPTY_TRACK;
export const PY_MASTERY = rawTracks.PY_MASTERY || EMPTY_TRACK;
export const WEB_MASTERY = rawTracks.WEB_MASTERY || EMPTY_TRACK;
export const BACKEND_MASTERY = rawTracks.BACKEND_MASTERY || EMPTY_TRACK;
export const ALGO_MASTERY = rawTracks.ALGO_MASTERY || EMPTY_TRACK;
export const DB_MASTERY = rawTracks.DB_MASTERY || EMPTY_TRACK;
export const ARCH_MASTERY = rawTracks.ARCH_MASTERY || EMPTY_TRACK;
export const INFRA_MASTERY = rawTracks.INFRA_MASTERY || EMPTY_TRACK;
export const EXTRA_LESSONS = rawTracks.EXTRA_LESSONS || {};
