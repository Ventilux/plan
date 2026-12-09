/* Ventilux Plan – ring-ud-liste for serviceaftaler (kun ledelsen). Ingen data eller koder i denne fil – alt hentes efter PIN.
   Viser hvem der skal ringes til nu / inden 14 / 30 dage, ét tryk ringer op, og opkaldet logges i Service oversigt. */
(function () {
  var css =
    '.rl-top{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.rl-top input{flex:1;min-width:160px;border:1px solid var(--linje2);border-radius:8px;padding:9px 12px;background:var(--bg);color:var(--tekst);font-size:15px}' +
    '.rl-sek{margin:18px 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;display:flex;align-items:center;gap:8px}' +
    '.rl-sek .n{font-size:11px;border-radius:999px;padding:1px 8px;color:#fff}' +
    '.rl-k{border:1px solid var(--linje);border-left:4px solid var(--linje2);border-radius:10px;padding:10px 12px;margin-top:8px;background:var(--flade)}' +
    '.rl-k.nu{border-left-color:#e5484d}.rl-k.d14{border-left-color:#d99a06}.rl-k.d30{border-left-color:#8a94a3}' +
    '.rl-k h4{margin:0;font-size:15px}.rl-k .m{font-size:12.5px;color:var(--svag);margin-top:2px}' +
    '.rl-k .rk{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}' +
    '.rl-k .rk a,.rl-k .rk button{height:36px;border-radius:8px;border:1px solid var(--linje2);background:var(--flade2,var(--flade));color:var(--tekst);padding:0 10px;font-size:13px;display:inline-flex;align-items:center;gap:6px;cursor:pointer}' +
    '.rl-k .rk a.p{background:var(--brand);border-color:var(--brand);color:#fff}' +
    '.rl-k .rk button.g{border-color:#1e9e5a;color:#1e9e5a}.rl-k .rk button.r{border-color:#e5484d;color:#e5484d}' +
    '.rl-k details{margin-top:6px;font-size:12.5px;color:var(--svag)}.rl-k details div{white-space:pre-wrap}' +
    '.rl-tag{font-size:10.5px;font-weight:700;border-radius:999px;padding:1px 7px;border:1px solid var(--linje2);color:var(--svag);margin-left:6px}' +
    '.rl-tom{margin-top:14px;padding:14px;border:1.5px dashed var(--linje2);border-radius:10px;color:var(--svag);font-size:13.5px}' +
    '.rl-badge{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;border-radius:999px;background:#e5484d;color:#fff;font-size:11.5px;font-weight:700;padding:0 6px;margin-left:6px}' +
    '.tk .rl-badge{margin-left:0;height:18px;min-width:18px;font-size:11px}' +
    '#lag .knapper[style*="column"] .k{flex:0 0 auto}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  IK.ring = IK.ring || IK.tlf;

  var DATA = null, Q = '', FN = [], AKT = null;

  function kald(fn, args) {
    return fetch(API, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({fn: fn, args: args})})
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (r) { if (r && r.__fejl) throw new Error(r.__fejl); if (r && r.fejl) throw new Error(r.fejl); return r; });
  }
  function admin() { return S.rolle === 'admin'; }
  function mig() { return (S.data && S.data.mig) || S.person || ''; }
  function fn(f) { FN.push(f); return 'VXRING.f(' + (FN.length - 1) + ',this,event)'; }
  function dm(t) { var s = String(t || '').split('-'); return s.length === 3 ? (+s[2]) + '/' + (+s[1]) : t; }
  function telefoner(t) {               // "Michael 6168 1357 / Lis 22 33 44 55" -> [{navn, nr}]
    var ud = [], re = /(\+?45\s?)?(\d{2}\s?\d{2}\s?\d{2}\s?\d{2})/g, m, sidst = 0;
    while ((m = re.exec(t))) {
      var foer = t.slice(sidst, m.index).replace(/[\/,;:()-]+$/g, '').trim().split(/[,;]/).pop().trim();
      if (!/[a-zæøå]/i.test(foer)) foer = '';
      ud.push({navn: foer, nr: m[2].replace(/\s/g, '')}); sidst = re.lastIndex;
    }
    return ud;
  }

  function hent(stille) {
    if (!stille) visArk('<div class="rl-tom">Henter ring-ud-listen …</div>');
    return kald('ringListe', [S.pin]).then(function (r) { DATA = r; tegnListe(); opdaterBadge(); })
      .catch(function (e) { visArk('<div class="rl-tom">Kunne ikke hente listen: ' + esc(e.message) + '</div>'); });
  }
  function visArk(indhold) {
    FN = [];
    aabnArk('<div class="over">' + ik('ring') + 'Serviceaftaler</div><h2>Ring-ud-liste</h2>' +
      '<div class="under">Aftaler der skal ringes til for at aftale besøg (mindst 1 måned før). Opkald gemmes i Service oversigt.</div>' +
      indhold + '<div class="knapper"><button class="k" onclick="' + fn(function () { hent(); }) + '">' + ik('opdater') + 'Opdater</button><button class="k" onclick="lukArk()">Luk</button></div>');
  }
  function kort(a, i) {
    var tlf = telefoner(a.kontakt), klasse = a.gruppe === 'nu' ? 'nu' : a.gruppe === '14' ? 'd14' : 'd30';
    var h = '<div class="rl-k ' + klasse + '"><h4>' + esc(a.kunde) + (a.forsoeg ? '<span class="rl-tag">' + a.forsoeg + ' forsøg</span>' : '') +
      (a.status && a.status !== 'Ikke kontaktet' ? '<span class="rl-tag">' + esc(a.status) + '</span>' : '') + '</h4>' +
      '<div class="m">' + esc(a.opgave) + '</div>' +
      '<div class="m">Besøg planlagt <b>' + dm(a.plan) + '</b> (' + (a.dageTil >= 0 ? 'om ' + a.dageTil + ' dage' : Math.abs(a.dageTil) + ' dage over') + ') · ring senest ' + dm(a.senest) +
      (a.ansvarlig ? ' · ansvarlig: ' + esc(a.ansvarlig) : '') + '</div>' +
      '<div class="m">' + esc(a.kontakt || 'Ingen kontakt i arket') + '</div><div class="rk">';
    tlf.forEach(function (t) { h += '<a class="p" href="tel:' + esc(t.nr) + '">' + ik('tlf') + 'Ring ' + esc(t.navn || t.nr) + '</a>'; });
    h += '<button class="g" onclick="' + fn(function () { booket(a); }) + '">Booket</button>' +
      '<button onclick="' + fn(function () { log(a, 'intetsvar'); }) + '">Intet svar</button>' +
      '<button onclick="' + fn(function () { log(a, 'afventer'); }) + '">Fik fat – venter</button>' +
      '<button onclick="' + fn(function () { igen(a); }) + '">Ring igen …</button>' +
      '<button onclick="' + fn(function () { log(a, 'mail'); }) + '">Mail/sms sendt</button>' +
      '<button onclick="' + fn(function () { note(a); }) + '">Note</button>' +
      '<button class="r" onclick="' + fn(function () { opsagt(a); }) + '">Opsagt</button></div>';
    if (a.historik && a.historik.join('').trim()) h += '<details><summary>Historik</summary><div>' + esc(a.historik.join('\n')) + '</div></details>';
    return h + '</div>';
  }
  function tegnListe() {
    if (!DATA) return;
    var q = Q.toLowerCase(), l = DATA.liste.filter(function (a) { return !q || (a.kunde + ' ' + a.opgave + ' ' + a.kontakt + ' ' + a.ansvarlig).toLowerCase().indexOf(q) >= 0; });
    var g = {nu: [], '14': [], '30': []}; l.forEach(function (a) { g[a.gruppe].push(a); });
    var h = '<div class="rl-top"><input id="rl_q" placeholder="Søg kunde, adresse, kontakt …" value="' + esc(Q) + '"></div>';
    [['nu', 'Ring nu', '#e5484d'], ['14', 'Inden for 14 dage', '#d99a06'], ['30', 'Inden for 30 dage', '#8a94a3']].forEach(function (s) {
      h += '<div class="rl-sek">' + s[1] + '<span class="n" style="background:' + s[2] + '">' + g[s[0]].length + '</span></div>';
      if (!g[s[0]].length) h += '<div class="lille">Ingen.</div>';
      g[s[0]].forEach(function (a) { h += kort(a); });
    });
    visArk(h);
    var inp = document.getElementById('rl_q');
    if (inp) { inp.oninput = function () { Q = inp.value; var pos = inp.selectionStart; tegnListe(); var n = document.getElementById('rl_q'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }; }
  }
  function send(a, udfald, ekstra) {
    var d = {fane: a.fane, raekke: a.raekke, kunde: a.kunde, udfald: udfald, navn: mig()};
    for (var k in ekstra || {}) d[k] = ekstra[k];
    return kald('ringLog', [S.pin, d]).then(function () { toast('Gemt ✓'); return hent(true); }).catch(function (e) { toast(e.message); });
  }
  function log(a, udfald) { send(a, udfald, {}); }
  function form(a, titel, felter, ok) {
    FN = [];
    aabnArk('<div class="over">' + ik('ring') + esc(a.kunde) + '</div><h2>' + titel + '</h2>' + felter +
      '<div class="felt"><label>Note (valgfri)</label><input id="rl_note" placeholder="fx Talte med Michael – ok med formiddag"></div>' +
      '<div class="knapper"><button class="k primaer" onclick="' + fn(function () { ok(); }) + '">Gem</button><button class="k" onclick="' + fn(function () { tegnListe(); }) + '">Tilbage</button></div>');
  }
  function v(id) { var e = document.getElementById(id); return e ? e.value : ''; }
  function booket(a) {
    form(a, 'Booket – hvilken dato?', '<div class="felt"><label>Besøgsdato (fra)</label><input id="rl_fra" type="date" value="' + esc(a.plan) + '"></div>' +
      '<div class="felt"><label>Til dato (hvis flere dage)</label><input id="rl_til" type="date"></div>',
      function () { send(a, 'booket', {dato: v('rl_fra'), til: v('rl_til'), note: v('rl_note')}); });
  }
  function igen(a) {
    form(a, 'Ring igen – hvornår?', '<div class="felt"><label>Dato</label><input id="rl_igen" type="date" value="' + esc(plusDage(idagTekst(), 2)) + '"></div>',
      function () { send(a, 'igen', {dato: v('rl_igen'), note: v('rl_note')}); });
  }
  function note(a) { form(a, 'Note', '', function () { send(a, 'note', {note: v('rl_note')}); }); }
  function opsagt(a) {
    form(a, 'Opsagt – er du sikker?', '<div class="lille" style="margin-top:8px">Aftalen markeres "Slettes" i Service oversigt og forsvinder fra listen og renseplanen. Skriv gerne hvorfor.</div>',
      function () { send(a, 'opsagt', {note: v('rl_note')}); });
  }

  /* ---------- Badge på knappen + menu ---------- */
  function antalNu() { return DATA ? DATA.liste.filter(function (a) { return a.gruppe === 'nu'; }).length : 0; }
  function opdaterBadge() {
    var n = antalNu();
    document.querySelectorAll('.rl-badge').forEach(function (b) { b.textContent = n; b.style.display = n ? '' : 'none'; });
  }
  var henter = false;
  function hentBadge() {
    if (henter || !admin() || !S.pin) return;
    henter = true;
    kald('ringListe', [S.pin]).then(function (r) { DATA = r; opdaterBadge(); }).catch(function () {}).then(function () { henter = false; });
  }

  /* Knap i topbaren (ved siden af Timeoverblik) */
  var origTegn = window.tegn;
  window.tegn = function () {
    origTegn.apply(this, arguments);
    if (!admin()) return;
    var top = document.querySelector('.top-indre');
    if (top && !top.querySelector('.rl-knap')) {
      var b = document.createElement('button');
      b.className = 'tk rl-knap'; b.title = 'Ring-ud-liste (serviceaftaler)';
      b.innerHTML = ik('ring') + '<span class="kun-pc">Ring-ud-liste</span><span class="rl-badge" style="display:none"></span>';
      b.onclick = function () { hent(); };
      top.insertBefore(b, top.querySelector('.t-knap') || top.querySelector('[onclick="skiftTema()"]'));
    }
    if (DATA) opdaterBadge(); else hentBadge();
  };
  setInterval(hentBadge, 15 * 60 * 1000);

  /* ... og i menuen */
  var origMenu = window.visMenu;
  window.visMenu = function () {
    origMenu();
    if (!admin()) return;
    var k = document.querySelector('#lag .knapper'); if (!k) return;
    var b = document.createElement('button'); b.className = 'k';
    b.innerHTML = ik('ring') + 'Ring-ud-liste<span class="rl-badge" style="display:none"></span>';
    b.onclick = function () { hent(); };
    k.insertBefore(b, k.children[0] || null);
    if (DATA) opdaterBadge(); else hentBadge();
  };
  if (S.data && document.querySelector('.top-indre')) window.tegn();

  window.VXRING = {
    f: function (i, el, ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); var f = FN[i]; if (f) f(el, ev); },
    aaben: hent
  };
})();
