// @ts-check
/**
 * Единая точка доступа к предзагруженным объектам треков (SSOT-мост для Фаз C и D).
 */

function makeEmptyTrack() {
  return { units: [], notes: {}, decks: {}, unitTests: {}, _loaded: false };
}

/** @type {Record<string, any>} */
const rawTracks = (/** @type {any} */ (globalThis).__TRACKS_DATA__) || {};

export const HR_MASTERY = rawTracks.HR_MASTERY || makeEmptyTrack();
export const PY_MASTERY = rawTracks.PY_MASTERY || makeEmptyTrack();
export const WEB_MASTERY = rawTracks.WEB_MASTERY || makeEmptyTrack();
export const BACKEND_MASTERY = rawTracks.BACKEND_MASTERY || makeEmptyTrack();
export const ALGO_MASTERY = rawTracks.ALGO_MASTERY || makeEmptyTrack();
export const DB_MASTERY = rawTracks.DB_MASTERY || makeEmptyTrack();
export const ARCH_MASTERY = rawTracks.ARCH_MASTERY || makeEmptyTrack();
export const INFRA_MASTERY = rawTracks.INFRA_MASTERY || makeEmptyTrack();
export const EXTRA_LESSONS = rawTracks.EXTRA_LESSONS || {};
