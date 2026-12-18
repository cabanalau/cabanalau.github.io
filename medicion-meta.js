/* La U — optional ad measurement, only on the public homepage. */
(function () {
  'use strict';
  var ID = '1811070279958112', KEY = 'lau_ads_consent_v1', days = 180;
  var en = document.documentElement.lang === 'en', box, memory = null, started = false, active = false, viewed = false;
  var words = en ? {
    title: 'Advertising preferences', body: 'Allow optional Meta measurement to understand visits and booking requests from our ads. Your booking works exactly the same if you decline.',
    accept: 'Allow', decline: 'Decline', policy: 'Privacy policy', prefs: 'Advertising preferences'
  } : {
    title: 'Preferencias de publicidad', body: 'Permite la medición opcional de Meta para conocer las visitas y solicitudes que generan nuestros anuncios. Puedes reservar igual si no aceptas.',
    accept: 'Aceptar', decline: 'Rechazar', policy: 'Política de datos', prefs: 'Preferencias de publicidad'
  };
  function loadChoice() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      return v && ['yes','no'].indexOf(v.choice) >= 0 && Date.now() - v.at < days * 86400000 ? v.choice : null;
    } catch (e) { return memory; }
  }
  function saveChoice(choice) {
    memory = choice;
    try { localStorage.setItem(KEY, JSON.stringify({choice:choice, at:Date.now()})); } catch(e) {}
  }
  function publicContext() {
    if (!['/', '/index.html', '/en.html'].includes(location.pathname)) return false;
    if (/mi-reserva|my-booking|contrato|huesped|guest|firma|admin/i.test(location.hash)) return false;
    return Array.from(new URLSearchParams(location.search).keys()).every(function(k) {
      return /^(v|fbclid|gclid|utm_[a-z_]+)$/i.test(k);
    });
  }
  function ensurePixel() {
    if (started) return;
    started = true;
    if (!window.fbq) {
      var n = window.fbq = function(){n.callMethod ? n.callMethod.apply(n,arguments) : n.queue.push(arguments);};
      if (!window._fbq) window._fbq = n;
      n.push=n; n.loaded=true; n.version='2.0'; n.queue=[];
      var s = document.createElement('script'); s.async=true; s.src='https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(s);
    }
    // No automatic form matching, extra event detection or customer identifiers.
    window.fbq('set','autoConfig',false,ID);
    window.fbq('consent','grant');
    window.fbq('init',ID);
  }
  function sync() {
    var allowed = loadChoice() === 'yes' && publicContext();
    if (allowed) {
      ensurePixel();
      if (!active) { window.fbq('consent','grant'); active=true; }
      if (!viewed) { window.fbq('trackSingle',ID,'PageView'); viewed=true; }
    } else if (started && active) {
      window.fbq('consent','revoke'); active=false;
    }
  }
  window.lauMetaLead = function() {
    if(loadChoice() === 'yes' && publicContext() && started && active) {
      // No payload: never send a booking ID, dates, price, guest count or contact details.
      window.fbq('trackSingle',ID,'Lead');
    }
  };
  function button(text, fn, primary) {
    var b=document.createElement('button'); b.type='button'; b.textContent=text;
    b.style.cssText='font:500 13px Inter,system-ui,sans-serif;min-height:42px;border-radius:8px;padding:8px 16px;border:1px solid #557d92;cursor:pointer;background:'+(primary?'#315e75':'#fff')+';color:'+(primary?'#fff':'#315e75');
    b.onclick=fn; return b;
  }
  function removeCookies() {
    ['_fbp','_fbc'].forEach(function(k) { document.cookie=k+'=; Max-Age=0; path=/; SameSite=Lax'; });
  }
  function choose(choice) {
    saveChoice(choice); sync();
    if(choice==='no') removeCookies();
    if(box){box.remove();box=null;}
  }
  function show() {
    if(box) return;
    box=document.createElement('aside'); box.setAttribute('aria-label',words.title);
    box.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:470px;margin:auto 0 auto auto;padding:16px;background:#fff;border:1px solid #e1e7eb;border-radius:12px;box-shadow:0 5px 24px #25384b1f;color:#263d4a;font:14px/1.45 Inter,system-ui,sans-serif';
    var title=document.createElement('strong');title.textContent=words.title;title.style.fontSize='15px';
    var body=document.createElement('p');body.textContent=words.body;body.style.margin='8px 0 10px';
    var link=document.createElement('a');link.href='/politica-de-datos.html';link.textContent=words.policy;link.style.color='#315e75';link.style.textDecoration='underline';
    var row=document.createElement('div');row.style.cssText='display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px';
    row.append(button(words.decline,function(){choose('no');},false),button(words.accept,function(){choose('yes');},true));
    box.append(title,body,link,row);document.body.appendChild(box);
  }
  document.querySelectorAll('[data-lau-ad-preferences]').forEach(function(e){e.addEventListener('click',function(ev){ev.preventDefault();show();});});
  window.addEventListener('hashchange',sync);
  window.addEventListener('storage',function(e){if(e.key===KEY)sync();});
  sync();
  if(loadChoice()===null) show();
})();