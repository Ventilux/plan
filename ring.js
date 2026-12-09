/* Ventilux Plan – ring-ud-liste for serviceaftaler (kun ledelsen). Ingen data eller koder i denne fil – alt hentes efter PIN.
   Fuldskærms-side: overblik øverst, liste til venstre, kunden til højre med store knapper. Opkald logges i Service oversigt. */
(function () {
  var css = [
    '.rl{position:fixed;inset:0;z-index:40;background:var(--bg);display:flex;flex-direction:column;animation:op .15s ease-out}',
    '.rl *{box-sizing:border-box}',
    '.rl-hd{display:flex;align-items:center;gap:10px;padding:12px 20px;border-bottom:1px solid var(--linje);background:var(--flade)}',
    '.rl-hd h1{font-size:18px;margin:0;font-weight:650;display:flex;align-items:center;gap:8px}',
    '.rl-hd .dato{color:var(--svag);font-size:13px}',
    '.rl-hd .fyld{flex:1}',
    '.rl-wrap{flex:1;min-height:0;display:flex;flex-direction:column;max-width:1500px;width:100%;margin:0 auto;padding:16px 20px 0}',
    /* KPI-fliser */
    '.rl-kpi{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}',
    '.rl-kpi button{all:unset;cursor:pointer;background:var(--flade);border:1px solid var(--linje);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:2px;position:relative;overflow:hidden;transition:border-color .12s,background .12s}',
    '.rl-kpi button:hover{background:var(--hover)}',
    '.rl-kpi button.on{border-color:var(--c,var(--brand));box-shadow:0 0 0 1px var(--c,var(--brand)) inset}',
    '.rl-kpi button:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--c,transparent)}',
    '.rl-kpi .t{font-size:12px;color:var(--svag);font-weight:500}',
    '.rl-kpi .n{font-size:26px;font-weight:700;line-height:1.15;color:var(--tekst)}',
    '.rl-kpi .s{font-size:11.5px;color:var(--svagere)}',
    /* værktøjslinje */
    '.rl-bar{display:flex;gap:10px;align-items:center;margin:14px 0 10px;flex-wrap:wrap}',
    '.rl-sog{flex:1;min-width:220px;position:relative}',
    '.rl-sog input{width:100%;height:40px;border:1px solid var(--linje2);border-radius:10px;padding:0 12px 0 36px;background:var(--flade);color:var(--tekst);font-size:14.5px;outline:none}',
    '.rl-sog input:focus{border-color:var(--brand)}',
    '.rl-sog svg{position:absolute;left:12px;top:12px;color:var(--svag)}',
    '.rl-seg{display:inline-flex;background:var(--flade2);border:1px solid var(--linje);border-radius:10px;padding:3px}',
    '.rl-seg button{all:unset;cursor:pointer;padding:6px 12px;border-radius:7px;font-size:13px;color:var(--svag);font-weight:500}',
    '.rl-seg button.on{background:var(--flade);color:var(--tekst);box-shadow:var(--skygge),0 0 0 1px var(--linje)}',
    '.rl-hjaelp{font-size:12px;color:var(--svagere)}',
    /* krop */
    '.rl-krop{flex:1;min-height:0;display:grid;grid-template-columns:minmax(360px,440px) 1fr;gap:16px;padding-bottom:16px}',
    '.rl-liste{overflow:auto;background:var(--flade);border:1px solid var(--linje);border-radius:12px}',
    '.rl-gr{position:sticky;top:0;z-index:2;background:var(--flade2);border-bottom:1px solid var(--linje);padding:8px 14px;font-size:11.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--svag);display:flex;align-items:center;gap:8px}',
    '.rl-gr i{width:8px;height:8px;border-radius:9px;background:var(--c);display:inline-block}',
    '.rl-gr span{margin-left:auto;font-weight:600}',
    '.rl-r{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:4px 1fr auto;gap:12px;align-items:center;width:100%;padding:11px 14px 11px 0;border-bottom:1px solid var(--linje)}',
    '.rl-r:hover{background:var(--hover)}',
    '.rl-r.valgt{background:var(--brandsvag)}',
    '.rl-r .bar{align-self:stretch;background:var(--c);border-radius:0 3px 3px 0}',
    '.rl-r b{display:block;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.rl-r small{display:block;font-size:12.5px;color:var(--svag);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}',
    '.rl-r .h{text-align:right;min-width:86px}',
    '.rl-r .h b{font-size:13.5px}',
    '.rl-r .h small{color:var(--c)}',
    '.rl-pill{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:600;border-radius:999px;padding:1px 8px;border:1px solid var(--linje2);color:var(--svag);margin-top:4px;white-space:nowrap}',
    '.rl-pill.ka{color:#d99a06;border-color:rgba(217,154,6,.45)}.rl-pill.fo{color:#8a94a3}.rl-pill.us{color:var(--rod);border-color:rgba(229,72,77,.45)}',
    '.rl-tom{padding:40px 20px;text-align:center;color:var(--svag);font-size:14px}',
    '.rl-tom b{display:block;font-size:17px;color:var(--tekst);margin-bottom:4px}',
    /* detalje */
    '.rl-det{overflow:auto;background:var(--flade);border:1px solid var(--linje);border-radius:12px;padding:0 0 18px}',
    '.rl-band{padding:10px 22px;font-size:13.5px;font-weight:600;color:#fff;background:var(--c);display:flex;align-items:center;gap:8px;border-radius:11px 11px 0 0}',
    '.rl-det .ind{padding:16px 22px 0}',
    '.rl-det h2{margin:0;font-size:24px;font-weight:700;line-height:1.25}',
    '.rl-det .op{color:var(--svag);font-size:14px;margin-top:4px}',
    '.rl-kontakt{margin-top:16px;border:1px solid var(--linje);background:var(--flade2);border-radius:12px;padding:12px 14px}',
    '.rl-kontakt .navn{font-size:13px;color:var(--svag);margin-bottom:8px;white-space:pre-wrap;word-break:break-word}',
    '.rl-kontakt .kn{display:flex;gap:8px;flex-wrap:wrap}',
    '.rl-ring{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:10px;background:#1e9e5a;color:#fff;border-radius:10px;padding:10px 16px;font-weight:600;font-size:15px}',
    '.rl-ring:hover{filter:brightness(1.08)}',
    '.rl-ring small{font-weight:500;opacity:.85;font-size:13px}',
    '.rl-ring svg.i{width:18px;height:18px}',
    '.rl-ring.mail{background:var(--flade);color:var(--tekst);border:1px solid var(--linje2)}',
    '.rl-meta{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--linje);border:1px solid var(--linje);border-radius:12px;overflow:hidden;margin-top:14px}',
    '.rl-meta div{background:var(--flade);padding:10px 12px}',
    '.rl-meta small{display:block;font-size:11.5px;color:var(--svag);margin-bottom:2px}',
    '.rl-meta b{font-size:14px;font-weight:600}',
    '.rl-sektion{margin-top:20px;font-size:12px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--svag);margin-bottom:8px}',
    '.rl-note{margin-top:14px;padding:10px 12px;border-radius:10px;border:1px solid var(--linje);border-left:3px solid var(--service);background:var(--servicesvag);font-size:13.5px;white-space:pre-wrap}',
    '.rl-akt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
    '.rl-akt button{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid var(--linje2);background:var(--flade2);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:3px;min-height:68px;transition:background .1s,border-color .1s}',
    '.rl-akt button:hover{background:var(--hover);border-color:var(--c,var(--linje2))}',
    '.rl-akt button.on{border-color:var(--c);box-shadow:0 0 0 1px var(--c) inset}',
    '.rl-akt b{font-size:14.5px;display:flex;align-items:center;gap:8px}',
    '.rl-akt small{font-size:12px;color:var(--svag)}',
    '.rl-akt .e{font-size:17px;line-height:1}',
    '.rl-panel{margin-top:10px;border:1px solid var(--linje2);border-radius:12px;padding:14px;background:var(--flade2)}',
    '.rl-panel .rk{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}',
    '.rl-panel label{display:block;font-size:12px;color:var(--svag);margin-bottom:4px}',
    '.rl-panel input[type=date]{height:40px;border:1px solid var(--linje2);border-radius:9px;padding:0 10px;background:var(--flade);color:var(--tekst);font-size:14px}',
    '.rl-chip{all:unset;cursor:pointer;height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--linje2);background:var(--flade);font-size:13.5px;font-weight:500;display:inline-flex;align-items:center}',
    '.rl-chip:hover{border-color:var(--brand)}',
    '.rl-gem{all:unset;cursor:pointer;height:40px;padding:0 18px;border-radius:9px;background:var(--brand);color:#fff;font-weight:600;font-size:14px;display:inline-flex;align-items:center;gap:8px}',
    '.rl-gem.rod{background:var(--rod)}.rl-gem.gron{background:#1e9e5a}',
    '.rl-gem[disabled]{opacity:.5;pointer-events:none}',
    '.rl-txt{width:100%;min-height:62px;resize:vertical;border:1px solid var(--linje2);border-radius:10px;padding:10px 12px;background:var(--flade2);color:var(--tekst);font:inherit;font-size:14px;outline:none}',
    '.rl-txt:focus{border-color:var(--brand)}',
    '.rl-tl{list-style:none;margin:0;padding:0;border-left:2px solid var(--linje2);margin-left:6px}',
    '.rl-tl li{position:relative;padding:0 0 10px 16px;font-size:13.5px}',
    '.rl-tl li:before{content:"";position:absolute;left:-6px;top:5px;width:10px;height:10px;border-radius:9px;background:var(--flade);border:2px solid var(--linje2)}',
    '.rl-tl li:first-child:before{border-color:var(--brand);background:var(--brand)}',
    '.rl-tl small{display:block;color:var(--svag);font-size:12px}',
    '.rl-nav{display:flex;justify-content:space-between;gap:8px;margin:20px 22px 0;padding-top:14px;border-top:1px solid var(--linje)}',
    '.rl-dag li{display:grid;grid-template-columns:52px 1fr;gap:8px;padding:9px 14px;border-bottom:1px solid var(--linje);font-size:13.5px}',
    '.rl-dag li small{color:var(--svag)}',
    '.rl-dag{list-style:none;margin:0;padding:0}',
    '.rl-skelet{height:58px;margin:10px 14px;border-radius:10px;background:linear-gradient(90deg,var(--flade2),var(--hover),var(--flade2));background-size:200% 100%;animation:rlsk 1.2s infinite}',
    '@keyframes rlsk{0%{background-position:200% 0}100%{background-position:-200% 0}}',
    '.tk .rl-badge,.k .rl-badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;border-radius:999px;background:#e5484d;color:#fff;font-size:11px;font-weight:700;padding:0 5px}',
    '.k .rl-badge{margin-left:6px}',
    '#lag .knapper[style*="column"] .k{flex:0 0 auto}',
    '.rl .tilbage{display:none}',
    /* mobil */
    '@media (max-width:900px){',
    '  .rl-wrap{padding:10px 10px 0}',
    '  .rl-hd{padding:10px 12px}',
    '  .rl-kpi{grid-template-columns:repeat(3,1fr);gap:6px}',
    '  .rl-kpi button{padding:8px 10px;border-radius:10px}',
    '  .rl-kpi .n{font-size:20px}.rl-kpi .s{display:none}',
    '  .rl-hjaelp{display:none}',
    '  .rl-krop{grid-template-columns:1fr}',
    '  .rl-krop .rl-det{display:none}',
    '  .rl.detalje .rl-krop .rl-det{display:block}',
    '  .rl.detalje .rl-krop .rl-liste,.rl.detalje .rl-kpi,.rl.detalje .rl-bar{display:none}',
    '  .rl.detalje .tilbage{display:inline-flex}',
    '  .rl-akt{grid-template-columns:repeat(2,1fr)}',
    '  .rl-meta{grid-template-columns:repeat(2,1fr)}',
    '  .rl-det h2{font-size:20px}',
    '  .rl-det .ind{padding:14px 14px 0}.rl-nav{margin:18px 14px 0}.rl-band{padding:10px 14px}',
    '}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  IK.ring = IK.ring || IK.tlf;
  IK.sog = IK.sog || '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>';
  IK.luk = IK.luk || '<path d="M18 6 6 18M6 6l12 12"/>';
  IK.brev = IK.brev || '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>';

  var GRP = {
    over: {navn: 'Besøgsdato overskredet', kort: 'Overskredet', c: '#e5484d', s: 'besøget skulle have været'},
    nu: {navn: 'Ring i dag', kort: 'Ring i dag', c: '#f07a1a', s: 'skal ringes nu'},
    '14': {navn: 'Inden for 14 dage', kort: 'Næste 14 dage', c: '#d9a406', s: 'ring snart'},
    '30': {navn: 'Inden for 30 dage', kort: 'Næste 30 dage', c: '#8a94a3', s: 'kommer op'}
  };
  var ORDEN = ['over', 'nu', '14', '30'];
  var UGEDAG = ['søn', 'man', 'tir', 'ons', 'tor', 'fre', 'lør'];
  var MD = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

  var DATA = null, Q = '', FILTER = 'alle', SORT = 'haster', VALGT = null, AABEN = null, TRAVL = false, henter = false;
  var EL = null;

  /* ---------- hjælpere ---------- */
  function kald(fn, args) {
    return fetch(API, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({fn: fn, args: args})})
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (r) { if (r && r.__fejl) throw new Error(r.__fejl); if (r && r.fejl) throw new Error(r.fejl); return r; });
  }
  function admin() { return S.rolle === 'admin'; }
  function mig() { return (S.data && S.data.mig) || S.person || ''; }
  function nogle(a) { return a.fane + '#' + a.raekke; }
  function gruppe(a) { return a.dageTil < 0 ? 'over' : a.gruppe; }
  function dato(t) { var s = String(t || '').split('-'); return s.length === 3 ? new Date(+s[0], +s[1] - 1, +s[2]) : null; }
  function kortD(t) { var d = dato(t); return d ? d.getDate() + '/' + (d.getMonth() + 1) : '–'; }
  function langD(t) { var d = dato(t); return d ? UGEDAG[d.getDay()] + '. ' + d.getDate() + '. ' + MD[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') : '–'; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function omDage(n) { var d = new Date(); d.setDate(d.getDate() + n); return iso(d); }
  function naesteHverdag(n) { var d = new Date(); d.setDate(d.getDate() + n); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1); return iso(d); }
  function dageTekst(n) { return n === 0 ? 'i dag' : n === 1 ? 'i morgen' : n > 0 ? 'om ' + n + ' dage' : (-n) + ' dage over'; }
  function fmtNr(nr) { return nr.length === 8 ? nr.replace(/(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4') : nr; }
  function telefoner(t) {               // "Michael 6168 1357 / Lis 22 33 44 55" -> [{navn, nr}]
    var ud = [], re = /(\+?45\s?)?(\d{2}\s?\d{2}\s?\d{2}\s?\d{2})/g, m, sidst = 0;
    t = String(t || '');
    while ((m = re.exec(t))) {
      var foer = t.slice(sidst, m.index).replace(/[\/,;:()-]+$/g, '').trim().split(/[,;\/]/).pop().trim();
      if (!/[a-zæøå]/i.test(foer)) foer = '';
      ud.push({navn: foer, nr: m[2].replace(/\s/g, '')}); sidst = re.lastIndex;
    }
    return ud;
  }
  function mails(t) { return String(t || '').match(/[^\s()<>,;]+@[^\s()<>,;]+\.[a-z]{2,}/gi) || []; }
  function statusKl(s) { return /afventer/i.test(s) ? 'ka' : /Forsøgt/i.test(s) ? 'fo' : /Udskudt/i.test(s) ? 'us' : ''; }
  function venter(a) { return /afventer|Forsøgt/i.test(a.status); }
  function $(s) { return EL ? EL.querySelector(s) : null; }

  /* ---------- data ---------- */
  function synlige() {
    if (!DATA) return [];
    var q = Q.toLowerCase().trim();
    var l = DATA.liste.filter(function (a) {
      if (q && (a.kunde + ' ' + a.opgave + ' ' + a.kontakt + ' ' + a.ansvarlig + ' ' + a.kategori).toLowerCase().indexOf(q) < 0) return false;
      if (FILTER === 'venter') return venter(a);
      if (FILTER !== 'alle' && FILTER !== 'idag') return gruppe(a) === FILTER;
      return true;
    });
    l.sort(function (a, b) {
      if (SORT === 'kunde') return a.kunde.localeCompare(b.kunde, 'da');
      if (SORT === 'dato') return a.plan < b.plan ? -1 : a.plan > b.plan ? 1 : 0;
      var ga = ORDEN.indexOf(gruppe(a)), gb = ORDEN.indexOf(gruppe(b));
      if (ga !== gb) return ga - gb;
      return a.forfald < b.forfald ? -1 : a.forfald > b.forfald ? 1 : a.plan < b.plan ? -1 : 1;
    });
    return l;
  }
  function find(k) { return DATA ? DATA.liste.filter(function (a) { return nogle(a) === k; })[0] : null; }
  function taelGrupper() {
    var t = {over: 0, nu: 0, '14': 0, '30': 0, venter: 0};
    (DATA ? DATA.liste : []).forEach(function (a) { t[gruppe(a)]++; if (venter(a)) t.venter++; });
    return t;
  }
  function antalNu() { var t = taelGrupper(); return t.over + t.nu; }

  /* ---------- side ---------- */
  function aaben() {
    if (!admin()) return toast('Kun ledelsen');
    if (typeof lukArk === 'function') lukArk();
    if (!EL) {
      EL = document.createElement('div'); EL.className = 'rl'; EL.id = 'rl';
      EL.innerHTML =
        '<div class="rl-hd"><button class="tk tilbage" data-a="tilbage">' + ik('venstre') + 'Liste</button>' +
        '<h1>' + ik('ring') + 'Ring-ud-liste</h1><span class="dato kun-pc">' + esc(langD(iso(new Date()))) + ' · serviceaftaler</span><span class="fyld"></span>' +
        '<button class="tk" data-a="opdater" title="Hent listen igen">' + ik('opdater') + '<span class="kun-pc">Opdater</span></button>' +
        '<button class="tk ikon" data-a="luk" title="Luk (Esc)">' + ik('luk') + '</button></div>' +
        '<div class="rl-wrap"><div class="rl-kpi"></div>' +
        '<div class="rl-bar"><div class="rl-sog">' + ik('sog') + '<input id="rl_q" placeholder="Søg kunde, adresse, kontaktperson, telefon …" autocomplete="off"></div>' +
        '<div class="rl-seg" data-grp="sort"><button data-sort="haster">Mest haster</button><button data-sort="dato">Besøgsdato</button><button data-sort="kunde">A–Å</button></div>' +
        '<span class="rl-hjaelp">↑ ↓ for at bladre · / for at søge · Esc lukker</span></div>' +
        '<div class="rl-krop"><div class="rl-liste"></div><div class="rl-det"></div></div></div>';
      document.body.appendChild(EL);
      EL.addEventListener('click', klik);
      EL.addEventListener('input', function (e) { if (e.target.id === 'rl_q') { Q = e.target.value; tegnListe(); } });
      document.body.style.overflow = 'hidden';
    }
    tegnKpi(); tegnListe(); tegnDetalje();
    if (!DATA) { $('.rl-liste').innerHTML = '<div class="rl-skelet"></div><div class="rl-skelet"></div><div class="rl-skelet"></div><div class="rl-skelet"></div>'; }
    hent();
  }
  function luk() { if (EL) { EL.remove(); EL = null; document.body.style.overflow = ''; } AABEN = null; opdaterBadge(); }

  function hent() {
    return kald('ringListe', [S.pin]).then(function (r) {
      DATA = r;
      if (VALGT && !find(VALGT)) VALGT = null;
      if (!VALGT && window.innerWidth > 900) { var l = synlige(); if (l[0]) VALGT = nogle(l[0]); }
      if (EL) { tegnKpi(); tegnListe(); tegnDetalje(); }
      opdaterBadge();
    }).catch(function (e) {
      if (EL) $('.rl-liste').innerHTML = '<div class="rl-tom"><b>Kunne ikke hente listen</b>' + esc(e.message) + '</div>';
    });
  }

  function tegnKpi() {
    if (!EL) return;
    var t = taelGrupper(), dag = DATA && DATA.idagLog ? DATA.idagLog.length : 0;
    var booket = DATA && DATA.idagLog ? DATA.idagLog.filter(function (x) { return /Booket/.test(x.tekst); }).length : 0;
    function flise(f, titel, n, under, farve) {
      return '<button data-f="' + f + '" class="' + (FILTER === f ? 'on' : '') + '" style="--c:' + farve + '"><span class="t">' + titel + '</span><span class="n">' + (DATA ? n : '–') + '</span><span class="s">' + under + '</span></button>';
    }
    $('.rl-kpi').innerHTML =
      flise('over', 'Overskredet', t.over, 'besøgsdato passeret', GRP.over.c) +
      flise('nu', 'Ring i dag', t.nu, 'senest-dato nået', GRP.nu.c) +
      flise('14', 'Næste 14 dage', t['14'], 'ring snart', GRP['14'].c) +
      flise('30', 'Næste 30 dage', t['30'], 'kommer op', GRP['30'].c) +
      flise('venter', 'Venter på svar', t.venter, 'forsøgt / afventer', '#8b5cf6') +
      flise('idag', 'Dine opkald i dag', dag, booket + ' booket i dag', '#1e9e5a');
    EL.querySelectorAll('[data-sort]').forEach(function (b) { b.className = b.getAttribute('data-sort') === SORT ? 'on' : ''; });
  }

  function raekke(a) {
    var g = gruppe(a), c = GRP[g].c, kl = statusKl(a.status);
    var pill = '';
    if (a.forsoeg) pill += '<span class="rl-pill fo">🔁 ' + a.forsoeg + ' forsøg</span> ';
    if (kl === 'ka') pill += '<span class="rl-pill ka">Afventer svar</span>';
    else if (kl === 'us') pill += '<span class="rl-pill us">Udskudt / aflyst</span>';
    return '<button class="rl-r' + (VALGT === nogle(a) ? ' valgt' : '') + '" data-k="' + esc(nogle(a)) + '" style="--c:' + c + '">' +
      '<span class="bar"></span><span style="min-width:0"><b>' + esc(a.kunde) + '</b><small>' + esc(a.opgave || a.kategori || '') + '</small>' + (pill ? '<div>' + pill + '</div>' : '') + '</span>' +
      '<span class="h"><b>' + kortD(a.plan) + '</b><small>' + dageTekst(a.dageTil) + '</small></span></button>';
  }

  function tegnListe() {
    if (!EL || !DATA) return;
    var box = $('.rl-liste');
    if (FILTER === 'idag') {
      var log = DATA.idagLog || [];
      box.innerHTML = '<div class="rl-gr" style="--c:#1e9e5a"><i></i>Dine opkald i dag<span>' + log.length + '</span></div>' +
        (log.length ? '<ul class="rl-dag">' + log.map(function (x) { return '<li><small>' + esc(x.tid) + '</small><span><b>' + esc(x.kunde) + '</b><br><small>' + esc(x.tekst) + '</small></span></li>'; }).join('') + '</ul>'
          : '<div class="rl-tom"><b>Ingen opkald logget i dag endnu</b>Når I trykker på en knap ude til højre, dukker opkaldet op her.</div>');
      return;
    }
    var l = synlige(), h = '';
    if (!l.length) {
      box.innerHTML = '<div class="rl-tom"><b>' + (Q ? 'Ingen fundet' : 'Alt er klaret 🎉') + '</b>' + (Q ? 'Prøv et andet søgeord.' : 'Der er ingen aftaler i denne gruppe lige nu.') + '</div>';
      return;
    }
    if (SORT === 'haster') {
      ORDEN.forEach(function (g) {
        var del = l.filter(function (a) { return gruppe(a) === g; });
        if (!del.length) return;
        h += '<div class="rl-gr" style="--c:' + GRP[g].c + '"><i></i>' + GRP[g].navn + '<span>' + del.length + '</span></div>' + del.map(raekke).join('');
      });
    } else h = l.map(raekke).join('');
    box.innerHTML = h;
    var v = box.querySelector('.valgt'); if (v && v.scrollIntoView) v.scrollIntoView({block: 'nearest'});
  }

  function bandTekst(a) {
    var g = gruppe(a);
    if (g === 'over') return '⚠️ Besøget skulle have været ' + langD(a.plan) + ' – ' + (-a.dageTil) + ' dage siden. Ring og find en ny dato.';
    if (g === 'nu') return '📞 Ring i dag – besøget er ' + langD(a.plan) + ' (' + dageTekst(a.dageTil) + ')';
    return '🗓️ Ring senest ' + langD(a.forfald) + ' – besøget er ' + langD(a.plan);
  }

  function tegnDetalje() {
    if (!EL) return;
    var box = $('.rl-det'), a = VALGT ? find(VALGT) : null;
    EL.classList.toggle('detalje', !!a);
    if (!DATA) { box.innerHTML = '<div class="rl-skelet" style="height:120px;margin:22px"></div>'; return; }
    if (!a) { box.innerHTML = '<div class="rl-tom" style="padding-top:80px"><b>Vælg en kunde i listen</b>Så ser du kontaktinfo, historik og knapperne til at logge opkaldet.</div>'; return; }
    var g = gruppe(a), c = GRP[g].c, tlf = telefoner(a.kontakt), ml = mails(a.kontakt);
    var h = '<div class="rl-band" style="--c:' + c + '">' + esc(bandTekst(a)) + '</div><div class="ind">' +
      '<h2>' + esc(a.kunde) + '</h2><div class="op">' + esc([a.opgave, a.kategori].filter(Boolean).join(' · ')) + '</div>' +
      '<div class="rl-kontakt"><div class="navn">' + (a.kontakt ? esc(a.kontakt) : 'Ingen kontaktperson skrevet i arket – tilføj den i Service oversigt.') + '</div><div class="kn">' +
      tlf.map(function (t) { return '<a class="rl-ring" href="tel:' + esc(t.nr) + '">' + ik('ring') + '<span>Ring ' + esc(t.navn || '') + ' <small>' + fmtNr(t.nr) + '</small></span></a>'; }).join('') +
      ml.map(function (m) { return '<a class="rl-ring mail" href="mailto:' + esc(m) + '?subject=' + encodeURIComponent('Serviceaftale – ' + a.kunde) + '">' + ik('brev') + '<span>Mail <small>' + esc(m) + '</small></span></a>'; }).join('') +
      '</div></div>' +
      '<div class="rl-meta">' +
      '<div><small>Besøg planlagt</small><b>' + esc(langD(a.plan)) + '</b></div>' +
      '<div><small>Ring senest</small><b>' + esc(langD(a.senest)) + '</b></div>' +
      '<div><small>Status</small><b>' + esc(a.status || 'Ikke kontaktet') + '</b></div>' +
      '<div><small>Sidst kontaktet</small><b>' + (a.kontaktet ? esc(langD(a.kontaktet)) : 'Aldrig') + '</b></div>' +
      '<div><small>Forsøg uden svar</small><b>' + (a.forsoeg || 0) + '</b></div>' +
      '<div><small>Ansvarlig</small><b>' + esc(a.ansvarlig || '–') + '</b></div></div>' +
      (a.note ? '<div class="rl-note">📌 ' + esc(a.note) + '</div>' : '') +
      '<div class="rl-sektion">Hvad skete der?</div>' +
      '<textarea class="rl-txt" id="rl_note" placeholder="Note til loggen (valgfri) – fx \'Talte med Michael, ok med formiddag\'"></textarea>' +
      '<div class="rl-akt" style="margin-top:8px">' +
      akt('booket', '✅', 'Booket', 'vælg besøgsdato', '#1e9e5a') +
      akt('intetsvar', '📵', 'Intet svar', 'gemmes med det samme', '#8a94a3') +
      akt('afventer', '💬', 'Fik fat – venter', 'de vender tilbage', '#d99a06') +
      akt('igen', '⏰', 'Ring igen …', 'vælg dag', '#4f8cff') +
      akt('mail', '✉️', 'Mail/sms sendt', 'gemmes med det samme', '#8b5cf6') +
      akt('opsagt', '⛔', 'Opsagt', 'ønsker ikke besøg', '#e5484d') +
      '</div>' + panel(a) +
      '<div style="margin-top:8px;text-align:right"><button class="rl-chip" data-a="note">📝 Gem kun noten</button></div>' +
      '<div class="rl-sektion">Historik</div>' + historik(a) + '</div>' +
      '<div class="rl-nav"><button class="tk" data-a="forrige">' + ik('venstre') + 'Forrige</button><span class="rl-hjaelp" style="align-self:center">' + esc(a.fane) + ', række ' + a.raekke + '</span><button class="tk" data-a="naeste">Næste' + ik('hoejre') + '</button></div>';
    box.innerHTML = h;
    box.scrollTop = 0;
  }
  function akt(id, e, t, s, c) {
    return '<button data-u="' + id + '" class="' + (AABEN === id ? 'on' : '') + '" style="--c:' + c + '"><b><span class="e">' + e + '</span>' + t + '</b><small>' + s + '</small></button>';
  }
  function panel(a) {
    if (AABEN === 'booket') {
      var fra = a.plan >= iso(new Date()) ? a.plan : '';
      return '<div class="rl-panel"><div class="rk"><div><label>Besøgsdato (fra)</label><input type="date" id="rl_fra" value="' + fra + '"></div>' +
        '<div><label>Til dato (hvis flere dage)</label><input type="date" id="rl_til"></div>' +
        '<button class="rl-gem gron" data-a="gem-booket">✅ Gem booking</button></div></div>';
    }
    if (AABEN === 'igen') {
      return '<div class="rl-panel"><label>Hvornår skal vi ringe igen?</label><div class="rk">' +
        [['I morgen', naesteHverdag(1)], ['Om 3 dage', naesteHverdag(3)], ['Næste uge', naesteHverdag(7)], ['Om 14 dage', naesteHverdag(14)]].map(function (x) {
          return '<button class="rl-chip" data-igen="' + x[1] + '">' + x[0] + ' <span style="color:var(--svag);margin-left:6px">' + kortD(x[1]) + '</span></button>';
        }).join('') +
        '<input type="date" id="rl_igen"><button class="rl-gem" data-a="gem-igen">Gem</button></div></div>';
    }
    if (AABEN === 'opsagt') {
      return '<div class="rl-panel" style="border-color:rgba(229,72,77,.5)"><div style="font-size:14px;margin-bottom:10px">Aftalen markeres <b>"Slettes"</b> i Service oversigt og forsvinder fra listen og renseplanen. Skriv gerne hvorfor i noten ovenfor.</div>' +
        '<button class="rl-gem rod" data-a="gem-opsagt">⛔ Ja, markér som opsagt</button> <button class="rl-chip" data-a="annuller">Fortryd</button></div>';
    }
    return '';
  }
  function historik(a) {
    var l = (a.historik || []).filter(function (x) { return String(x).trim(); });
    if (!l.length) return '<div class="rl-hjaelp" style="font-size:13px">Ingen kontakt endnu.</div>';
    return '<ul class="rl-tl">' + l.map(function (x) {
      var m = String(x).match(/^(\d{2}\/\d{2}(?: \d{2}:\d{2})?)\s+(.*)$/);
      return '<li>' + (m ? '<small>' + esc(m[1]) + '</small>' + esc(m[2]) : esc(x)) + '</li>';
    }).join('') + '</ul>';
  }

  /* ---------- handlinger ---------- */
  function vaelg(k) { VALGT = k; AABEN = null; tegnListe(); tegnDetalje(); }
  function flyt(d) {
    var l = synlige(); if (!l.length) return;
    var i = l.map(nogle).indexOf(VALGT);
    i = i < 0 ? 0 : Math.max(0, Math.min(l.length - 1, i + d));
    vaelg(nogle(l[i]));
  }
  function v(id) { var e = document.getElementById(id); return e ? e.value : ''; }
  function send(udfald, ekstra) {
    var a = find(VALGT); if (!a || TRAVL) return;
    var d = {fane: a.fane, raekke: a.raekke, kunde: a.kunde, udfald: udfald, navn: mig(), note: v('rl_note')};
    for (var k in ekstra || {}) d[k] = ekstra[k];
    if (udfald === 'note' && !d.note.trim()) return toast('Skriv en note først');
    var l = synlige().map(nogle), i = l.indexOf(VALGT), naeste = l[i + 1] || l[i - 1] || null;
    TRAVL = true; EL.querySelectorAll('.rl-det button').forEach(function (b) { b.disabled = true; b.style.opacity = .6; });
    kald('ringLog', [S.pin, d]).then(function () {
      var tekst = {booket: 'Booket ✓', intetsvar: 'Intet svar – logget', afventer: 'Logget – venter på svar', igen: 'Ring igen ' + kortD(d.dato), mail: 'Mail/sms logget', opsagt: 'Markeret som opsagt', note: 'Note gemt'}[udfald];
      toast(tekst + ' · ' + a.kunde);
      AABEN = null;
      if (udfald !== 'note') VALGT = naeste;          // videre til næste kunde
      return hent();
    }).catch(function (e) { toast(e.message); tegnDetalje(); }).then(function () { TRAVL = false; });
  }
  function klik(e) {
    var t = e.target.closest('[data-a],[data-k],[data-f],[data-sort],[data-u],[data-igen]');
    if (!t || !EL.contains(t)) return;
    if (t.hasAttribute('data-k')) return vaelg(t.getAttribute('data-k'));
    if (t.hasAttribute('data-f')) { var f = t.getAttribute('data-f'); FILTER = FILTER === f ? 'alle' : f; tegnKpi(); tegnListe(); return; }
    if (t.hasAttribute('data-sort')) { SORT = t.getAttribute('data-sort'); tegnKpi(); tegnListe(); return; }
    if (t.hasAttribute('data-igen')) return send('igen', {dato: t.getAttribute('data-igen')});
    if (t.hasAttribute('data-u')) {
      var u = t.getAttribute('data-u');
      if (u === 'booket' || u === 'igen' || u === 'opsagt') { var n = v('rl_note'); AABEN = AABEN === u ? null : u; tegnDetalje(); var ne = document.getElementById('rl_note'); if (ne) ne.value = n; var fo = EL.querySelector('.rl-panel input,.rl-panel button'); if (fo) fo.focus(); return; }
      return send(u, {});
    }
    var a = t.getAttribute('data-a');
    if (a === 'luk') return luk();
    if (a === 'opdater') { toast('Henter …'); return hent(); }
    if (a === 'tilbage') { VALGT = null; tegnListe(); tegnDetalje(); return; }
    if (a === 'forrige') return flyt(-1);
    if (a === 'naeste') return flyt(1);
    if (a === 'annuller') { AABEN = null; return tegnDetalje(); }
    if (a === 'note') return send('note', {});
    if (a === 'gem-booket') { if (!v('rl_fra')) return toast('Vælg en dato'); return send('booket', {dato: v('rl_fra'), til: v('rl_til')}); }
    if (a === 'gem-igen') { if (!v('rl_igen')) return toast('Vælg en dato'); return send('igen', {dato: v('rl_igen')}); }
    if (a === 'gem-opsagt') return send('opsagt', {});
  }
  document.addEventListener('keydown', function (e) {
    if (!EL) return;
    var skriv = /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '');
    if (e.key === 'Escape') { if (skriv) { e.target.blur(); return; } if (AABEN) { AABEN = null; return tegnDetalje(); } return luk(); }
    if (skriv) return;
    if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); flyt(1); }
    else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); flyt(-1); }
    else if (e.key === '/') { e.preventDefault(); var q = document.getElementById('rl_q'); if (q) q.focus(); }
  });

  /* ---------- badge, topbar-knap og menu ---------- */
  function opdaterBadge() {
    var n = antalNu();
    document.querySelectorAll('.rl-badge').forEach(function (b) { b.textContent = n; b.style.display = n ? '' : 'none'; });
  }
  function hentBadge() {
    if (henter || !admin() || !S.pin || EL) return;
    henter = true;
    kald('ringListe', [S.pin]).then(function (r) { DATA = r; opdaterBadge(); }).catch(function () {}).then(function () { henter = false; });
  }
  var origTegn = window.tegn;
  window.tegn = function () {
    origTegn.apply(this, arguments);
    if (!admin()) return;
    var top = document.querySelector('.top-indre');
    if (top && !top.querySelector('.rl-knap')) {
      var b = document.createElement('button');
      b.className = 'tk rl-knap'; b.title = 'Ring-ud-liste (serviceaftaler)';
      b.innerHTML = ik('ring') + '<span class="kun-pc">Ring-ud-liste</span><span class="rl-badge" style="display:none"></span>';
      b.onclick = aaben;
      top.insertBefore(b, top.querySelector('.t-knap') || top.querySelector('[onclick="skiftTema()"]'));
    }
    if (DATA) opdaterBadge(); else hentBadge();
  };
  setInterval(hentBadge, 15 * 60 * 1000);
  var origMenu = window.visMenu;
  window.visMenu = function () {
    origMenu();
    if (!admin()) return;
    var k = document.querySelector('#lag .knapper'); if (!k) return;
    var b = document.createElement('button'); b.className = 'k';
    b.innerHTML = ik('ring') + 'Ring-ud-liste<span class="rl-badge" style="display:none"></span>';
    b.onclick = aaben;
    k.insertBefore(b, k.children[0] || null);
    if (DATA) opdaterBadge(); else hentBadge();
  };
  if (S.data && document.querySelector('.top-indre')) window.tegn();

  window.VXRING = {aaben: aaben, luk: luk};
})();
