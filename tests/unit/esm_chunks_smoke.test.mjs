import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const TRACKS_DIR = path.join(ROOT, 'data', 'content', 'tracks');
const MANIFEST_PATH = path.join(TRACKS_DIR, 'manifest.json');
const SW_PATH = path.join(ROOT, 'sw.js');

describe('ESM code-splitting и PWA офлайн-целостность', () => {
  it('manifest.json содержит валидный appBundle.startupFiles и все файлы существуют на диске', () => {
    assert.ok(fs.existsSync(MANIFEST_PATH), 'manifest.json отсутствует');
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
    const startupFiles = manifest?.appBundle?.startupFiles;
    assert.ok(Array.isArray(startupFiles) && startupFiles.length > 0, 'appBundle.startupFiles пуст');

    for (const rel of startupFiles) {
      assert.equal(typeof rel, 'string');
      const fullPath = path.join(TRACKS_DIR, rel.replace(/^\/+/, ''));
      assert.ok(fs.existsSync(fullPath), `Отсутствует startup-файл на диске: ${rel}`);
      assert.ok(fs.statSync(fullPath).size > 0, `Пустой startup-файл: ${rel}`);
    }
  });

  it('sw.js кэширует 100% файлов из manifest.appBundle.startupFiles', () => {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
    const swText = fs.readFileSync(SW_PATH, 'utf-8');
    const startupFiles = manifest?.appBundle?.startupFiles || [];

    for (const rel of startupFiles) {
      const normalized = rel.replace(/^\/+/, '');
      assert.ok(swText.includes(normalized), `sw.js не содержит startup-файл в precache: ${normalized}`);
    }
  });

  it('все статические ESM-импорты внутри startupFiles разрешаются на существующие файлы', () => {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
    const startupFiles = manifest?.appBundle?.startupFiles || [];
    const importRe = /(?:from|import)\s*["'](\.[^"']+\.js)["']/g;

    for (const rel of startupFiles) {
      const fullPath = path.join(TRACKS_DIR, rel.replace(/^\/+/, ''));
      const dir = path.dirname(fullPath);
      const code = fs.readFileSync(fullPath, 'utf-8');
      for (const m of code.matchAll(importRe)) {
        const target = path.resolve(dir, m[1]);
        assert.ok(fs.existsSync(target), `Битый ESM-импорт ${m[1]} в ${rel}`);
      }
    }
  });
});
