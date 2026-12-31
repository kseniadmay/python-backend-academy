import{a as w,b as k}from"./chunk-chunk-WJFJEOY7.js";import{Cb as h,Qf as E,Rf as L,Sf as S,Ta as m,Ua as y,a as l,ba as u,c as f,fa as c,mb as g,r as p,t as v}from"./chunk-chunk-DNXCW5R2.js";function z(){let a=document.getElementById("mobile-drawer-modal");a&&a.remove();let t=document.createElement("div");t.id="mobile-drawer-modal",t.className="mobile-side-drawer-backdrop",t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true");let d=f();v(t,p`
    <div class="mobile-side-drawer-panel">
      <!-- Header with Clickable Logo & Level Badge -->
      <div class="navc-head-bar">
        <div class="navc-brand-row">
          <svg class="brand-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="6" cy="6" r="2.2" fill="currentColor"/>
            <circle cx="18" cy="6" r="2.2" fill="currentColor"/>
            <circle cx="12" cy="18" r="2.2" fill="currentColor"/>
            <path d="M7.8 7.6 10.5 16M16.2 7.6 13.5 16M8.3 6h7.4" stroke="currentColor" stroke-width="2"/>
          </svg>
          <div>
            <div class="navc-brand-title">Academy</div>
            <div class="navc-brand-sub">Python Backend</div>
          </div>
        </div>
        <div class="u-row u-gap-8">
          <button class="btn btn-ghost mobile-drawer-close-btn navc-icon-btn" data-ui-click="close-mobile-drawer" aria-label="Закрыть меню" title="Закрыть меню">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="navc-icon-md" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      </div>

      <!-- Single Dominant CTA: Hero-Action Card for Mobile -->
      ${E(!0)}

      <!-- Unified Nav Groups (Top, Тренажёры, Инструменты) -->
      ${L(!0,d)}

      <div class="navc-flex-spacer"></div>

      <!-- Unified Footer HUD -->
      <div class="sidebar-foot navc-footer-stack">
        ${S(!0)}
      </div>
    </div>
  `),t.addEventListener("click",function(n){n.target===t&&B()});let r=t.querySelector(".mobile-side-drawer-panel");if(r){let n=0,o=0;r.addEventListener("touchstart",function(e){e.touches&&e.touches.length===1&&(n=e.touches[0].clientX,o=e.touches[0].clientY)},{passive:!0}),r.addEventListener("touchend",function(e){if(!e.changedTouches||!e.changedTouches.length)return;let s=e.changedTouches[0].clientX-n,i=e.changedTouches[0].clientY-o;s<-55&&Math.abs(i)<60&&B()},{passive:!0})}t.addEventListener("touchmove",function(n){let o=t.querySelector(".mobile-side-drawer-panel");if(!o||n.target===t||o===n.target){n.preventDefault();return}if(o.scrollHeight<=o.clientHeight){n.preventDefault();return}},{passive:!1}),t.addEventListener("wheel",function(n){(!t.querySelector(".mobile-side-drawer-panel")||n.target===t)&&n.preventDefault()},{passive:!1}),y(window.pageYOffset||document.documentElement.scrollTop||document.body.scrollTop||0),document.body.style.position="fixed",document.body.style.top=`-${m}px`,document.body.style.width="100%",document.body.style.overflow="hidden",document.body.classList.add("mobile-drawer-open"),document.documentElement.classList.add("mobile-drawer-open"),document.body.appendChild(t),h(),requestAnimationFrame(()=>{t.classList.add("is-open"),w(t)})}function B(a){let t=document.getElementById("mobile-drawer-modal"),d=document.body.classList.contains("mobile-drawer-open")||document.documentElement.classList.contains("mobile-drawer-open");if(!t&&!d)return;let r=m||0;if(document.body.style.position="",document.body.style.top="",document.body.style.width="",document.body.style.overflow="",document.body.classList.remove("mobile-drawer-open"),document.documentElement.classList.remove("mobile-drawer-open"),d&&window.scrollTo(0,r),!!t){if(k(t),a){t&&t.parentNode&&t.remove();return}t.classList.contains("is-closing")||(t.classList.add("is-closing"),setTimeout(()=>{t&&t.parentNode&&t.remove()},190))}}function F(){(function(){try{if(localStorage.getItem("academy-obsidian-v2")?c.theme||(c.theme="dark",document.documentElement.setAttribute("data-theme","dark")):(localStorage.setItem("academy-obsidian-v2","1"),c.theme="dark",g(c),document.documentElement.setAttribute("data-theme","dark")),document.body&&!document.getElementById("ambient-orb-burgundy")&&!document.getElementById("ambient-orb-emerald")&&!document.querySelector(".ambient-orb")){let o=document.createElement("div");o.id="ambient-orb-burgundy",o.className="ambient-orb ambient-orb--burgundy",document.body.insertBefore(o,document.body.firstChild);let e=document.createElement("div");e.id="ambient-orb-emerald",e.className="ambient-orb ambient-orb--emerald",document.body.insertBefore(e,document.body.firstChild)}}catch(o){l("ui/navigation",o)}if(!document.querySelector(".sidebar-foot"))return;let d=document.getElementById("streak-num-sidebar");d&&(d.textContent=String(c.streak?c.streak:0));let r=document.getElementById("sidebar-streak-cell");r&&!r.__popBound&&(r.__popBound=!0,r.addEventListener("click",function(){r.classList.add("streak-pop"),setTimeout(function(){r.classList.remove("streak-pop")},450)}));let n=document.querySelector(".topbar");if(n&&!n.querySelector("[data-open-settings-modal]")){let o=document.createElement("button");o.className="icon-btn",o.setAttribute("data-open-settings-modal",""),o.setAttribute("title","Настройки"),o.setAttribute("aria-label","Настройки"),o.textContent="⚙️";let e=n.querySelector('div[style*="display:flex"]');e&&e.insertBefore(o,e.firstChild)}try{["bug-report-btn","bug-fab-btn-floating","bug-report-btn-m","bug-report-btn-d"].forEach(function(o){let e=document.getElementById(o);e&&e.remove()})}catch(o){l("ui/navigation",o)}if(!u.zenAnchorFocusBound){u.zenAnchorFocusBound=!0;let o=function(){let e=document.getElementById("zen-sticky-anchor");if(!e)return;let s=document.querySelector(".zen-ide-stage .zen-task-desc");if(!s){e.classList.remove("is-visible");return}let i=s.getBoundingClientRect();e.classList.toggle("is-visible",i.bottom<48)};window.addEventListener("scroll",o,{passive:!0}),document.addEventListener("focusin",function(e){let s=e.target&&e.target.closest?e.target.closest("#py-skill-editor, .py-code-input, textarea.code-editor, .CodeMirror"):null,i=document.getElementById("zen-sticky-anchor");s&&i&&i.classList.add("is-editor-focused")}),document.addEventListener("focusout",function(e){e.target&&e.target.closest&&e.target.closest("#py-skill-editor, .py-code-input, textarea.code-editor, .CodeMirror")&&setTimeout(function(){let i=document.activeElement,C=i&&i.closest&&i.closest("#py-skill-editor, .py-code-input, textarea.code-editor, .CodeMirror"),b=document.getElementById("zen-sticky-anchor");!C&&b&&b.classList.remove("is-editor-focused")},80)})}})()}export{z as a,B as b,F as c};
