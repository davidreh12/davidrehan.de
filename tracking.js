// Einwilligung und Messung fuer davidrehan.de
// Dienste ohne Kennung werden auch nach Zustimmung nicht geladen. Banner und Datenschutzerklaerung nennen nur, was hier eingetragen ist.
var KENNUNG = { ga4: 'G-S0GEE108H9', clarity: 'zz1i74h997', googleAds: '', linkedin: '', meta: '2121319965166852' };
var STAND = '1'; // bei neuen Diensten erhoehen, dann wird neu gefragt

(function () {
  var box = document.getElementById('cookies');
  var wahl = lies();

  function lies() {
    try {
      var w = JSON.parse(localStorage.getItem('einwilligung'));
      return w && w.stand === STAND ? w : null;
    } catch (e) { return null; }
  }
  function lade(url) {
    var s = document.createElement('script');
    s.async = true; s.src = url; document.head.appendChild(s);
  }
  var echt = /(^|\.)davidrehan\.de$/.test(location.hostname); // Entwuerfe und Vorschauen zaehlen nicht mit

  function starte(w) {
    if (!echt) return;
    if (w.statistik || w.marketing) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('consent', 'default', {
        analytics_storage: w.statistik ? 'granted' : 'denied',
        ad_storage: w.marketing ? 'granted' : 'denied',
        ad_user_data: w.marketing ? 'granted' : 'denied',
        ad_personalization: w.marketing ? 'granted' : 'denied'
      });
      gtag('js', new Date());
      var ids = [w.statistik && KENNUNG.ga4, w.marketing && KENNUNG.googleAds].filter(Boolean);
      if (ids.length) lade('https://www.googletagmanager.com/gtag/js?id=' + ids[0]);
      ids.forEach(function (id) { gtag('config', id); });
    }
    if (w.statistik && KENNUNG.clarity) {
      window.clarity = window.clarity || function () { (clarity.q = clarity.q || []).push(arguments); };
      clarity('consentv2', { analytics_Storage: 'granted', ad_Storage: w.marketing ? 'granted' : 'denied' });
      lade('https://www.clarity.ms/tag/' + KENNUNG.clarity);
    }
    if (w.marketing && KENNUNG.linkedin) {
      window._linkedin_data_partner_ids = [KENNUNG.linkedin];
      lade('https://snap.licdn.com/li.lms-analytics/insight.min.js');
    }
    if (w.marketing && KENNUNG.meta) {
      var f = window.fbq = window._fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
      lade('https://connect.facebook.net/de_DE/fbevents.js');
      fbq('set', 'autoConfig', false, KENNUNG.meta); // nur Seitenaufruf und Terminbuchung, keine automatisch erfassten Klicks
      fbq('init', KENNUNG.meta);
      fbq('track', 'PageView');
    }
  }
  function raeumeAuf() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      ['', ';domain=' + location.hostname, ';domain=.' + location.hostname].forEach(function (d) {
        document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d;
      });
    });
  }
  function speichere(statistik, marketing) {
    var alt = wahl;
    wahl = { stand: STAND, statistik: statistik, marketing: marketing, zeit: new Date().toISOString() };
    try { localStorage.setItem('einwilligung', JSON.stringify(wahl)); } catch (e) {}
    box.hidden = true;
    if (alt && (alt.statistik || alt.marketing)) { // geaenderte Wahl: Dienste sauber beenden
      raeumeAuf();
      location.reload();
    } else starte(wahl);
  }
  function auswahl(offen) {
    box.classList.toggle('auswahl', offen);
  }

  box.addEventListener('click', function (e) {
    var a = e.target.getAttribute('data-wahl');
    if (a === 'ja') speichere(true, true);
    if (a === 'nein') speichere(false, false);
    if (a === 'mehr') auswahl(true);
    if (a === 'teil') speichere(document.getElementById('c-statistik').checked, document.getElementById('c-marketing').checked);
  });
  document.querySelectorAll('[data-cookies]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.getElementById('c-statistik').checked = !!(wahl && wahl.statistik);
      document.getElementById('c-marketing').checked = !!(wahl && wahl.marketing);
      auswahl(true); box.hidden = false;
    });
  });
  if (wahl) starte(wahl); else box.hidden = false;
  if (!wahl || !(wahl.statistik || wahl.marketing)) raeumeAuf(); // Google Analytics schreibt beim Verlassen der Seite manchmal noch einen Cookie

  // Was fuer das Geschaeft zaehlt
  function melde(name, daten) {
    if (wahl && wahl.statistik && window.gtag) gtag('event', name, daten || {});
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a,button,summary');
    if (!a) return;
    var ziel = a.getAttribute('href') || '';
    if (a.id === 'termin-laden') melde('kalender_geoeffnet');
    else if (ziel === '#kontakt') melde('erstgespraech_klick', { stelle: (a.closest('section[id],header') || {}).id || 'oben' });
    else if (ziel.indexOf('mailto:') === 0) melde('mail_klick');
    else if (ziel.indexOf('linkedin.com') > 0) melde('linkedin_klick');
    else if (a.tagName === 'SUMMARY') melde('frage_geoeffnet', { frage: a.textContent.slice(0, 90) });
  });
  window.addEventListener('message', function (e) {
    if (e.origin === 'https://calendly.com' && e.data && e.data.event === 'calendly.event_scheduled') {
      melde('termin_gebucht');
      if (wahl && wahl.marketing && window.gtag) gtag('event', 'generate_lead');
      if (wahl && wahl.marketing && window.fbq) fbq('track', 'Schedule');
    }
  });
  if ('IntersectionObserver' in window) {
    var beobachter = new IntersectionObserver(function (l) {
      l.forEach(function (x) {
        if (x.isIntersecting) { melde('abschnitt_gesehen', { abschnitt: x.target.id }); beobachter.unobserve(x.target); }
      });
    }, { rootMargin: '-40% 0px -40% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { beobachter.observe(s); });
  }
})();
