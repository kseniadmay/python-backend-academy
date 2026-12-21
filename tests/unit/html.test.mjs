import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  escapeHtmlStr,
  html,
  joinHtml,
  renderHtml,
  renderTrustedHtml,
  safeAttr,
  safeAttrList,
  TrustedHtml,
  trustedCodeHtml,
  trustedHtml,
  trustedIconHtml,
  trustedNoteHtml,
} from '../../standards/src/app/core/html.js';

describe('core/html.js — XSS-by-default шаблонизатор', () => {
  it('escapeHtmlStr экранирует все опасные HTML-символы и безопасно обрабатывает null/undefined', () => {
    assert.equal(escapeHtmlStr('<script>alert("xss" & \'1\')</script>'), '&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;1&#39;)&lt;/script&gt;');
    assert.equal(escapeHtmlStr(null), '');
    assert.equal(escapeHtmlStr(undefined), '');
    assert.equal(escapeHtmlStr(42), '42');
  });

  it('html`...` автоматически экранирует строковые подстановки, но сохраняет TrustedHtml и пропускает falsy', () => {
    const payload = '<img src=x onerror=alert(1)>';
    const icon = trustedIconHtml('<svg viewBox="0 0 24 24"></svg>');
    const note = trustedNoteHtml('<p>Конспект</p>');
    const code = trustedCodeHtml('<code>x &lt; 1</code>');

    const res = html`<div class="card">${icon}${payload}${null}${undefined}${false}${note}${code}</div>`;
    assert.ok(res instanceof TrustedHtml);
    assert.equal(
      res.toString(),
      '<div class="card"><svg viewBox="0 0 24 24"></svg>&lt;img src=x onerror=alert(1)&gt;<p>Конспект</p><code>x &lt; 1</code></div>'
    );
  });

  it('html`...` рекурсивно экранирует элементы массивов и поддерживает вложенные шаблоны', () => {
    const items = ['<b>bad</b>', html`<span>ok</span>`, null];
    const list = html`<ul>${items.map((x) => html`<li>${x}</li>`)}</ul>`;
    assert.equal(list.toString(), '<ul><li>&lt;b&gt;bad&lt;/b&gt;</li><li><span>ok</span></li><li></li></ul>');
  });

  it('safeAttr проверяет имя атрибута по белому списку и экранирует значение', () => {
    assert.equal(safeAttr('data-id', '1" onclick="alert(1)').toString(), ' data-id="1&quot; onclick=&quot;alert(1)"');
    assert.equal(safeAttr('disabled', true).toString(), ' disabled');
    assert.equal(safeAttr('disabled', false).toString(), '');
    assert.equal(safeAttr('data-x', null).toString(), '');
    assert.equal(safeAttr('bad attr>', '1').toString(), '');
  });

  it('safeAttrList отбрасывает inline event-обработчики (on*) и экранирует допустимые атрибуты', () => {
    const raw = 'data-action="open" onclick="evil()" ONLOAD=alert(1) aria-label=\'Словарь "A"\' disabled';
    const out = safeAttrList(raw).toString();
    assert.ok(out.includes(' data-action="open"'));
    assert.ok(out.includes(' aria-label="Словарь &quot;A&quot;"'));
    assert.ok(out.includes(' disabled'));
    assert.ok(!out.toLowerCase().includes('onclick'));
    assert.ok(!out.toLowerCase().includes('onload'));
  });

  it('joinHtml, renderHtml и renderTrustedHtml соблюдают автоэкранирование на DOM-границе', () => {
    const joined = joinHtml(['<a>', trustedHtml('<b>ok</b>')], ' | ');
    assert.equal(joined.toString(), '&lt;a&gt; | <b>ok</b>');

    const el = { innerHTML: '' };
    renderHtml(el, '<script>boom()</script>');
    assert.equal(el.innerHTML, '&lt;script&gt;boom()&lt;/script&gt;');

    renderHtml(el, html`<p>${'<x>'}</p>`);
    assert.equal(el.innerHTML, '<p>&lt;x&gt;</p>');

    renderTrustedHtml(el, '<div class="safe">hi</div>');
    assert.equal(el.innerHTML, '<div class="safe">hi</div>');

    // Не падает при null/undefined контейнере
    renderHtml(null, 'ignored');
  });

  it('TrustedHtml делегирует read-only строковые методы без потери контракта', () => {
    const frag = html`  <span>hello</span>  `;
    assert.equal(frag.trim(), '<span>hello</span>');
    assert.ok(frag.includes('hello'));
    assert.equal(frag.startsWith('  <span>'), true);
    assert.equal(frag.endsWith('</span>  '), true);
    assert.equal(frag.slice(2, 8), '<span>');
    assert.equal(frag.replace('hello', 'world').trim(), '<span>world</span>');
    assert.equal(frag.length, 22);
  });
});
