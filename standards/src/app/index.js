/**
 * Главная точка входа SPA Python Backend Academy (ES Modules + esbuild).
 */

import { init_core_persistence_0, init_core_persistence_1 } from './core/persistence.js';
import { installPublicBridge } from './core/public_bridge.js';
import { init_core_py_runtime_0 } from './core/py_runtime.js';
import { installGlobalErrorHandlers } from './core/safe_runtime.js';
import { init_core_sync_0, init_core_sync_1 } from './core/sync.js';
import { init_core_theme_0, init_core_theme_1 } from './core/theme.js';
import { init_domain_echelons_0, init_domain_echelons_1 } from './domain/echelons.js';
import { init_domain_tech_interview_srs_0, init_domain_tech_interview_srs_1 } from './domain/tech_interview_srs.js';
import { init_domain_tracks_0 } from './domain/tracks.js';
import {
  init_events_boot_0,
  init_events_boot_1,
  init_events_boot_2,
  init_events_boot_3,
  init_events_boot_4,
  init_events_boot_5,
  init_events_boot_6,
  init_events_boot_7,
  init_events_boot_8,
} from './events/boot.js';
import { init_events_click_main_0 } from './events/click_main.js';
import {
  init_events_click_modals_0,
  init_events_click_modals_1,
  init_events_click_modals_2,
  init_events_click_modals_3,
  init_events_click_modals_4,
} from './events/click_modals.js';
import { init_events_keyboard_and_input_0 } from './events/keyboard_and_input.js';
import { init_ui_effects_0 } from './ui/effects.js';
import { init_ui_navigation_0 } from './ui/navigation.js';

globalThis.__ACADEMY_APP_BOOTED__ = true;
installGlobalErrorHandlers();
installPublicBridge();
init_events_boot_0();
init_core_theme_0();
init_events_boot_1();
init_core_theme_1();
init_core_py_runtime_0();
init_domain_tracks_0();
init_events_boot_2();
init_events_boot_3();
init_core_sync_0();
init_core_persistence_0();
init_core_persistence_1();
init_core_sync_1();
init_ui_effects_0();
init_domain_echelons_0();
init_domain_echelons_1();
init_events_boot_4();
init_events_boot_5();
init_events_boot_6();
init_events_boot_7();
init_domain_tech_interview_srs_0();
init_domain_tech_interview_srs_1();
init_events_click_modals_0();
init_events_click_modals_1();
init_events_click_modals_2();
init_events_click_modals_3();
init_events_keyboard_and_input_0();
init_ui_navigation_0();
init_events_click_main_0();
init_events_boot_8();
init_events_click_modals_4();
