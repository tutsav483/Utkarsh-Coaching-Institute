/**
 * Institute Assistant — website widget.
 * One script tag adds a floating button that opens the assistant in a panel.
 *
 *   <script src="assistant-widget.js"
 *           data-assistant-url="/assistant.html"
 *           data-title="ABC Institute"
 *           data-label="Ask the assistant"
 *           data-color="#173a8a"></script>
 *
 * Optional attributes: data-side="left|right", data-bottom="20" (px above the bottom
 * edge, for a page that has a fixed footer), data-z="2147483000".
 * Any element can open the panel:  onclick="InstituteAssistant.open(); return false;"
 * No dependencies. Everything lives in a shadow root, so your site's CSS cannot break it.
 */
(function () {
  'use strict';

  if (window.InstituteAssistant && window.InstituteAssistant.version) return;

  var self = document.currentScript || (function () {
    var all = document.getElementsByTagName('script');
    return all[all.length - 1];
  })();

  function attr(name, fallback) {
    var v = self && self.getAttribute ? self.getAttribute(name) : null;
    return (v === null || v === '') ? fallback : v;
  }

  var CFG = {
    url: attr('data-assistant-url', '/assistant.html'),
    title: attr('data-title', 'Institute Assistant'),
    label: attr('data-label', 'Ask the assistant'),
    color: attr('data-color', '#173a8a'),
    side: attr('data-side', 'right') === 'left' ? 'left' : 'right',
    bottom: Math.max(0, parseInt(attr('data-bottom', '20'), 10) || 0),
    z: attr('data-z', '2147483000')
  };

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var host = document.createElement('div');
  host.setAttribute('data-institute-assistant', '');
  host.style.cssText = 'position:fixed;z-index:' + CFG.z + ';inset:auto 0 0 0;height:0;pointer-events:none;';
  var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;

  var sideCss = CFG.side === 'left' ? 'left:20px;right:auto;' : 'right:20px;left:auto;';
  var panelSideCss = CFG.side === 'left' ? 'left:20px;right:auto;' : 'right:20px;left:auto;';

  root.innerHTML = [
    '<style>',
    ':host,*{box-sizing:border-box}',
    '.wrap{position:fixed;bottom:', CFG.bottom + 'px;', sideCss, 'pointer-events:auto;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans","Noto Sans Devanagari",Arial,sans-serif}',
    '.launcher{display:flex;align-items:center;gap:9px;border:0;cursor:pointer;background:', CFG.color, ';color:#fff;',
    'padding:13px 18px;border-radius:999px;font-size:14px;font-weight:600;letter-spacing:.01em;',
    'box-shadow:0 6px 20px rgba(16,24,40,.28),0 2px 6px rgba(16,24,40,.16);transition:transform .15s,box-shadow .15s}',
    '.launcher:hover{transform:translateY(-1px);box-shadow:0 10px 26px rgba(16,24,40,.32)}',
    '.launcher:focus-visible{outline:3px solid #f59e0b;outline-offset:3px}',
    '.launcher svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
    '.panel{position:fixed;bottom:', (CFG.bottom + 68) + 'px;', panelSideCss, 'width:400px;height:640px;max-height:calc(100vh - 116px);',
    'background:#fff;border-radius:16px;overflow:hidden;display:none;flex-direction:column;',
    'box-shadow:0 24px 60px rgba(16,24,40,.28),0 2px 8px rgba(16,24,40,.12);border:1px solid #e4e7ec}',
    '.panel.is-open{display:flex}',
    '.panel:focus{outline:none}',
    '.head{display:flex;align-items:center;gap:10px;padding:11px 12px 11px 14px;border-bottom:1px solid #eef1f6;background:#fff;flex:0 0 auto}',
    '.dot{width:8px;height:8px;border-radius:50%;background:#0f9d58;flex:0 0 8px}',
    '.ttl{flex:1;font-size:13.5px;font-weight:600;color:#101828;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.x{border:0;background:#f4f6fa;color:#475467;width:30px;height:30px;border-radius:8px;cursor:pointer;font-size:16px;line-height:1;display:grid;place-items:center}',
    '.x:hover{background:#e8ecf4}',
    '.x:focus-visible{outline:2px solid ' + CFG.color + ';outline-offset:2px}',
    '.body{position:relative;flex:1;background:#f6f7fb}',
    'iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}',
    '.load{position:absolute;inset:0;display:grid;place-items:center;color:#667085;font-size:13px;background:#f6f7fb}',
    '.load span{display:inline-block;width:18px;height:18px;border:2px solid #cbd5e6;border-top-color:' + CFG.color + ';border-radius:50%;animation:sp .8s linear infinite;margin-right:8px;vertical-align:-3px}',
    '@keyframes sp{to{transform:rotate(360deg)}}',
    '.fail{padding:22px;font-size:13.5px;color:#475467;line-height:1.55;display:none}',
    '.fail a{color:' + CFG.color + '}',
    '.badge{position:absolute;top:-5px;right:-5px;background:#f59e0b;color:#101828;font-size:10.5px;font-weight:700;border-radius:999px;padding:2px 6px;display:none}',
    '@media (max-width:560px){',
    '  .wrap{bottom:', Math.max(8, CFG.bottom - 4) + 'px;left:16px;right:16px;display:flex;justify-content:flex-end}',
    '  .launcher{padding:12px 16px;font-size:13.5px}',
    '  .panel{inset:0;width:auto;height:auto;max-height:none;border-radius:0;bottom:0;left:0;right:0;top:0;border:0}',
    '}',
    '@media (max-width:360px){.launcher .lbl{display:none}.launcher{padding:14px}}',
    '@media (prefers-reduced-motion:reduce){.launcher,.panel{transition:none}}',
    '</style>',
    '<div class="wrap">',
    '  <button class="launcher" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="ia-panel">',
    '    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    '    <span class="lbl">' + esc(CFG.label) + '</span>',
    '    <span class="badge" aria-hidden="true">1</span>',
    '  </button>',
    '</div>',
    '<div class="panel" id="ia-panel" role="dialog" aria-modal="false" tabindex="-1" aria-label="' + esc(CFG.title) + '">',
    '  <div class="head"><i class="dot" aria-hidden="true"></i><span class="ttl">' + esc(CFG.title) + '</span>',
    '    <button class="x" type="button" aria-label="Close assistant">&#10005;</button></div>',
    '  <div class="body">',
    '    <div class="load" id="ia-load"><span></span>Loading assistant…</div>',
    '    <iframe id="ia-frame" title="' + esc(CFG.title) + '" loading="lazy" allow="clipboard-write"></iframe>',
    '    <div class="fail" id="ia-fail">The assistant could not load inside this page. ' +
    '       <a href="' + esc(CFG.url) + '" target="_blank" rel="noopener">Open it in a new tab</a> instead.</div>',
    '  </div>',
    '</div>'
  ].join('');

  (document.body || document.documentElement).appendChild(host);

  var panel = root.querySelector('.panel');
  var launcher = root.querySelector('.launcher');
  var closeBtn = root.querySelector('.x');
  var frame = root.querySelector('#ia-frame');
  var loader = root.querySelector('#ia-load');
  var fail = root.querySelector('#ia-fail');
  var loaded = false;
  var isOpen = false;
  var lastFocus = null;

  function open() {
    if (isOpen) return;
    isOpen = true;
    lastFocus = document.activeElement;
    panel.classList.add('is-open');
    launcher.setAttribute('aria-expanded', 'true');
    if (!loaded) {
      loaded = true;
      frame.src = CFG.url;
    }
    frame.addEventListener('load', function () {
      loader.style.display = 'none';
    }, { once: true });
    frame.addEventListener('error', function () {
      loader.style.display = 'none';
      fail.style.display = 'block';
    }, { once: true });
    // if the iframe is blocked (X-Frame-Options), load never fires with content we can see
    setTimeout(function () {
      if (loader.style.display !== 'none') { loader.style.display = 'none'; fail.style.display = 'block'; }
    }, 12000);
    setTimeout(function () { try { panel.focus({ preventScroll: true }); } catch (e) { panel.focus(); } }, 60);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    panel.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  launcher.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) close();
  });

  window.InstituteAssistant = {
    version: '1.0',
    open: open,
    close: close,
    toggle: function () { isOpen ? close() : open(); },
    config: CFG
  };
})();
