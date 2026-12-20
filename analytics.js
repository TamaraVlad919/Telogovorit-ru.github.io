(() => {
  'use strict';
  const COUNTER = 115233922;
  const KEY = 'tg-analytics-consent-v1';
  let choice = null, active = false;
  try { choice = localStorage.getItem(KEY); } catch (_) {}
  const save = value => { choice = value; try { localStorage.setItem(KEY, value); } catch (_) {} };
  const clean = value => {
    try { const url = new URL(value, location.origin); return url.origin === location.origin ? url.origin + url.pathname : url.origin + '/'; } catch (_) { return ''; }
  };
  const goal = name => {
    if (choice === 'yes' && active && typeof window.ym === 'function') window.ym(COUNTER, 'reachGoal', name);
  };
  function start() {
    if (active || choice !== 'yes') return;
    active = true;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://mc.yandex.ru/metrika/tag.js';
    tag.referrerPolicy = 'no-referrer';
    document.head.appendChild(tag);
    window.ym(COUNTER, 'init', {
      defer: true, clickmap: false, trackLinks: false, webvisor: false,
      ecommerce: false, disableYtm: true, trackHash: false, sendTitle: false,
      accurateTrackBounce: false
    });
    window.ym(COUNTER, 'hit', clean(location.href), { referer: document.referrer ? clean(document.referrer) : '' });
  }
  function removeLocalAnalyticsCookies() {
    document.cookie.split(';').forEach(item => {
      const name = item.split('=')[0].trim();
      if (/^_ym_/.test(name)) {
        document.cookie = name + '=; Max-Age=0; path=/';
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + location.hostname;
      }
    });
  }
  function reject() {
    save('no');
    panel.hidden = true;
    if (active) {
      active = false;
      try { window.ym(COUNTER, 'destruct'); } catch (_) {}
      removeLocalAnalyticsCookies();
      location.reload();
    }
  }
  const style = document.createElement('style');
  style.textContent = '#tg-analytics-panel{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));margin:auto;max-width:520px;z-index:2147483000;background:#fdf8f4;color:#2c1810;border:1px solid #6b2d3c;border-radius:16px;padding:16px;box-shadow:0 6px 28px #32182235;font:14px/1.5 system-ui,sans-serif;text-align:left;box-sizing:border-box;max-height:80vh;overflow:auto}#tg-analytics-panel[hidden]{display:none!important}#tg-analytics-panel p{margin:0 0 12px;color:inherit}#tg-analytics-panel a{color:#6b2d3c;text-decoration:underline}#tg-analytics-panel .tg-actions{display:flex;gap:8px;flex-wrap:wrap}#tg-analytics-panel button{flex:1;min-width:110px;border:1px solid #6b2d3c;border-radius:9px;background:#fff;color:#6b2d3c;font:600 14px system-ui,sans-serif;padding:10px;cursor:pointer}#tg-analytics-settings{display:block;margin:12px auto;padding:8px 12px;border:1px solid #6b2d3c;border-radius:8px;background:#fdf8f4;color:#6b2d3c;font:13px system-ui,sans-serif;cursor:pointer}';
  document.head.appendChild(style);
  const panel = document.createElement('section');
  panel.id = 'tg-analytics-panel';
  panel.setAttribute('aria-label', 'Настройки аналитики');
  panel.innerHTML = '<p><strong>Разрешить аналитику?</strong></p><p>С вашего согласия Яндекс Метрика будет получать технические сведения о посещении сайта, просмотренных страницах и нажатиях на кнопки записи. Содержимое форм и записи действий Вебвизора не собираются. Отказ не ограничивает доступ к сайту. <a href="/privacy-policy.html">Политика конфиденциальности</a>.</p><div class="tg-actions"><button type="button" data-tg-choice="no">Отказаться</button><button type="button" data-tg-choice="yes">Разрешить</button></div>';
  panel.hidden = choice === 'yes' || choice === 'no';
  panel.querySelector('[data-tg-choice="yes"]').addEventListener('click', () => { save('yes'); panel.hidden = true; start(); });
  panel.querySelector('[data-tg-choice="no"]').addEventListener('click', reject);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.id = 'tg-analytics-settings';
  settings.textContent = 'Настройки аналитики';
  settings.addEventListener('click', () => { panel.hidden = !panel.hidden; if (!panel.hidden) panel.querySelector('button').focus(); });
  document.body.append(settings, panel);
  document.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link || choice !== 'yes') return;
    const raw = link.getAttribute('href') || '';
    if (/^tel:/i.test(raw)) { goal('booking_click'); goal('phone_click'); return; }
    let url; try { url = new URL(raw, location.origin); } catch (_) { return; }
    if (url.hostname === 't.me' && /^(\/\+79812954473|\/tamara_razbor_bot)\/?$/i.test(url.pathname)) { goal('booking_click'); goal('telegram_click'); }
    if (url.hostname === 'tamara-psy-ru-tomochkanl68.msk1.amvera.tech' && url.pathname.startsWith('/app/')) goal('app_click');
  }, true);
  window.addEventListener('storage', event => { if (event.key === KEY && event.newValue !== choice) location.reload(); });
  if (choice === 'yes') start();
})();
