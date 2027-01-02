import type {
  BrythonRuntime,
  DiagnosticQuestionObj,
  IdeTaskObj,
  LessonObj,
  PyodideRuntime,
  TrackCatalog,
  TrackData,
  TrackManifest,
} from './types.d.ts';

declare global {
  var __ACADEMY_APP_BOOTED__: boolean | undefined;
  var __TRACKS_CATALOG__: TrackCatalog | undefined;
  var __TRACKS_MANIFEST__: TrackManifest | undefined;
  var __TRACKS_MODE__: 'thin' | 'standalone' | undefined;
  var __bootRevealFallback: ReturnType<typeof setTimeout> | null | undefined;

  interface Window {
    __TRACKS_DATA__?: Record<string, TrackData | Record<string, LessonObj>>;
    __TRACKS_MODE__?: 'thin' | 'standalone';
    __TRACKS_MANIFEST__?: TrackManifest;
    __TRACKS_CATALOG__?: TrackCatalog;
    __CURRICULUM_META__?: Record<string, unknown>;
    __LAZY_CHUNKS_DATA__?: Record<string, Record<string, unknown>>;
    __IDE_TASKS_BUNDLE__?: IdeTaskObj[];
    __ACADEMY_APP_BOOTED__?: boolean;
    __BRYTHON__?: BrythonRuntime;
    brython?: (opts?: Record<string, unknown> | number) => void;
    loadPyodide?: (opts?: { indexURL?: string }) => Promise<PyodideRuntime>;
    isAcademySnowEnabled?: () => boolean;
    toggleAcademySnow?: () => boolean;
    webkitAudioContext?: typeof AudioContext;
    __ACADEMY_PUBLIC_API__?: Record<string, unknown>;
    __PBA_STATE__?: unknown;
    __PBA_BRIDGE_INSTALLED__?: boolean;
    __pbaState?: unknown;
    pba_result_bridge?: Record<string, unknown>;
    ACADEMY_SYNC_ENDPOINT?: string;
    [key: string]: unknown;
  }

  interface Document {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  }

  interface Element {
    value?: string;
    checked?: boolean;
    disabled?: boolean;
    title?: string;
    innerText?: string;
    offsetWidth?: number;
    offsetHeight?: number;
    isContentEditable?: boolean;
    selectionStart?: number | null;
    selectionEnd?: number | null;
    readonly style: CSSStyleDeclaration;
    click(): void;
    onclick: ((this: GlobalEventHandlers, ev: MouseEvent) => unknown) | null;
    focus(opts?: FocusOptions): void;
    blur(): void;
    setSelectionRange?(start: number | null, end: number | null, direction?: 'forward' | 'backward' | 'none'): void;
    __lastHtml?: string;
    __popBound?: boolean;
    __lastThermoStyleKey?: string;
    _sparksTriggered?: boolean;
    _skipSparksInAward?: boolean;
    files?: FileList | null;
  }

  interface HTMLElement {
    value?: string;
    checked?: boolean;
    disabled?: boolean;
    width?: number;
    height?: number;
    selectionStart?: number | null;
    selectionEnd?: number | null;
    setSelectionRange?(start: number | null, end: number | null, direction?: 'forward' | 'backward' | 'none'): void;
    getContext?(contextId: '2d', options?: CanvasRenderingContext2DSettings): CanvasRenderingContext2D | null;
    __lastHtml?: string;
    __popBound?: boolean;
    __lastThermoStyleKey?: string;
    _sparksTriggered?: boolean;
    _skipSparksInAward?: boolean;
    files?: FileList | null;
  }

  interface EventTarget {
    id?: string;
    value?: string;
    result?: string | ArrayBuffer | null;
    scrollTop?: number;
    classList?: DOMTokenList;
    files?: FileList | null;
    tagName?: string;
    closest?(selector: string): Element | null;
    getAttribute?(name: string): string | null;
  }

  interface Event {
    touches?: TouchList;
    changedTouches?: TouchList;
    clientX?: number;
    clientY?: number;
  }

  interface Error {
    status?: number;
    code?: string;
  }

  var loadPyodide: ((opts?: { indexURL?: string }) => Promise<PyodideRuntime>) | undefined;
  var DIAGNOSTIC_CORE_POOL: DiagnosticQuestionObj[] | undefined;
  var DIAGNOSTIC_ADV_POOL: DiagnosticQuestionObj[] | undefined;
}
