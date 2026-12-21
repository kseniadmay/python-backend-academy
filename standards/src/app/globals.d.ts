export {};

declare global {
  interface Window {
    __TRACKS_DATA__?: Record<string, any>;
    __TRACKS_MODE__?: 'thin' | 'standalone';
    __TRACKS_MANIFEST__?: {
      version?: string;
      appBundle?: { file: string; sha256: string; bytes: number };
      tracks?: Record<string, { varName: string; file: string; sha256: string; bytes: number }>;
    };
    __TRACKS_CATALOG__?: {
      tracks?: Record<string, any>;
      extraLessonIds?: string[];
    };
    __ACADEMY_APP_BOOTED__?: boolean;
    __BRYTHON__?: any;
    brython?: (opts?: any) => void;
    loadPyodide?: (opts?: any) => Promise<any>;
    isAcademySnowEnabled?: () => boolean;
    toggleAcademySnow?: () => boolean;
    webkitAudioContext?: typeof AudioContext;
    [key: string]: any;
  }

  interface Document {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  }

  interface Element {
    value?: any;
    checked?: boolean;
    disabled?: boolean;
    title?: string;
    innerText?: string;
    offsetWidth?: number;
    offsetHeight?: number;
    isContentEditable?: boolean;
    selectionStart?: number;
    selectionEnd?: number;
    style?: CSSStyleDeclaration;
    click?: () => void;
    onclick?: ((ev: any) => any) | null;
    focus?: (opts?: FocusOptions) => void;
    blur?: () => void;
    setSelectionRange?: (start: number, end: number) => void;
    __lastHtml?: string;
    __popBound?: boolean;
    __lastThermoStyleKey?: string;
    _sparksTriggered?: boolean;
  }

  interface HTMLElement {
    value?: any;
    checked?: boolean;
    disabled?: boolean;
    width?: number;
    height?: number;
    selectionStart?: number;
    selectionEnd?: number;
    setSelectionRange?: (start: number, end: number) => void;
    getContext?: (contextId: string, options?: any) => any;
    __lastHtml?: string;
    __popBound?: boolean;
    __lastThermoStyleKey?: string;
    _sparksTriggered?: boolean;
  }

  interface EventTarget {
    id?: string;
    value?: any;
    result?: any;
    scrollTop?: number;
    classList?: DOMTokenList;
    closest?: (selector: string) => Element | null;
    getAttribute?: (name: string) => string | null;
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

  var loadPyodide: ((opts?: any) => Promise<any>) | undefined;
  var DIAGNOSTIC_CORE_POOL: any[] | undefined;
  var DIAGNOSTIC_ADV_POOL: any[] | undefined;
}
