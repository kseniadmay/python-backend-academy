/**
 * Синхронная предрегистрация ленивых модулей для автономного --standalone IIFE и Node VM-тестов.
 * Не включается в тонкий App Shell (index.js).
 */
import { preloadLazyInterviewClickHandlersSync } from './events/click_main.js';
import { INTERVIEW_LAZY_CLICK_HANDLERS } from './events/lazy_interview_events.js';
import * as interviewSuite from './views/lazy_interview_suite.js';
import * as learningSuite from './views/lazy_learning_views.js';
import { preloadLazyModalsSync } from './views/lazy_modals.js';
import * as modalsSuite from './views/lazy_modals_suite.js';
import * as secondarySuite from './views/lazy_secondary_views.js';
import { preloadLazyViewBundlesSync } from './views/lazy_views.js';

preloadLazyViewBundlesSync({
  interview: interviewSuite,
  secondary: secondarySuite,
  learning: learningSuite,
});
preloadLazyModalsSync(modalsSuite);
preloadLazyInterviewClickHandlersSync(INTERVIEW_LAZY_CLICK_HANDLERS);
