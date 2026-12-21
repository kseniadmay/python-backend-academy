/**
 * Автономная точка входа SPA (--standalone и Node VM-тесты).
 * Сначала синхронно регистрирует все ленивые модули, затем запускает index.js.
 */
import './standalone_preload.js';
import './index.js';
