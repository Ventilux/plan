/* Ventilux Plan – serviceaftaler: slå en aftale op og få overblik (kun ledelsen). Ingen data i denne fil – alt hentes efter PIN.
   Data: fanen "Kartotek" (pris, ydelse, adresse …) + fanerne "Service oversigt <år>" (besøg, status, historik).
   Genbruger layoutet (.rl-*) fra ring.js, som skal indlæses før denne fil. */
(function () {
  var css = [
    '.sa-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}',
    '.sa-chips button{all:unset;cursor:pointer;height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--linje2);background:var(--flade);font-size:12.5px;font-weight:500;color:var(--svag);display:inline-flex;align-items:center;gap:6px}',
    '.sa-chips button.on{border-color:var(--brand);color:var(--tekst);background:var(--brandsvag)}',
    '.sa-chips small{color:var(--svagere)}',
    '.sa-tag{display:inline-flex;align-items:center;font-size:11.5px;font-weight:600;border-radius:999px;padding:2px 9px;border:1px solid var(--linje2);color:var(--svag);margin:6px 6px 0 0}',
    '.sa-tag.ok{color:#1e9e5a;border-color:rgba(30,158,90,.45)}.sa-tag.adv{color:#d99a06;border-color:rgba(217,154,6,.45)}.sa-tag.rod{color:var(--rod);border-color:rgba(229,72,77,.45)}',
    '.sa-bes{list-style:none;margin:0;padding:0;border:1px solid var(--linje);border-radius:12px;overflow:hidden}',
    '.sa-bes li{display:grid;grid-template-columns:110px 1fr auto;gap:12px;align-items:center;padding:10px 14px;border-bottom:1px solid var(--linje);font-size:13.5px;background:var(--flade)}',
    '.sa-bes li:last-child{border-bottom:0}',
    '.sa-bes li.naeste{background:var(--brandsvag)}',
    '.sa-bes li b{font-size:14px}',
    '.sa-bes small{color:var(--svag);display:block;font-size:12px}',
    '.sa-bes a{color:var(--svag);font-size:12px;text-decoration:none}',
    '.sa-bes a:hover{color:var(--brand)}',
    '.sa-st{font-size:11.5px;font-weight:600;border-radius:999px;padding:2px 9px;white-space:nowrap;border:1px solid var(--linje2);color:var(--svag)}',
    '.sa-st.udf{color:#1e9e5a;border-color:rgba(30,158,90,.45);background:rgba(30,158,90,.08)}',
    '.sa-st.bo{color:var(--brand);border-color:rgba(79,140,255,.45)}',
    '.sa-st.ka,.sa-st.fo{color:#d99a06;border-color:rgba(217,154,6,.45)}',
    '.sa-st.mis{color:var(--rod);border-color:rgba(229,72,77,.45)}',
    '.sa-tjek{margin-top:12px;padding:10px 12px;border-radius:10px;border:1px solid rgba(217,154,6,.4);background:rgba(217,154,6,.07);font-size:13px}',
    '.sa-tjek li{margin-left:16px}',
    '.sa-links{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}',
    '.sa-r-v{font-size:12px;color:var(--svag)}',
    '@media (max-width:900px){.sa-bes li{grid-template-columns:86px 1fr}.sa-bes li .h{grid-column:1/-1}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  IK.mappe2 = IK.mappe2 || '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>';
  IK.sog = IK.sog || '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>';
  IK.luk = IK.luk || '<path d="M18 6 6 18M6 6l12 12"/>';
  IK.brev = IK.brev || '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>';

  var UGEDAG = ['søn', 'man', 'tir', 'ons', 'tor', 'fre', 'lør'];
  var MD = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var DATA = null, LISTE = [], Q = '', FILTER = 'alle', KAT = '', SORT = 'kunde', VALGT = null, EL = null;

  /* ---------- hjælpere ---------- */
  function kald(fn, args) {
    return fetch(API, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({fn: fn, args: args})})
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (r) { if (r && r.__fejl) throw new Error(r.__fejl); if (r && r.fejl) throw new Error(r.fejl); return r; });
  }
  function admin() { return S.rolle === 'admin'; }
  function $(s) { return EL ? EL.querySelector(s) : null; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9æøå]+/g, ' ').trim(); }
  function dato(t) { var s = String(t || '').split('-'); return s.length === 3 ? new Date(+s[0], +s[1] - 1, +s[2]) : null; }
  function kortD(t) { var d = dato(t); return d ? d.getDate() + '/' + (d.getMonth() + 1) + (d.getFullYear() !== new Date().getFullYear() ? '-' + String(d.getFullYear()).slice(2) : '') : '–'; }
  function langD(t) { var d = dato(t); return d ? UGEDAG[d.getDay()] + '. ' + d.getDate() + '. ' + MD[d.getMonth()] + ' ' + d.getFullYear() : '–'; }
  function kr(n) { return n == null || isNaN(n) ? '–' : Math.round(n).toLocaleString('da-DK') + ' kr'; }
  function tal(n, dec) { return n == null || isNaN(n) ? '–' : Number(n).toLocaleString('da-DK', {maximumFractionDigits: dec || 1}); }
  function fmtNr(nr) { return nr.length === 8 ? nr.replace(/(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4') : nr; }
  function telefoner(t) {
    var ud = [], re = /(\+?45\s?)?(\d{2}\s?\d{2}\s?\d{2}\s?\d{2})(?!\d)/g, m, sidst = 0;
    t = String(t || '');
    while ((m = re.exec(t))) {
      var foer = t.slice(sidst, m.index).replace(/[\/,;:()-]+$/g, '').trim().split(/[,;\/]/).pop().trim();
      if (!/[a-zæøå]/i.test(foer)) foer = '';
      ud.push({navn: foer, nr: m[2].replace(/\s/g, '')}); sidst = re.lastIndex;
    }
    return ud;
  }
  function mails(t) { return String(t || '').match(/[^\s()<>,;]+@[^\s()<>,;]+\.[a-z]{2,}/gi) || []; }
  function idag() { return DATA ? DATA.idag : ''; }
  function plusDage(t, n) { var d = dato(t); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ---------- data: kartotek + besøg samles pr. aftale ---------- */
  function bygListe() {
    var map = {}, ud = [];
    DATA.aftaler.forEach(function (a) { a.besoegListe = []; a.nogle = 'K' + a.raekke; map[norm(a.kunde)] = a; ud.push(a); });
    DATA.besoeg.forEach(function (b) {
      var n = norm(b.kunde), a = map[n];
      if (!a && n.length >= 8) {                         // lidt løsere match: det ene navn indeholder det andet
        for (var k in map) { if (k.length >= 8 && (k.indexOf(n) === 0 || n.indexOf(k) === 0)) { a = map[k]; break; } }
      }
      if (!a) {                                          // står i Service oversigt, men ikke i kartoteket
        a = {id: '', kunde: b.kunde, adresse: '', omraade: '', kategori: b.kategori, ydelse: b.opgave, antal: null, besoeg: 0, maaneder: '', pris: null,
          kontakt: b.kontakt, ansvarlig: b.ansvarlig, status: 'Kun i Service oversigt – mangler i kartoteket', dok: '', timer: null, km: null, tjek: '', note: '', raekke: 0,
          besoegListe: [], nogle: 'S' + b.fane + '#' + b.raekke, kunService: true};
        map[n] = a; ud.push(a);
      }
      a.besoegListe.push(b);
    });
    ud.forEach(function (a) {
      a.besoegListe.sort(function (x, y) { var dx = x.vores || x.plan, dy = y.vores || y.plan; return dx < dy ? -1 : dx > dy ? 1 : 0; });
      var t = idag();
      a.naeste = a.besoegListe.filter(function (b) { return !b.udfoert && !/Udført|Slettes/i.test(b.status) && (b.vores || b.plan) >= t; })[0] || null;
      a.sidste = a.besoegListe.filter(function (b) { return b.udfoert || /Udført/i.test(b.status); }).pop() || null;
      if (!a.kontakt && a.besoegListe.length) a.kontakt = a.besoegListe[a.besoegListe.length - 1].kontakt;
      a.aar = a.pris != null && a.besoeg ? a.pris * a.besoeg : null;
      a.soeg = norm([a.id, a.kunde, a.adresse, a.omraade, a.kategori, a.ydelse, a.kontakt, a.ansvarlig, a.note].join(' ')) + ' ' + String(a.kontakt || '').replace(/\s/g, '');
      a.iListe = !!a.besoegListe.length;
      a.ingenDok = /ingen aftale/i.test(a.status);
    });
    var rap = (DATA.rapporter && DATA.rapporter.liste) || [];
    ud.forEach(function (a) {
      var nk = norm(a.kunde);
      a.rapporter = rap.filter(function (r) {
        if (r.id && a.id) return r.id === a.id;
        var rk = norm(r.kunde);
        return rk.length >= 5 && (nk.indexOf(rk) >= 0 || rk.indexOf(nk) >= 0);
      });
    });
    LISTE = ud;
  }
  function find(k) { return LISTE.filter(function (a) { return a.nogle === k; })[0] || null; }
  function synlige() {
    var q = norm(Q), t = idag(), om30 = DATA ? plusDage(t, 30) : '';
    var l = LISTE.filter(function (a) {
      if (q && q.split(' ').some(function (o) { return a.soeg.indexOf(o) < 0; })) return false;
      if (KAT && (a.kategori || 'Uden kategori') !== KAT) return false;
      if (FILTER === 'kommende') return a.naeste && (a.naeste.vores || a.naeste.plan) <= om30;
      if (FILTER === 'pris') return a.pris == null;
      if (FILTER === 'dok') return a.ingenDok;
      if (FILTER === 'ikkeliste') return !a.iListe;
      if (FILTER === 'liste') return a.iListe;
      return true;
    });
    l.sort(function (a, b) {
      if (SORT === 'vaerdi') return (b.aar || 0) - (a.aar || 0);
      if (SORT === 'naeste') { var x = a.naeste ? (a.naeste.vores || a.naeste.plan) : '9', y = b.naeste ? (b.naeste.vores || b.naeste.plan) : '9'; return x < y ? -1 : x > y ? 1 : 0; }
      return a.kunde.localeCompare(b.kunde, 'da');
    });
    return l;
  }

  /* ---------- side ---------- */
  function aaben() {
    if (!admin()) return toast('Kun ledelsen');
    if (typeof lukArk === 'function') lukArk();
    if (window.VXRING && document.getElementById('rl')) VXRING.luk();
    if (!EL) {
      EL = document.createElement('div'); EL.className = 'rl'; EL.id = 'sa';
      EL.innerHTML =
        '<div class="rl-hd"><button class="tk tilbage" data-a="tilbage">' + ik('venstre') + 'Liste</button>' +
        '<h1>' + ik('mappe2') + 'Serviceaftaler</h1><span class="dato kun-pc">opslag og overblik · kun ledelsen</span><span class="fyld"></span>' +
        '<button class="tk" data-a="kartotek" title="Åbn fanen Kartotek i regnearket">' + ik('ark') + '<span class="kun-pc">Kartotek</span></button>' +
        '<button class="tk" data-a="opdater" title="Hent igen">' + ik('opdater') + '<span class="kun-pc">Opdater</span></button>' +
        '<button class="tk ikon" data-a="luk" title="Luk (Esc)">' + ik('luk') + '</button></div>' +
        '<div class="rl-wrap"><div class="rl-kpi"></div>' +
        '<div class="rl-bar"><div class="rl-sog">' + ik('sog') + '<input id="sa_q" placeholder="Søg kunde, adresse, ydelse, kontaktperson, telefon, SA-nr …" autocomplete="off"></div>' +
        '<div class="rl-seg"><button data-sort="kunde">A–Å</button><button data-sort="naeste">Næste besøg</button><button data-sort="vaerdi">Årlig værdi</button></div></div>' +
        '<div class="sa-chips"></div>' +
        '<div class="rl-krop"><div class="rl-liste"></div><div class="rl-det"></div></div></div>';
      document.body.appendChild(EL);
      EL.addEventListener('click', klik);
      EL.addEventListener('input', function (e) { if (e.target.id === 'sa_q') { Q = e.target.value; tegnListe(); } });
      document.body.style.overflow = 'hidden';
    }
    if (DATA) { tegnAlt(); } else { $('.rl-liste').innerHTML = '<div class="rl-skelet"></div><div class="rl-skelet"></div><div class="rl-skelet"></div><div class="rl-skelet"></div>'; $('.rl-det').innerHTML = ''; }
    hent();
    setTimeout(function () { var q = document.getElementById('sa_q'); if (q && window.innerWidth > 900) q.focus(); }, 50);
  }
  function luk() { if (EL) { EL.remove(); EL = null; document.body.style.overflow = ''; } }
  function hent() {
    return kald('aftaleListe', [S.pin]).then(function (r) {
      DATA = r; bygListe();
      if (VALGT && !find(VALGT)) VALGT = null;
      if (EL) tegnAlt();
    }).catch(function (e) { if (EL) $('.rl-liste').innerHTML = '<div class="rl-tom"><b>Kunne ikke hente aftalerne</b>' + esc(e.message) + '</div>'; });
  }
  function tegnAlt() { tegnKpi(); tegnChips(); tegnListe(); tegnDetalje(); }

  function tegnKpi() {
    if (!EL || !DATA) return;
    var t = idag(), aar = t.slice(0, 4), om30 = plusDage(t, 30);
    var iListe = LISTE.filter(function (a) { return a.iListe; });
    var omsaetning = iListe.reduce(function (s, a) { return s + (a.aar || 0); }, 0);
    var udfIAar = DATA.besoeg.filter(function (b) { return b.udfoert && b.udfoert.slice(0, 4) === aar; }).length;
    var kommende = LISTE.filter(function (a) { return a.naeste && (a.naeste.vores || a.naeste.plan) <= om30; }).length;
    var udenPris = LISTE.filter(function (a) { return a.pris == null; }).length;
    var udenDok = LISTE.filter(function (a) { return a.ingenDok; }).length;
    var ikkeListe = LISTE.filter(function (a) { return !a.iListe; }).length;
    function flise(f, titel, n, under, farve) {
      return '<button data-f="' + f + '" class="' + (FILTER === f ? 'on' : '') + '" style="--c:' + farve + '"><span class="t">' + titel + '</span><span class="n">' + n + '</span><span class="s">' + under + '</span></button>';
    }
    $('.rl-kpi').innerHTML =
      flise('liste', 'Aktive aftaler', iListe.length, LISTE.length + ' i kartoteket i alt', '#4f8cff') +
      flise('alle', 'Årlig værdi', kr(omsaetning).replace(' kr', '') + ' kr', 'aktive · ekskl. moms', '#1e9e5a') +
      flise('kommende', 'Besøg næste 30 dage', kommende, udfIAar + ' udført i ' + aar, '#f07a1a') +
      flise('pris', 'Mangler pris', udenPris, 'skriv prisen i Kartotek', '#d9a406') +
      flise('dok', 'Ingen aftaledokument', udenDok, 'find eller lav aftalen', '#e5484d') +
      flise('ikkeliste', 'Ikke i servicelisten', ikkeListe, 'aftale fundet – ingen besøg', '#8b5cf6');
    EL.querySelectorAll('[data-sort]').forEach(function (b) { b.className = b.getAttribute('data-sort') === SORT ? 'on' : ''; });
  }
  function tegnChips() {
    if (!EL || !DATA) return;
    var c = {};
    LISTE.forEach(function (a) { var k = a.kategori || 'Uden kategori'; c[k] = (c[k] || 0) + 1; });
    var keys = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
    $('.sa-chips').innerHTML = '<button data-kat="" class="' + (KAT ? '' : 'on') + '">Alle kategorier</button>' +
      keys.map(function (k) { return '<button data-kat="' + esc(k) + '" class="' + (KAT === k ? 'on' : '') + '">' + esc(k) + ' <small>' + c[k] + '</small></button>'; }).join('');
  }
  function raekke(a) {
    var n = a.naeste ? (a.naeste.vores || a.naeste.plan) : '';
    var farve = !a.iListe ? '#8b5cf6' : a.pris == null ? '#d9a406' : '#4f8cff';
    return '<button class="rl-r' + (VALGT === a.nogle ? ' valgt' : '') + '" data-k="' + esc(a.nogle) + '" style="--c:' + farve + '">' +
      '<span class="bar"></span><span style="min-width:0"><b>' + esc(a.kunde) + '</b><small>' + esc([a.ydelse, a.omraade].filter(Boolean).join(' · ')) + '</small></span>' +
      '<span class="h"><b>' + (n ? kortD(n) : '–') + '</b><small class="sa-r-v">' + (a.aar != null ? kr(a.aar) + '/år' : 'ingen pris') + '</small></span></button>';
  }
  function tegnListe() {
    if (!EL || !DATA) return;
    var l = synlige(), box = $('.rl-liste');
    if (!l.length) { box.innerHTML = '<div class="rl-tom"><b>Ingen aftaler fundet</b>Prøv et andet søgeord eller fjern filteret.</div>'; return; }
    var sum = l.reduce(function (s, a) { return s + (a.aar || 0); }, 0);
    box.innerHTML = '<div class="rl-gr" style="--c:var(--brand)"><i></i>' + l.length + ' aftaler<span>' + kr(sum) + '/år</span></div>' + l.map(raekke).join('');
    var v = box.querySelector('.valgt'); if (v && v.scrollIntoView) v.scrollIntoView({block: 'nearest'});
  }
  function arkLink(gid, r) { return DATA.arkUrl + '#gid=' + gid + (r ? '&range=A' + r : ''); }
  function statusKl(b) {
    if (b.udfoert || /Udført/i.test(b.status)) return ['udf', 'Udført' + (b.udfoert ? ' ' + kortD(b.udfoert) : '')];
    if (/Booket/i.test(b.status)) return ['bo', 'Booket'];
    if (/afventer/i.test(b.status)) return ['ka', 'Afventer svar'];
    if (/Forsøgt/i.test(b.status)) return ['fo', 'Forsøgt'];
    if (/Slettes|aflyst|Udskudt/i.test(b.status)) return ['mis', b.status];
    if ((b.vores || b.plan) < idag()) return ['mis', 'Ikke registreret udført'];
    return ['', b.status || 'Ikke kontaktet'];
  }
  function tegnDetalje() {
    if (!EL) return;
    var box = $('.rl-det'), a = VALGT ? find(VALGT) : null;
    EL.classList.toggle('detalje', !!a);
    if (!DATA) return;
    if (!a) { box.innerHTML = '<div class="rl-tom" style="padding-top:80px"><b>Søg eller vælg en aftale</b>Så ser du pris, hvad vi laver, kontakt og alle besøg på ét sted.</div>'; return; }
    var tlf = telefoner(a.kontakt), ml = mails(a.kontakt), n = a.naeste;
    var band = n ? '🗓️ Næste besøg ' + langD(n.vores || n.plan) + (n.til ? ' – ' + langD(n.til) : '') + ' · ' + statusKl(n)[1]
      : a.iListe ? '✅ Ingen kommende besøg i Service oversigt' : 'ℹ️ Aftale i kartoteket – ikke sat i servicelisten endnu';
    var bandFarve = n ? '#4f8cff' : a.iListe ? '#1e9e5a' : '#8b5cf6';
    var tags = (a.id ? '<span class="sa-tag">' + esc(a.id) + '</span>' : '') + (a.kategori ? '<span class="sa-tag">' + esc(a.kategori) + '</span>' : '') +
      '<span class="sa-tag ' + (a.ingenDok || a.kunService ? 'adv' : /Ældre/.test(a.status) ? 'rod' : 'ok') + '">' + esc(a.status || '–') + '</span>';
    var h = '<div class="rl-band" style="--c:' + bandFarve + '">' + esc(band) + '</div><div class="ind">' +
      '<h2>' + esc(a.kunde) + '</h2><div>' + tags + '</div>' +
      '<div class="rl-kontakt"><div class="navn">' + (a.adresse ? '📍 ' + esc(a.adresse) + (a.omraade ? ' · ' + esc(a.omraade) : '') + '\n' : a.omraade ? '📍 ' + esc(a.omraade) + '\n' : '') +
      (a.kontakt ? '👤 ' + esc(a.kontakt) : 'Ingen kontaktperson skrevet') + (a.ansvarlig ? '\n🧑‍🔧 Ansvarlig: ' + esc(a.ansvarlig) : '') + '</div><div class="kn">' +
      tlf.map(function (t) { return '<a class="rl-ring" href="tel:' + esc(t.nr) + '">' + ik('ring') + '<span>Ring ' + esc(t.navn || '') + ' <small>' + fmtNr(t.nr) + '</small></span></a>'; }).join('') +
      ml.map(function (m) { return '<a class="rl-ring mail" href="mailto:' + esc(m) + '?subject=' + encodeURIComponent('Serviceaftale – ' + a.kunde) + '">' + ik('brev') + '<span>Mail <small>' + esc(m) + '</small></span></a>'; }).join('') +
      (a.adresse ? '<a class="rl-ring mail" target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(a.adresse) + '">' + ik('rute') + '<span>Rute</span></a>' : '') +
      '</div></div>' +
      '<div class="rl-sektion">Økonomi</div><div class="rl-meta">' +
      '<div><small>Pris pr. besøg (ekskl. moms)</small><b>' + kr(a.pris) + '</b></div>' +
      '<div><small>Besøg pr. år</small><b>' + (a.besoeg || '–') + (a.maaneder ? ' <span style="font-weight:400;color:var(--svag)">· ' + esc(a.maaneder) + '</span>' : '') + '</b></div>' +
      '<div><small>Årlig værdi</small><b>' + kr(a.aar) + '</b></div>' +
      '<div><small>Est. tid pr. besøg</small><b>' + (a.timer != null ? tal(a.timer) + ' t' : '–') + '</b></div>' +
      '<div><small>Km fra kontoret</small><b>' + (a.km != null ? tal(a.km) + ' km' : '–') + '</b></div>' +
      '<div><small>Kr. pr. time</small><b>' + (a.pris != null && a.timer ? kr(a.pris / a.timer) : '–') + '</b></div></div>' +
      '<div class="rl-sektion">Hvad vi laver derude</div>' +
      '<div class="rl-note" style="border-left-color:var(--brand);background:var(--brandsvag);margin-top:0">🔧 ' + esc(a.ydelse || '–') + (a.antal ? '\nAntal anlæg/enheder: ' + esc(a.antal) : '') + (a.dok ? '\n📄 Aftaledokument: ' + esc(a.dok) : '') + '</div>' +
      (a.note ? '<div class="rl-note">📌 ' + esc(a.note) + '</div>' : '') +
      (a.tjek ? '<div class="sa-tjek"><b>Skal tjekkes</b><ul style="margin:4px 0 0;padding:0">' + a.tjek.split(/;\s*/).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="rl-sektion">Besøg (' + a.besoegListe.length + ')</div>' + besoegHtml(a) +
      rapportHtml(a) +
      historikHtml(a) +
      '<div class="sa-links">' + (a.raekke ? '<a class="tk" target="_blank" href="' + esc(arkLink(DATA.kartotekGid, a.raekke)) + '">' + ik('ark') + 'Ret i Kartotek</a>' : '') +
      (a.naeste ? '<a class="tk" target="_blank" href="' + esc(arkLink(a.naeste.gid, a.naeste.raekke)) + '">' + ik('kal') + 'Næste besøg i arket</a>' : '') + '</div>' +
      '</div><div class="rl-nav"><button class="tk" data-a="forrige">' + ik('venstre') + 'Forrige</button><button class="tk" data-a="naeste">Næste' + ik('hoejre') + '</button></div>';
    box.innerHTML = h; box.scrollTop = 0;
  }
  function besoegHtml(a) {
    if (!a.besoegListe.length) return '<div class="rl-hjaelp" style="font-size:13px">Ingen besøg i Service oversigt 2026–2028.</div>';
    return '<ul class="sa-bes">' + a.besoegListe.map(function (b) {
      var s = statusKl(b), d = b.vores || b.plan;
      return '<li class="' + (a.naeste === b ? 'naeste' : '') + '"><span><b>' + kortD(d) + (b.til ? '–' + kortD(b.til) : '') + '</b><small>' + (dato(d) ? UGEDAG[dato(d).getDay()] + '. · ' + esc(b.fane.replace('Service oversigt ', '')) : '') + '</small></span>' +
        '<span style="min-width:0"><span>' + esc(b.opgave || '–') + '</span>' + (b.note ? '<small>📌 ' + esc(b.note) + '</small>' : '') + '</span>' +
        '<span class="h" style="text-align:right"><span class="sa-st ' + s[0] + '">' + esc(s[1]) + '</span><br><a target="_blank" href="' + esc(arkLink(b.gid, b.raekke)) + '">åbn i arket ↗</a></span></li>';
    }).join('') + '</ul>';
  }
  function rapportHtml(a) {
    var l = a.rapporter || [];
    var h = '<div class="rl-sektion">Servicerapporter (' + l.length + ')</div>';
    if (!l.length) return h + '<div class="rl-hjaelp" style="font-size:13px">' + (DATA.rapporter && DATA.rapporter.fejl ? 'Kunne ikke hente rapporterne fra OneDrive.' : 'Ingen servicerapporter endnu. Rapporter fra Ventilux Pro dukker op her automatisk.') + '</div>';
    return h + '<ul class="sa-bes">' + l.map(function (r) {
      var d = dato(r.dato);
      return '<li><span><b>' + kortD(r.dato) + '</b><small>' + (d ? UGEDAG[d.getDay()] + '. · ' + d.getFullYear() : '') + '</small></span>' +
        '<span style="min-width:0"><span>📄 Servicerapport – ' + esc(r.kunde) + '</span><small>' + esc(r.fil) + (r.kb ? ' · ' + (r.kb > 1024 ? tal(r.kb / 1024) + ' MB' : r.kb + ' kB') : '') + '</small></span>' +
        '<span class="h" style="text-align:right"><a target="_blank" rel="noopener" href="' + esc(r.url) + '">Åbn PDF ↗</a></span></li>';
    }).join('') + '</ul>';
  }
  function historikHtml(a) {
    var l = [];
    a.besoegListe.slice().reverse().forEach(function (b) { (b.historik || []).forEach(function (x) { l.push(x); }); });
    if (!l.length) return '';
    return '<div class="rl-sektion">Kontakthistorik</div><ul class="rl-tl">' + l.slice(0, 15).map(function (x) {
      var m = String(x).match(/^(\d{2}\/\d{2}(?: \d{2}:\d{2})?)\s+(.*)$/);
      return '<li>' + (m ? '<small>' + esc(m[1]) + '</small>' + esc(m[2]) : esc(x)) + '</li>';
    }).join('') + '</ul>';
  }

  /* ---------- handlinger ---------- */
  function vaelg(k) { VALGT = k; tegnListe(); tegnDetalje(); }
  function flyt(d) {
    var l = synlige(); if (!l.length) return;
    var i = l.map(function (a) { return a.nogle; }).indexOf(VALGT);
    i = i < 0 ? 0 : Math.max(0, Math.min(l.length - 1, i + d));
    vaelg(l[i].nogle);
  }
  function klik(e) {
    var t = e.target.closest('[data-a],[data-k],[data-f],[data-sort],[data-kat]');
    if (!t || !EL.contains(t)) return;
    if (t.hasAttribute('data-k')) return vaelg(t.getAttribute('data-k'));
    if (t.hasAttribute('data-f')) { var f = t.getAttribute('data-f'); FILTER = FILTER === f ? 'alle' : f; tegnKpi(); tegnListe(); return; }
    if (t.hasAttribute('data-sort')) { SORT = t.getAttribute('data-sort'); tegnKpi(); tegnListe(); return; }
    if (t.hasAttribute('data-kat')) { KAT = t.getAttribute('data-kat'); tegnChips(); tegnListe(); return; }
    var a = t.getAttribute('data-a');
    if (a === 'luk') return luk();
    if (a === 'opdater') { toast('Henter …'); return hent(); }
    if (a === 'kartotek') { if (DATA) window.open(arkLink(DATA.kartotekGid), '_blank'); return; }
    if (a === 'tilbage') { VALGT = null; tegnListe(); tegnDetalje(); return; }
    if (a === 'forrige') return flyt(-1);
    if (a === 'naeste') return flyt(1);
  }
  document.addEventListener('keydown', function (e) {
    if (!EL) return;
    var skriv = /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '');
    if (e.key === 'Escape') { if (skriv && e.target.value) { e.target.value = ''; Q = ''; tegnListe(); return; } return luk(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); flyt(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); flyt(-1); }
    else if (e.key === 'Enter' && skriv && e.target.id === 'sa_q') { var l = synlige(); if (l[0]) vaelg(l[0].nogle); }
    else if (!skriv && e.key === '/') { e.preventDefault(); var q = document.getElementById('sa_q'); if (q) q.focus(); }
  });

  /* ---------- knap i topbaren + menu ---------- */
  var origTegn = window.tegn;
  window.tegn = function () {
    origTegn.apply(this, arguments);
    if (!admin()) return;
    var top = document.querySelector('.top-indre');
    if (top && !top.querySelector('.sa-knap')) {
      var b = document.createElement('button');
      b.className = 'tk sa-knap'; b.title = 'Serviceaftaler – opslag og overblik';
      b.innerHTML = ik('mappe2') + '<span class="kun-pc">Serviceaftaler</span>';
      b.onclick = aaben;
      top.insertBefore(b, top.querySelector('.rl-knap') || top.querySelector('.t-knap') || top.querySelector('[onclick="skiftTema()"]'));
    }
  };
  var origMenu = window.visMenu;
  window.visMenu = function () {
    origMenu();
    if (!admin()) return;
    var k = document.querySelector('#lag .knapper'); if (!k) return;
    var b = document.createElement('button'); b.className = 'k';
    b.innerHTML = ik('mappe2') + 'Serviceaftaler';
    b.onclick = aaben;
    k.insertBefore(b, k.children[1] || null);
  };
  if (S.data && document.querySelector('.top-indre')) window.tegn();

  window.VXAFT = {aaben: aaben, luk: luk};
})();
