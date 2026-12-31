/**
 * Верхнеуровневый диспетчер комнаты техсобеседования (слой V4: без циклов).
 */

import { sessionViewState } from '../core/store.js';
import { loadTechInterviewState } from '../domain/tech_interview_srs.js';
import { renderTechInterviewCardsHTML, renderTechInterviewLessonHTML } from './tech_interview_lesson_view.js';
import { renderTechInterviewPathHTML } from './tech_interview_path_view.js';
import { renderTechInterviewTasksHTML } from './tech_interview_tasks_view.js';
import { renderTechInterviewSrsHTML } from './tech_interview_view.js';

export function renderTechInterviewRoomHTML() {
  const ti = sessionViewState.techInterview || loadTechInterviewState();
  const subView =
    ti.subView === 'lesson' || ti.subView === 'cards' || ti.subView === 'tasks' || ti.subView === 'srs'
      ? ti.subView
      : 'path';

  if (subView === 'lesson') {
    return `<div class="ti-room-shell">${renderTechInterviewLessonHTML()}</div>`;
  }

  if (subView === 'cards') {
    return `<div class="ti-room-shell">${renderTechInterviewCardsHTML()}</div>`;
  }

  if (subView === 'tasks') {
    return `<div class="ti-room-shell">${renderTechInterviewTasksHTML()}</div>`;
  }

  if (subView === 'srs') {
    return `<div class="ti-room-shell">${renderTechInterviewSrsHTML()}</div>`;
  }

  return `<div class="ti-room-shell">${renderTechInterviewPathHTML()}</div>`;
}
