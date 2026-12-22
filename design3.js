/* Ventilux Plan – design 3 (testversion). Slås til med ?design=3 og fra med ?design=1 (huskes på enheden).
   Ny opbygning: sidemenu, søg/kommandolinje (Ctrl+K), ugetavle med sammenhængende bjælker,
   "hvor er holdet i dag", ny mobil-navigation og animationer. Ændrer ingen data – kun visningen. */
(function () {
  var q = (location.search.match(/[?&]design=(\d)/) || [])[1];
  try { if (q) localStorage.setItem('vxplan_design', q); } catch (e) {}
  var valgt; try { valgt = localStorage.getItem('vxplan_design'); } catch (e) {}
  if (valgt !== '3') return;
  var R = document.documentElement;
  R.setAttribute('data-design', '3');
  var meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = '#07080c';

  /* ---------- ikoner ---------- */
  var I = {
    plan: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M7 13h4M7 17h7"/>',
    ring: IK.tlf, aft: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    tid: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>', foto: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
    adr: '<path d="M3 21h18M5 21V8l7-5 7 5v13M10 21v-6h4v6"/>', ark: IK.ark, kal: IK.kal, sol: IK.sol, maane: IK.maane, ud: IK.ud,
    sog: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', plus: IK.plus, ven: IK.venstre, hoe: IK.hoejre, mere: IK.mere,
    fold: '<path d="M9 4v16M15 9l-3 3 3 3"/><rect x="3" y="4" width="18" height="16" rx="3"/>', pin: IK.pin, person: IK.person, uge: IK.uge, dag: IK.i_dag, print: IK.print, pil: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  function ic(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (I[n] || IK[n] || '') + '</svg>'; }
  var admin = function () { return S.rolle === 'admin'; };

  /* ---------- farver (person og adresse) ---------- */
  var PERS = [217, 152, 24, 292, 188, 330, 45, 265, 172, 8, 128, 310];
  var HUES = [210, 262, 186, 146, 326, 292, 236, 166, 350, 120, 198, 276];
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function sted(t) { return String(t || '').toLowerCase().replace(/^rest\s+/, '').split(/[\/,(]| - /)[0].replace(/\d.*$/, '').replace(/[^a-zæøå ]/g, '').trim(); }
  var STEDF = {};                                         // adresser i perioden får hver sin farve (i rækkefølge)
  function byggStedFarver() {
    STEDF = {}; var n = 0;
    (S.data ? S.data.dage : []).forEach(function (d) { d.opgaver.forEach(function (o) { var k = sted(o.tekst); if (k && !erFri(o.tekst) && STEDF[k] == null) STEDF[k] = HUES[n++ % HUES.length]; }); });
  }
  function hueSted(t) { var s = sted(t); return !s ? 220 : STEDF[s] != null ? STEDF[s] : HUES[hash(s) % HUES.length]; }
  function hueP(p) { var i = (S.personer || []).indexOf(p); return i >= 0 ? PERS[i % PERS.length] : PERS[hash(p) % PERS.length]; }
  function avp(p, kl) { return '<span class="av d3av ' + (kl || '') + '" style="--h:' + hueP(p) + '" title="' + esc(p) + '">' + esc(init(p)) + '</span>'; }
  function farvAlle() {
    document.querySelectorAll('.personer .chip').forEach(function (c) {      // avatar i personvælgeren
      if (c.querySelector('.av') || c.querySelector('svg')) return;
      var n = c.textContent.trim(); if (n) c.insertAdjacentHTML('afterbegin', avp(n));
    });
    document.querySelectorAll('.av:not(.d3av)').forEach(function (a) {
      var p = (S.personer || []).filter(function (x) { return init(x) === a.textContent; })[0];
      a.style.setProperty('--h', p ? hueP(p) : 220);
    });
    document.querySelectorAll('.raekke:not(.service)').forEach(function (r) { var t = r.querySelector('.titel'); if (t) r.style.setProperty('--h', hueSted(t.textContent)); });
  }

  /* ---------- sidemenu ---------- */
  function navPunkter() {
    var a = admin(), l = [{id: 'plan', ik: 'plan', t: 'Plan', f: function () { lukOverlays(); }}];
    if (a) {
      l.push({id: 'ring', ik: 'ring', t: 'Ring-ud-liste', badge: 'rl-badge', f: function () { window.VXRING && VXRING.aaben(); }});
      l.push({id: 'aft', ik: 'aft', t: 'Serviceaftaler', f: function () { window.VXAFT && VXAFT.aaben(); }});
    }
    l.push({id: 'tid', ik: 'tid', t: a ? 'Timeoverblik' : 'Mine timer', f: function () { window.VXT && VXT.aabn(); }});
    l.push({id: 'foto', ik: 'foto', t: a ? 'Fotorapporter' : 'Mine fotorapporter', f: function () { window.VXR && VXR.liste(); }});
    if (a) l.push({id: 'adr', ik: 'adr', t: 'Adressekort', f: function () { window.VXA && VXA.liste(''); }});
    if (S.person && S.data && S.data.noegler) l.push({id: 'kal', ik: 'kal', t: 'Kalender på telefonen', f: function () { visKalender(); }});
    if (a && S.data && S.data.renseplan) l.push({id: 'rp', ik: 'ark', t: 'Renseplan (regneark)', ekstern: true, f: function () { window.open(S.data.renseplan, '_blank'); }});
    return l;
  }
  var AKTIV = 'plan';
  function byggSide() {
    var el = document.getElementById('d3-side');
    if (!el) {
      el = document.createElement('aside'); el.id = 'd3-side';
      document.body.appendChild(el);
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-nav]'); if (!b) return;
        var id = b.getAttribute('data-nav');
        if (id === 'sog') return palet();
        if (id === 'fold') { R.classList.toggle('d3-smal'); try { localStorage.setItem('vxplan_d3smal', R.classList.contains('d3-smal') ? '1' : ''); } catch (x) {} return; }
        if (id === 'tema') return skiftTema();
        if (id === 'ud') return logUd();
        var p = navPunkter().filter(function (x) { return x.id === id; })[0]; if (!p) return;
        if (!p.ekstern) saetAktiv(id);
        p.f();
      });
    }
    var hilsen = (function () { var t = new Date().getHours(); return t < 10 ? 'Godmorgen' : t < 17 ? 'Goddag' : 'Godaften'; })();
    var hvem = S.data && S.data.mig ? S.data.mig : admin() ? 'Ledelse' : 'Medarbejder';
    el.innerHTML =
      '<div class="d3-brand"><span class="logo">V</span><div><b>Ventilux</b><small>Plan</small></div><button class="d3-fold" data-nav="fold" title="Fold menuen">' + ic('fold') + '</button></div>' +
      '<button class="d3-sogk" data-nav="sog">' + ic('sog') + '<span>Søg eller gå til …</span><kbd>Ctrl K</kbd></button>' +
      '<nav class="d3-nav"><span class="d3-ind"></span>' + navPunkter().map(function (p) {
        return '<button data-nav="' + p.id + '" class="' + (AKTIV === p.id ? 'on' : '') + '" title="' + esc(p.t) + '">' + ic(p.ik) + '<span class="t">' + esc(p.t) + '</span>' +
          (p.badge ? '<span class="' + p.badge + ' d3-badge" style="display:none"></span>' : '') + (p.ekstern ? '<span class="d3-ext">↗</span>' : '') + '</button>';
      }).join('') + '</nav>' +
      '<div class="d3-fod"><div class="d3-mig"><span class="d3-mig-av">' + esc(init(hvem)) + '</span><div><b>' + esc(hilsen) + '</b><small>' + esc(hvem) + '</small></div></div>' +
      '<div class="d3-fodk"><button data-nav="tema" title="Skift tema">' + ic(S.tema === 'lys' ? 'maane' : 'sol') + '</button><button data-nav="ud" title="Log ud">' + ic('ud') + '</button></div></div>';
    flytInd();
    if (window.VXRING) setTimeout(function () { var b = document.querySelector('.tk.rl-knap .rl-badge'), m = el.querySelector('.d3-badge'); if (b && m) { m.textContent = b.textContent; m.style.display = b.style.display; } }, 0);
  }
  function flytInd() {
    var el = document.getElementById('d3-side'); if (!el) return;
    var on = el.querySelector('.d3-nav .on'), ind = el.querySelector('.d3-ind');
    if (on && ind) { ind.style.transform = 'translateY(' + on.offsetTop + 'px)'; ind.style.height = on.offsetHeight + 'px'; ind.style.opacity = 1; }
  }
  function saetAktiv(id) {
    AKTIV = id;
    document.querySelectorAll('#d3-side [data-nav]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-nav') === id); });
    document.querySelectorAll('.d3-tab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === id); });
    flytInd();
  }
  function lukOverlays() {
    if (window.VXRING && document.getElementById('rl')) VXRING.luk();
    if (window.VXAFT && document.getElementById('sa')) VXAFT.luk();
    lukArk(); saetAktiv('plan');
  }
  // Når ring-ud / aftaler lukkes, peg menuen tilbage på Plan
  new MutationObserver(function () {
    if (AKTIV === 'ring' && !document.getElementById('rl')) saetAktiv('plan');
    if (AKTIV === 'aft' && !document.getElementById('sa')) saetAktiv('plan');
    if (document.getElementById('rl') && AKTIV !== 'ring') saetAktiv('ring');
    if (document.getElementById('sa') && AKTIV !== 'aft') saetAktiv('aft');
    var m = document.querySelector('#d3-side .d3-badge'), b = document.querySelector('.rl-badge:not(.d3-badge)');
    if (m && b && m.textContent !== b.textContent) { m.textContent = b.textContent; m.style.display = b.style.display; }
  }).observe(document.body, {childList: true, subtree: false});

  /* ---------- hero: hilsen + nøgletal + hvor er holdet ---------- */
  function hvorErHoldet(dag) {
    if (!dag) return '';
    var grupper = {}, raekkef = [];
    dag.opgaver.forEach(function (o) {
      if (S.personer.indexOf(o.navn) < 0) return;
      var fri = erFri(o.tekst), k = fri ? '__fri' : sted(o.tekst) || o.tekst;
      if (!grupper[k]) { grupper[k] = {navn: fri ? 'Fri / ferie' : o.tekst, folk: [], fri: fri, o: o}; raekkef.push(k); }
      if (grupper[k].folk.indexOf(o.navn) < 0) grupper[k].folk.push(o.navn);
    });
    dag.service.forEach(function (s) {
      var k = 'srv:' + s.kunde; grupper[k] = {navn: s.kunde, folk: s.ansvarlige.slice(), srv: s}; raekkef.push(k);
    });
    var ledige = S.personer.filter(function (p) { return !dag.opgaver.some(function (o) { return o.navn === p; }) && !dag.service.some(function (s) { return s.ansvarlige.indexOf(p) >= 0; }); });
    raekkef.sort(function (a, b) { return (grupper[a].fri ? 1 : 0) - (grupper[b].fri ? 1 : 0) || grupper[b].folk.length - grupper[a].folk.length; });
    var h = raekkef.map(function (k, i) {
      var g = grupper[k], kl = g.srv ? 'srv' : g.fri ? 'fri' : '';
      var r = g.srv ? ref({t: 'srv', s: g.srv, dato: dag.dato}) : ref({t: 'opg', o: g.o, dato: dag.dato});
      return '<button class="d3-sted ' + kl + '" style="--h:' + (g.srv ? 38 : hueSted(g.navn)) + ';--i:' + i + '" onclick="visDetalje(' + r + ')">' +
        '<span class="d3-sted-t">' + (g.srv ? '🔧 ' : '') + esc(g.navn) + '</span><span class="d3-stak">' +
        (g.folk.length ? g.folk.map(function (p) { return avp(p, 'sm'); }).join('') : '<em>Ikke fordelt</em>') + '</span></button>';
    }).join('');
    if (ledige.length) h += '<div class="d3-sted ledig" style="--i:' + raekkef.length + '"><span class="d3-sted-t">Intet planlagt</span><span class="d3-stak">' + ledige.map(function (p) { return avp(p, 'sm'); }).join('') + '</span></div>';
    return h ? '<div class="d3-hold"><div class="d3-hold-t">Hvor er holdet ' + (dag.dato === idagTekst() ? 'i dag' : esc(langDato(dag.dato))) + '</div><div class="d3-hold-l">' + h + '</div></div>' : '';
  }
  var origKpi = window.kpiHtml;
  window.kpiHtml = function () {
    var idag = idagTekst(), fokus = dagMed(idag) || S.data.dage[0], p = S.person;
    var op = fokus.opgaver.filter(function (o) { return (!p || o.navn === p) && S.personer.indexOf(o.navn) >= 0; });
    var fri = op.filter(function (o) { return erFri(o.tekst); }).length;
    var arb = {}; op.forEach(function (o) { if (!erFri(o.tekst)) arb[o.navn] = 1; });
    var sv = fokus.service.filter(function (s) { return !p || s.ansvarlige.indexOf(p) >= 0; }).length;
    var uf = 0; S.data.dage.forEach(function (d) { uf += d.service.filter(function (s) { return !s.ansvarlige.length; }).length; });
    var navn = fokus.dato === idag ? 'i dag' : kortDato(fokus.dato);
    function k(l, n, u, kl) { return '<div class="d3-kpi ' + (kl || '') + '"><span class="l">' + l + '</span><span class="n" data-n="' + n + '">0</span>' + (u ? '<span class="u">' + u + '</span>' : '') + '</div>'; }
    return '<section class="d3-hero">' +
      '<div class="d3-kpis">' +
      k('Opgaver ' + navn, op.length - fri, '', 'a') +
      (p ? k('Fri ' + navn, fri, '', 'b') : k('På arbejde ' + navn, Object.keys(arb).length, 'af ' + S.personer.length, 'b')) +
      k('Service ' + navn, sv, '', 'c') +
      k('Service ikke fordelt', uf, S.visning === 'uge' ? 'denne uge' : '', uf ? 'alarm' : 'd') +
      '</div>' + (p || S.visning !== 'uge' ? '' : hvorErHoldet(fokus)) + '</section>';
  };
  function taelOp() {
    document.querySelectorAll('.d3-kpi .n[data-n]').forEach(function (el) {
      var mål = +el.getAttribute('data-n'), t0 = performance.now(), d = 650;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || !mål) { el.textContent = mål; return; }
      (function trin(t) { var x = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - x, 3); el.textContent = Math.round(mål * e); if (x < 1) requestAnimationFrame(trin); })(t0);
    });
  }

  /* ---------- ugetavle med sammenhængende bjælker ---------- */
  window.visTavle = function () {
    var idag = idagTekst();
    var dage = S.data.dage.filter(function (d) { return !erWeekend(d.dato) || S.weekend || d.opgaver.length || d.service.length; });
    var N = dage.length, pers = S.person ? [S.person] : S.personer, iDagIdx = dage.map(function (d) { return d.dato; }).indexOf(idag), anim = 0;
    var h = '<div class="d3-tavle" style="--n:' + N + '"><div class="d3-th d3-hjoerne">' + (S.person ? '' : pers.length + ' medarbejdere') + '</div>';
    dage.forEach(function (d, i) {
      var dt = tilDato(d.dato), er = d.dato === idag;
      h += '<div class="d3-th' + (er ? ' idag' : '') + (erWeekend(d.dato) ? ' wk' : '') + '"><span class="dn">' + DAGE[dt.getDay()].slice(0, 3) + '</span><span class="dd">' + dt.getDate() + '</span><span class="mm">' + MDR[dt.getMonth()].slice(0, 3) + (er ? ' · i dag' : '') + '</span></div>';
    });
    function raekke(navnHtml, items, kl, pNavn) {
      // items: [{dag:i, key, html-data}] -> slå sammen hvor samme opgave fortsætter dagen efter
      var bars = [], aaben = {};
      for (var i = 0; i < N; i++) {
        var nye = {};
        items.filter(function (x) { return x.dag === i; }).forEach(function (x) {
          var b = aaben[x.key];
          if (b && b.slut === i - 1 && !x.enkelt) { b.slut = i; b.datoer.push(x.dato); nye[x.key] = b; }
          else { b = {start: i, slut: i, x: x, datoer: [x.dato]}; bars.push(b); nye[x.key] = b; }
        });
        aaben = nye;
      }
      var baner = [];                                              // læg bjælker i baner så de ikke overlapper
      bars.forEach(function (b) { var l = 0; while (baner[l] && baner[l].some(function (o) { return !(o.slut < b.start || o.start > b.slut); })) l++; (baner[l] = baner[l] || []).push(b); b.bane = l; });
      var nb = Math.max(1, baner.length);
      var r = '<div class="d3-navn ' + (kl || '') + '">' + navnHtml + '</div><div class="d3-spor" style="--baner:' + nb + '">';
      for (var j = 0; j < N; j++) {
        var d = dage[j];
        r += '<div class="d3-bg' + (j === iDagIdx ? ' idag' : '') + (erWeekend(d.dato) ? ' wk' : '') + '" style="grid-column:' + (j + 1) + ';grid-row:1/' + (nb + 1) + '">' +
          (admin() && pNavn ? '<button class="d3-add" title="Tilføj opgave" onclick="nyOpgave(\'' + d.dato + '\',[\'' + jsq(pNavn) + '\'])">' + ic('plus') + '</button>' : '') + '</div>';
      }
      bars.forEach(function (b) {
        var x = b.x, n = b.slut - b.start + 1, r2;
        if (x.multi) {                                             // flere opgaver samme dag: kort side om side (ældste først)
          r += '<div class="d3-multi" style="grid-column:' + (b.start + 1) + ';grid-row:' + (b.bane + 1) + '">';
          x.multi.forEach(function (y) {
            var r3 = ref({t: 'opg', o: y.o, dato: y.dato});
            r += '<button class="d3-bar d3-mk' + (y.fri ? ' fri' : '') + '" style="--h:' + hueSted(y.titel) + ';--i:' + (anim++) + '" onclick="visDetalje(' + r3 + ')">' +
              '<span class="bt">' + esc(y.titel) + '</span>' + (y.o.ref || y.note ? '<span class="bu">' + (y.o.ref ? esc(y.o.ref) : '') + (y.note ? (y.o.ref ? ' · ' : '') + '📝 note' : '') + '</span>' : '') + '</button>';
          });
          r += '</div>';
          return;
        }
        if (x.srv) r2 = ref({t: 'srv', s: x.srv, dato: x.dato});
        else r2 = ref({t: 'opg', o: x.o, dato: x.dato});
        var fra = tilDato(b.datoer[0]), til = tilDato(b.datoer[b.datoer.length - 1]);
        var under = x.srv ? '<i class="prik ' + statusKlasse(x.srv.status) + '"></i>' + esc(x.srv.status) + (x.srv.opgave ? ' · ' + esc(x.srv.opgave) : '')
          : n > 1 ? DAGE[fra.getDay()].slice(0, 3) + '–' + DAGE[til.getDay()].slice(0, 3) + ' · ' + n + ' dage' : (x.o && x.o.ref ? esc(x.o.ref) : '');
        r += '<button class="d3-bar' + (x.srv ? ' srv' : x.fri ? ' fri' : '') + (n > 1 ? ' lang' : '') + '" style="grid-column:' + (b.start + 1) + '/span ' + n + ';grid-row:' + (b.bane + 1) + ';--h:' + (x.srv ? 38 : hueSted(x.titel)) + ';--i:' + (anim++) + '" onclick="visDetalje(' + r2 + ')">' +
          '<span class="bt">' + (x.srv ? '🔧 ' : '') + esc(x.titel) + '</span>' + (under || x.note ? '<span class="bu">' + under + (x.note ? (under ? ' · ' : '') + '📝 note' : '') + '</span>' : '') + '</button>';
      });
      return r + '</div>';
    }
    pers.forEach(function (p) {
      var items = [];
      dage.forEach(function (d, i) {
        var m = mine(d, p);
        m.op.forEach(function (o) { var fri = erFri(o.tekst); items.push({dag: i, dato: d.dato, key: 'o:' + (fri ? 'fri' : String(o.tekst).trim().toLowerCase()) + (o.note ? '|' + o.note : ''), titel: o.tekst || 'Se note', o: o, fri: fri, note: !!o.note}); });
        var opg = items.filter(function (x) { return x.dag === i && x.o; });
        if (opg.length > 1) { items = items.filter(function (x) { return opg.indexOf(x) < 0; }); items.push({dag: i, dato: d.dato, key: 'multi:' + i, multi: opg, enkelt: true, fri: opg.every(function (x) { return x.fri; })}); }
        m.sv.forEach(function (s) { items.push({dag: i, dato: d.dato, key: 's:' + s.kunde, titel: s.kunde, srv: s, enkelt: false}); });
      });
      var travl = items.reduce(function (n, x) { return n + (x.multi ? x.multi.filter(function (y) { return !y.fri; }).length : x.fri ? 0 : 1); }, 0);
      h += raekke(avp(p) + '<span class="pn"><b>' + esc(p) + '</b><small>' + (travl ? travl + ' opgave' + (travl > 1 ? 'r' : '') : 'Intet planlagt') + '</small></span>', items, '', p);
    });
    if (!S.person) {
      var uf = [];
      dage.forEach(function (d, i) { d.service.filter(function (s) { return !s.ansvarlige.length; }).forEach(function (s) { uf.push({dag: i, dato: d.dato, key: 's:' + s.kunde, titel: s.kunde, srv: s}); }); });
      if (uf.length) h += raekke('<span class="d3-uf-ik">🔧</span><span class="pn"><b>Service</b><small>ikke fordelt · ' + uf.length + '</small></span>', uf, 'uf', '');
    }
    return h + '</div>';
  };

  /* ---------- dagvisning: grupperet efter sted ---------- */
  var origDag = window.visDag;
  window.visDag = function () {
    if (S.person) return origDag();
    var dag = S.data.dage[0];
    var g = {}, ord = [];
    dag.opgaver.forEach(function (o) {
      if (S.personer.indexOf(o.navn) < 0) return;
      var fri = erFri(o.tekst), k = fri ? '__fri' : String(o.tekst).trim().toLowerCase();
      if (!g[k]) { g[k] = {o: o, fri: fri, folk: [], noter: []}; ord.push(k); }
      g[k].folk.push(o.navn); if (o.note) g[k].noter.push(o.note);
    });
    ord.sort(function (a, b) { return (g[a].fri ? 1 : 0) - (g[b].fri ? 1 : 0) || g[b].folk.length - g[a].folk.length; });
    var h = '<div class="d3-dag">', i = 0;
    ord.forEach(function (k) {
      var x = g[k], r = ref({t: 'opg', o: x.o, dato: dag.dato});
      h += '<button class="d3-dkort' + (x.fri ? ' fri' : '') + '" style="--h:' + hueSted(x.o.tekst) + ';--i:' + (i++) + '" onclick="visDetalje(' + r + ')">' +
        '<span class="d3-dk-top">' + (x.fri ? '🌴 Fri / ferie' : ic('pin') + esc(x.o.tekst)) + '</span>' +
        '<span class="d3-dk-folk">' + x.folk.map(function (p) { return '<span class="d3-pp">' + avp(p, 'sm') + esc(p) + '</span>'; }).join('') + '</span>' +
        (x.noter.length ? '<span class="d3-dk-note">📝 ' + esc(x.noter[0]) + '</span>' : '') + '</button>';
    });
    dag.service.forEach(function (s) {
      var r = ref({t: 'srv', s: s, dato: dag.dato});
      h += '<button class="d3-dkort srv" style="--i:' + (i++) + '" onclick="visDetalje(' + r + ')"><span class="d3-dk-top">🔧 ' + esc(s.kunde) + '</span>' +
        '<span class="d3-dk-sub"><i class="prik ' + statusKlasse(s.status) + '"></i>' + esc(s.status) + ' · ' + esc(s.opgave) + '</span>' +
        '<span class="d3-dk-folk">' + (s.ansvarlige.length ? s.ansvarlige.map(function (p) { return '<span class="d3-pp">' + avp(p, 'sm') + esc(p) + '</span>'; }).join('') : '<em>Ikke fordelt</em>') + '</span></button>';
    });
    var ledige = S.personer.filter(function (p) { return !dag.opgaver.some(function (o) { return o.navn === p; }) && !dag.service.some(function (s) { return s.ansvarlige.indexOf(p) >= 0; }); });
    ledige.forEach(function (p) {
      h += '<div class="d3-dkort ledig" style="--i:' + (i++) + '"><span class="d3-dk-top">' + avp(p, 'sm') + esc(p) + '</span><span class="d3-dk-sub">Intet planlagt</span>' +
        (admin() ? '<button class="d3-mini" onclick="nyOpgave(\'' + dag.dato + '\',[\'' + jsq(p) + '\'])">' + ic('plus') + 'Tilføj</button>' : '') + '</div>';
    });
    return h + '</div>';
  };

  /* ---------- efter hver tegning ---------- */
  var RETNING = 0;
  var origSkift = window.skift;
  window.skift = function (n) { RETNING = n; origSkift(n); };
  var origTegn = window.tegn;
  window.tegn = function () {
    byggStedFarver();
    origTegn.apply(this, arguments);
    byggSide();
    var dn = document.querySelector('.datonav');
    if (dn && !dn.querySelector('.d3-sogmini')) {
      dn.insertAdjacentHTML('afterbegin', '<button class="tk ikon d3-sogmini" onclick="VXD3.palet()" title="Søg (Ctrl+K)">' + ic('sog') + '</button>');
      if (admin()) {
        var ny = document.querySelector('.top-indre .tk.primaer');
        if (ny) dn.appendChild(ny);
      }
    }
    byggBund();
    farvAlle(); taelOp();
    var main = document.querySelector('main');
    if (main && RETNING) { main.classList.add(RETNING > 0 ? 'd3-fra-h' : 'd3-fra-v'); RETNING = 0; }
    var pb = document.querySelector('.personer'), top = document.querySelector('.top'); if (pb && top) pb.style.top = top.offsetHeight + 'px';
  };
  var origArk = window.aabnArk;
  window.aabnArk = function () { origArk.apply(this, arguments); farvAlle(); };

  /* ---------- mobil: fanebjælke ---------- */
  function byggBund() {
    var b = document.querySelector('.bund'); if (!b) return;
    var a = admin(), uge7 = S.visning === 'uge';
    b.innerHTML =
      '<button class="d3-tab' + (!uge7 && AKTIV === 'plan' ? ' on' : '') + '" data-tab="dag" onclick="VXD3.tab(\'dag\')">' + ic('dag') + '<span>Dag</span></button>' +
      '<button class="d3-tab' + (uge7 && AKTIV === 'plan' ? ' on' : '') + '" data-tab="uge" onclick="VXD3.tab(\'uge\')">' + ic('uge') + '<span>Uge</span></button>' +
      (a ? '<button class="d3-fab" onclick="nyOpgave(S.dato,S.person?[S.person]:[])" aria-label="Ny opgave">' + ic('plus') + '</button>'
         : '<button class="d3-fab" onclick="iDag()" aria-label="I dag">' + ic('dag') + '</button>') +
      (a ? '<button class="d3-tab' + (AKTIV === 'ring' ? ' on' : '') + '" data-tab="ring" onclick="VXD3.tab(\'ring\')">' + ic('ring') + '<span>Ring</span><span class="rl-badge" style="display:none"></span></button>'
         : '<button class="d3-tab' + (AKTIV === 'tid' ? ' on' : '') + '" data-tab="tid" onclick="VXD3.tab(\'tid\')">' + ic('tid') + '<span>Timer</span></button>') +
      '<button class="d3-tab' + (AKTIV === 'mere' ? ' on' : '') + '" data-tab="mere" onclick="VXD3.mere()">' + ic('mere') + '<span>Mere</span></button>';
    var kilde = document.querySelector('.rl-badge:not(.d3-badge)');
    var mb = b.querySelector('.rl-badge'); if (kilde && mb && kilde !== mb) { mb.textContent = kilde.textContent; mb.style.display = kilde.style.display; }
  }
  function tab(t) {
    if (t === 'dag' || t === 'uge') { lukOverlays(); if (S.visning !== t) vaelgVisning(t); else { saetAktiv('plan'); byggBund(); } return; }
    var p = navPunkter().filter(function (x) { return x.id === t; })[0]; if (p) { saetAktiv(t); p.f(); byggBund(); }
  }
  function mere() {
    var l = navPunkter().filter(function (p) { return p.id !== 'plan'; });
    aabnArk('<h2>Mere</h2><div class="d3-meregrid">' + l.map(function (p, i) {
      return '<button style="--i:' + i + '" onclick="VXD3.tab(\'' + p.id + '\')">' + ic(p.ik) + '<span>' + esc(p.t) + '</span></button>';
    }).join('') +
      '<button style="--i:' + l.length + '" onclick="skiftTema();lukArk()">' + ic(S.tema === 'lys' ? 'maane' : 'sol') + '<span>' + (S.tema === 'lys' ? 'Mørkt tema' : 'Lyst tema') + '</span></button>' +
      '<button style="--i:' + (l.length + 1) + '" onclick="window.print()">' + ic('print') + '<span>Udskriv</span></button>' +
      '<button style="--i:' + (l.length + 2) + '" onclick="logUd()">' + ic('ud') + '<span>Log ud</span></button></div>');
  }

  /* ---------- søg / kommandolinje (Ctrl+K) ---------- */
  var PV = null, PSEL = 0, PRES = [];
  function kandidater() {
    var l = [];
    navPunkter().forEach(function (p) { l.push({g: 'Gå til', t: p.t, ik: p.ik, f: function () { if (!p.ekstern) saetAktiv(p.id); p.f(); }}); });
    if (admin()) l.push({g: 'Handlinger', t: 'Ny opgave', ik: 'plus', k: 'N', f: function () { nyOpgave(S.dato, S.person ? [S.person] : []); }});
    l.push({g: 'Handlinger', t: 'Gå til i dag', ik: 'dag', k: 'T', f: function () { lukOverlays(); iDag(); }});
    l.push({g: 'Handlinger', t: S.visning === 'uge' ? 'Skift til dagsvisning' : 'Skift til ugevisning', ik: S.visning === 'uge' ? 'dag' : 'uge', f: function () { lukOverlays(); vaelgVisning(S.visning === 'uge' ? 'dag' : 'uge'); }});
    l.push({g: 'Handlinger', t: 'Næste ' + (S.visning === 'uge' ? 'uge' : 'dag'), ik: 'hoe', k: '→', f: function () { lukOverlays(); skift(1); }});
    l.push({g: 'Handlinger', t: 'Forrige ' + (S.visning === 'uge' ? 'uge' : 'dag'), ik: 'ven', k: '←', f: function () { lukOverlays(); skift(-1); }});
    l.push({g: 'Handlinger', t: S.tema === 'lys' ? 'Mørkt tema' : 'Lyst tema', ik: S.tema === 'lys' ? 'maane' : 'sol', f: skiftTema});
    if (!S.data.mig) {
      l.push({g: 'Medarbejdere', t: 'Hele holdet', ik: 'person', f: function () { lukOverlays(); vaelgPerson(''); }});
      S.personer.forEach(function (p) { l.push({g: 'Medarbejdere', t: p, av: p, f: function () { lukOverlays(); vaelgPerson(p); }}); });
    }
    var steder = {}, ord = [];                         // én linje pr. adresse i perioden
    S.data.dage.forEach(function (d) {
      d.opgaver.forEach(function (o) {
        if (!o.tekst || erFri(o.tekst) || S.personer.indexOf(o.navn) < 0) return;
        var k = o.tekst.trim().toLowerCase();
        if (!steder[k]) { steder[k] = {o: o, dato: d.dato, dage: [], folk: []}; ord.push(k); }
        var x = steder[k]; if (x.dage.indexOf(d.dato) < 0) x.dage.push(d.dato); if (x.folk.indexOf(o.navn) < 0) x.folk.push(o.navn);
      });
      d.service.forEach(function (s) { l.push({g: 'Opgaver i perioden', t: '🔧 ' + s.kunde, u: stort(langDato(d.dato)) + ' · service', ik: 'pin', h: 38, f: function () { lukOverlays(); visDetalje(ref({t: 'srv', s: s, dato: d.dato})); }}); });
    });
    ord.forEach(function (k) {
      var x = steder[k], d0 = tilDato(x.dage[0]), d1 = tilDato(x.dage[x.dage.length - 1]);
      var naar = x.dage.length > 1 ? DAGE[d0.getDay()].slice(0, 3) + '–' + DAGE[d1.getDay()].slice(0, 3) + ' (' + x.dage.length + ' dage)' : stort(langDato(x.dage[0]));
      l.push({g: 'Opgaver i perioden', t: x.o.tekst, u: naar + ' · ' + x.folk.join(', '), ik: 'pin', h: hueSted(x.o.tekst), f: function () { lukOverlays(); visDetalje(ref({t: 'opg', o: x.o, dato: x.dato})); }});
    });
    if (admin()) l.push({g: 'Serviceaftaler', t: 'Søg i serviceaftaler …', ik: 'aft', f: function (q) { saetAktiv('aft'); VXAFT.aaben(); setTimeout(function () { var i = document.getElementById('sa_q'); if (i && q) { i.value = q; i.dispatchEvent(new Event('input', {bubbles: true})); } }, 80); }, altid: true});
    return l;
  }
  function palet() {
    if (PV) return lukPalet();
    PV = document.createElement('div'); PV.className = 'd3-pal-slor';
    PV.innerHTML = '<div class="d3-pal"><div class="d3-pal-in">' + ic('sog') + '<input id="d3q" placeholder="Søg adresse, medarbejder eller skriv en handling …" autocomplete="off"><kbd>Esc</kbd></div><div class="d3-pal-res"></div>' +
      '<div class="d3-pal-fod"><span><kbd>↑</kbd><kbd>↓</kbd> vælg</span><span><kbd>↵</kbd> åbn</span><span><kbd>Esc</kbd> luk</span></div></div>';
    document.body.appendChild(PV);
    PV.addEventListener('click', function (e) { if (e.target === PV) lukPalet(); var r = e.target.closest('[data-pi]'); if (r) koer(+r.getAttribute('data-pi')); });
    PV.addEventListener('mousemove', function (e) { var r = e.target.closest('[data-pi]'); if (r && +r.getAttribute('data-pi') !== PSEL) { PSEL = +r.getAttribute('data-pi'); marker(); } });
    var inp = PV.querySelector('#d3q');
    inp.addEventListener('input', soeg);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); PSEL = Math.min(PRES.length - 1, PSEL + 1); marker(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); PSEL = Math.max(0, PSEL - 1); marker(); }
      else if (e.key === 'Enter') { e.preventDefault(); koer(PSEL); }
      else if (e.key === 'Escape') { e.preventDefault(); lukPalet(); }
    });
    soeg(); setTimeout(function () { inp.focus(); }, 10);
  }
  function lukPalet() { if (!PV) return; var p = PV; PV = null; p.classList.add('ud'); setTimeout(function () { p.remove(); }, 160); }
  function soeg() {
    var q = (document.getElementById('d3q') || {}).value || '', qn = q.toLowerCase().trim(), alle = kandidater();
    PRES = alle.filter(function (x) { return x.altid ? !!qn : !qn ? x.g !== 'Opgaver i perioden' : (x.t + ' ' + (x.u || '')).toLowerCase().indexOf(qn) >= 0; }).slice(0, 40);
    PSEL = 0;
    var g = '', h = '';
    PRES.forEach(function (x, i) {
      if (x.g !== g) { g = x.g; h += '<div class="d3-pal-g">' + esc(g) + '</div>'; }
      h += '<button class="d3-pal-r" data-pi="' + i + '"' + (x.h ? ' style="--h:' + x.h + '"' : '') + '>' + (x.av ? avp(x.av, 'sm') : '<span class="d3-pal-ik">' + ic(x.ik) + '</span>') +
        '<span class="d3-pal-tx"><b>' + esc(x.altid ? x.t.replace('…', '"' + q + '"') : x.t) + '</b>' + (x.u ? '<small>' + esc(x.u) + '</small>' : '') + '</span>' + (x.k ? '<kbd>' + x.k + '</kbd>' : ic('pil')) + '</button>';
    });
    PV.querySelector('.d3-pal-res').innerHTML = h || '<div class="d3-pal-tom">Intet fundet for "' + esc(q) + '"</div>';
    marker();
  }
  function marker() { if (!PV) return; PV.querySelectorAll('.d3-pal-r').forEach(function (b, i) { b.classList.toggle('on', i === PSEL); if (i === PSEL) b.scrollIntoView({block: 'nearest'}); }); }
  function koer(i) { var x = PRES[i], q = (document.getElementById('d3q') || {}).value; lukPalet(); if (x) setTimeout(function () { x.f(q); }, 60); }

  document.addEventListener('keydown', function (e) {
    var skriv = /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '');
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); palet(); return; }
    if (skriv || PV || document.getElementById('rl') || document.getElementById('sa') || document.querySelector('#lag .slor')) return;
    if (e.key === 'ArrowRight') skift(1);
    else if (e.key === 'ArrowLeft') skift(-1);
    else if (e.key === 't' || e.key === 'T') iDag();
    else if ((e.key === 'n' || e.key === 'N') && admin()) nyOpgave(S.dato, S.person ? [S.person] : []);
  });

  try { if (localStorage.getItem('vxplan_d3smal') === '1') R.classList.add('d3-smal'); } catch (e) {}
  window.addEventListener('resize', flytInd);
  if (S.data && document.querySelector('.top-indre')) window.tegn();
  window.VXD3 = {palet: palet, tab: tab, mere: mere, aktiv: saetAktiv};
})();
