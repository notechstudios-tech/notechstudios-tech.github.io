/* NoTech Studios - analytics consent banner, shown only to UK/EU/EEA/Swiss visitors.
 *
 * Two layers:
 *  1. In each page's <head>, Google Consent Mode defaults analytics to "denied" for
 *     UK/EU/EEA/CH visitors (Google works out the region from the visitor's IP) and
 *     "granted" everywhere else.
 *  2. This file shows the Accept/Decline banner. A static site can't look up the
 *     visitor's IP, so the browser's time zone decides who sees it.
 * The choice is stored in localStorage (no cookie) and applied on later visits by the
 * <head> snippet. A "Cookie settings" link in the footer lets visitors change it.
 */
(function () {
  var KEY = 'nt_consent';
  var EXTRA_ZONES = [
    'Atlantic/Canary', 'Atlantic/Madeira', 'Atlantic/Azores', 'Atlantic/Reykjavik',
    'Atlantic/Faroe', 'Arctic/Longyearbyen', 'Asia/Nicosia', 'Asia/Famagusta',
    'America/Guadeloupe', 'America/Martinique', 'America/Cayenne', 'America/St_Barthelemy',
    'America/Marigot', 'Indian/Reunion', 'Indian/Mayotte',
    'GB', 'GB-Eire', 'Eire', 'WET', 'CET', 'MET', 'EET'
  ];

  var zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var inRegion = zone.indexOf('Europe/') === 0 || EXTRA_ZONES.indexOf(zone) !== -1;
  if (!inRegion) return;

  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: v });
  }

  var css =
    '#nt-consent{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483647;max-width:560px;margin:0 auto;' +
    'background:#1b1d23;color:#e8e8ea;border:1px solid #33363f;border-radius:12px;padding:14px 16px;' +
    'box-shadow:0 6px 24px rgba(0,0,0,.45);font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}' +
    '#nt-consent p{margin:0 0 10px}' +
    '#nt-consent .nt-btns{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}' +
    '#nt-consent button{font:inherit;cursor:pointer;border-radius:8px;padding:7px 16px;border:1px solid #4a4e59;background:transparent;color:#e8e8ea}' +
    '#nt-consent button.nt-accept{background:#3b82f6;border-color:#3b82f6;color:#fff}' +
    '.nt-consent-link{background:none;border:0;padding:0;margin-left:10px;font:inherit;color:inherit;opacity:.7;text-decoration:underline;cursor:pointer}';

  function showBanner() {
    if (document.getElementById('nt-consent')) return;
    var box = document.createElement('div');
    box.id = 'nt-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookie consent');
    box.innerHTML =
      '<p>We use Google Analytics cookies to count visits and downloads. ' +
      'No ads, nothing sold. Is that OK?</p>' +
      '<div class="nt-btns"><button type="button" class="nt-decline">Decline</button>' +
      '<button type="button" class="nt-accept">Accept</button></div>';
    box.querySelector('.nt-accept').onclick = function () { setChoice('granted'); box.remove(); };
    box.querySelector('.nt-decline').onclick = function () { setChoice('denied'); box.remove(); };
    document.body.appendChild(box);
  }

  function init() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var footer = document.querySelector('footer');
    if (footer) {
      var link = document.createElement('button');
      link.type = 'button';
      link.className = 'nt-consent-link';
      link.textContent = 'Cookie settings';
      link.onclick = showBanner;
      footer.appendChild(link);
    }
    if (!getChoice()) showBanner();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
