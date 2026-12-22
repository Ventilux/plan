/* Ventilux Plan – opgaveforslag fra mail (kun ledelsen). Ingen data eller koder i denne fil – alt hentes efter PIN.
   Claude laver forslag ud fra rekvisitioner/iOpgaver. Ledelsen vælger dag og medarbejdere og godkender, udsætter eller afviser. */
(function () {
  var css = [
    '.fs{position:fixed;inset:0;z-index:40;background:var(--bg);display:flex;flex-direction:column;animation:op .15s ease-out}',
    '.fs *{box-sizing:border-box}',
    '.fs-hd{display:flex;align-items:center;gap:10px;padding:12px 20px;border-bottom:1px solid var(--linje);background:var(--flade)}',
    '.fs-hd h1{font-size:18px;margin:0;font-weight:650;display:flex;align-items:center;gap:8px}',
    '.fs-hd .fyld{flex:1}.fs-hd .dato{color:var(--svag);font-size:13px}',
    '.fs-wrap{flex:1;min-height:0;display:grid;grid-template-columns:minmax(320px,400px) 1fr;gap:16px;max-width:1500px;width:100%;margin:0 auto;padding:16px 20px}',
    '.fs-liste{overflow:auto;background:var(--flade);border:1px solid var(--linje);border-radius:14px}',
    '.fs-seg{display:flex;gap:6px;padding:10px;border-bottom:1px solid var(--linje);position:sticky;top:0;background:var(--flade);z-index:2}',
    '.fs-seg button{all:unset;cursor:pointer;padding:6px 12px;border-radius:999px;font-size:12.5px;color:var(--svag);font-weight:600;border:1px solid var(--linje)}',
    '.fs-seg button.on{background:var(--tekst);color:var(--bg);border-color:var(--tekst)}',
    '.fs-r{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:100%;padding:12px 16px;border-bottom:1px solid var(--linje)}',
    '.fs-r:hover{background:var(--hover)}.fs-r.valgt{background:var(--brandsvag)}',
    '.fs-r b{display:block;font-size:14.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.fs-r small{display:block;font-size:12.5px;color:var(--svag);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}',
    '.fs-pill{display:inline-block;font-size:11px;font-weight:650;border-radius:999px;padding:2px 9px;margin-right:6px}',
    '.fs-pill.ny{background:rgba(37,99,235,.14);color:#3b82f6}.fs-pill.udsat{background:rgba(217,119,6,.15);color:#d97706}',
    '.fs-pill.god{background:rgba(5,150,105,.15);color:#059669}.fs-pill.afv{background:rgba(107,114,128,.18);color:#9ca3af}',
    '.fs-det{overflow:auto;background:var(--flade);border:1px solid var(--linje);border-radius:14px;padding:22px 26px 28px}',
    '.fs-det .kilde{font-size:12.5px;color:var(--svag);font-weight:500}',
    '.fs-det h2{margin:6px 0 2px;font-size:26px;font-weight:750;letter-spacing:-.4px;line-height:1.2}',
    '.fs-det .op{color:var(--svag);font-size:15px}',
    '.fs-det .tid{color:var(--svagere);font-size:12.5px;margin-top:6px}',
    '.fs-info{margin-top:16px;background:var(--flade2);border:1px solid var(--linje);border-radius:12px;padding:12px 16px;display:grid;grid-template-columns:110px 1fr;gap:6px 12px;font-size:14px}',
    '.fs-info span{color:var(--svag)}',
    '.fs-adv{margin-top:10px;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.4);color:#b45309;border-radius:12px;padding:10px 14px;font-size:13.5px}',
    '[data-tema="moerk"] .fs-adv{color:#fbbf24}',
    '.fs-skoen{margin-top:16px;border:1px solid rgba(5,150,105,.35);background:rgba(5,150,105,.08);border-radius:14px;padding:14px 16px}',
    '.fs-skoen h3{margin:0 0 6px;font-size:12px;letter-spacing:.6px;text-transform:uppercase;color:#059669}',
    '.fs-skoen .s{font-size:15px;font-weight:650}.fs-skoen .g{font-size:13px;color:var(--svag);margin-top:2px}',
    '.fs-h{margin:20px 0 8px;font-size:13px;font-weight:700;color:var(--tekst);display:flex;align-items:center;gap:8px}',
    '.fs-h small{font-weight:500;color:var(--svag)}',
    '.fs-dage{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}',
    '.fs-dag{all:unset;cursor:pointer;flex:0 0 auto;min-width:74px;text-align:center;border:1px solid var(--linje);border-radius:12px;padding:8px 10px;background:var(--flade)}',
    '.fs-dag b{display:block;font-size:13px}.fs-dag small{display:block;font-size:11.5px;color:var(--svag);margin-top:2px}',
    '.fs-dag.on{border-color:#059669;box-shadow:0 0 0 1px #059669 inset;background:rgba(5,150,105,.08)}',
    '.fs-dag.nul small{color:var(--rod)}',
    '.fs-folk{display:flex;flex-wrap:wrap;gap:8px}',
    '.fs-p{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--linje2);border-radius:999px;padding:7px 13px;font-size:13.5px;font-weight:600;background:var(--flade)}',
    '.fs-p small{font-weight:500;color:var(--svag);max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.fs-p.ledig small{color:#059669}.fs-p.fri{opacity:.55}',
    '.fs-p.on{background:#059669;border-color:#059669;color:#fff}.fs-p.on small{color:#d1fae5}',
    '.fs-p .fx{font-size:11px;font-weight:700;color:#059669}.fs-p.on .fx{color:#fff}',
    '.fs-felt{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.fs-felt label{font-size:12px;color:var(--svag);display:block;margin-bottom:4px}',
    '.fs input,.fs textarea{width:100%;border:1px solid var(--linje2);border-radius:10px;padding:9px 12px;background:var(--flade);color:var(--tekst);font:inherit;font-size:14px;outline:none}',
    '.fs input:focus,.fs textarea:focus{border-color:#059669}',
    '.fs textarea{min-height:84px;resize:vertical}',
    '.fs-knapper{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}',
    '.fs-b{all:unset;cursor:pointer;border-radius:10px;padding:11px 18px;font-weight:650;font-size:14.5px;border:1px solid var(--linje2);background:var(--flade)}',
    '.fs-b.god{background:#059669;border-color:#059669;color:#fff}.fs-b.god:hover{filter:brightness(1.07)}',
    '.fs-b:hover{background:var(--hover)}.fs-b.god:hover{background:#059669}',
    '.fs-b.ring{background:var(--tekst);color:var(--bg);border-color:var(--tekst)}',
    '.fs-note{font-size:12.5px;color:var(--svag);margin-top:10px}',
    '.fs-pv{margin-top:14px;border:1px solid #059669;border-radius:12px;padding:12px 14px;background:rgba(5,150,105,.06)}',
    '.fs-pv h3{margin:0 0 8px;font-size:14px}.fs-pv .l{font-size:13.5px;padding:3px 0}.fs-pv .l.fri{color:var(--rod);font-weight:600}',
    '.fs-pv .l.spr{color:var(--svag)}.fs-pv .g{font-size:12.5px;color:var(--svag);margin-top:6px}',
    '.fs-tom{padding:50px 20px;text-align:center;color:var(--svag);font-size:14px}.fs-tom b{display:block;font-size:17px;color:var(--tekst);margin-bottom:6px}',
    '.fs-badge{display:inline-flex;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#059669;color:#fff;font-size:11px;font-weight:700;align-items:center;justify-content:center;margin-left:6px}',
    '@media(max-width:860px){.fs-wrap{grid-template-columns:1fr;padding:10px}.fs-wrap.detalje .fs-liste{display:none}.fs-wrap:not(.detalje) .fs-det{display:none}.fs-felt{grid-template-columns:1fr}.fs-det{padding:18px}}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var EL = null, DATA = null, VALGT = null, FILTER = 'aabne', V = {}, LEDIG = {}, henter = false, PV = null;

  function kald(fn, args) {
    return fetch(API, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({fn: fn, args: args})})
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (r) { if (r && r.__fejl) throw new Error(r.__fejl); if (r && r.fejl) throw new Error(r.fejl); return r; });
  }
  function admin() { return S.rolle === 'admin'; }
  function e(s) { return esc(s == null ? '' : s); }
  function fornavn(n) { return String(n || '').split(' ')[0]; }
  function tlf(t) { return (typeof tlfListe === 'function') ? tlfListe(t) : []; }
  function rensDato(d) { var m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[0] : ''; }
  function datoTxt(d) { var r = rensDato(d); if (!r) return ''; var x = new Date(r + 'T12:00:00'); if (isNaN(x)) return ''; return ['søn', 'man', 'tir', 'ons', 'tor', 'fre', 'lør'][x.getDay()] + ' ' + x.getDate() + '/' + (x.getMonth() + 1); }
  function aabne(f) { return ['Ny', 'Udsat', 'Godkendt (afventer fase 3)'].indexOf(f.status) >= 0; }
  function antalNye() { return DATA ? DATA.forslag.filter(function (f) { return f.status === 'Ny'; }).length : 0; }
  function pill(s) {
    var k = s === 'Ny' ? 'ny' : s === 'Udsat' ? 'udsat' : /Godkendt|Lagt/.test(s) ? 'god' : 'afv';
    return '<span class="fs-pill ' + k + '">' + e(s === 'Godkendt (afventer fase 3)' ? 'Godkendt' : s) + '</span>';
  }

  function aaben(id) {
    if (!admin()) return toast('Kun ledelsen');
    if (typeof lukArk === 'function') lukArk();
    if (!EL) {
      EL = document.createElement('div'); EL.className = 'fs'; EL.id = 'fs';
      EL.innerHTML = '<div class="fs-hd"><button class="tk tilbage" data-a="tilbage">' + ik('venstre') + 'Liste</button>' +
        '<h1>✨ Opgaveforslag</h1><span class="dato kun-pc">fra rekvisitioner og iOpgaver i mailen</span><span class="fyld"></span>' +
        '<button class="tk" data-a="opdater">' + ik('opdater') + '<span class="kun-pc">Opdater</span></button>' +
        '<button class="tk ikon" data-a="luk" title="Luk (Esc)">' + ik('luk') + '</button></div>' +
        '<div class="fs-wrap"><div class="fs-liste"></div><div class="fs-det"></div></div>';
      document.body.appendChild(EL); document.body.style.overflow = 'hidden';
      EL.addEventListener('click', klik);
    }
    if (id) VALGT = id;
    tegnListe(); tegnDetalje();
    hent();
  }
  function luk() { if (EL) { EL.remove(); EL = null; document.body.style.overflow = ''; } opdaterBadge(); }

  function hent() {
    if (henter) return; henter = true;
    var l = EL && EL.querySelector('.fs-liste'); if (l && !DATA) l.innerHTML = '<div class="fs-tom">Henter forslag …</div>';
    kald('forslagListe', [S.pin, FILTER === 'alle']).then(function (r) {
      DATA = r; LEDIG = {};
      (r.kalender && r.kalender.dage || []).forEach(function (d) { LEDIG[d.dato] = d; });
      if (!VALGT && r.forslag.length && window.innerWidth > 860) VALGT = r.forslag[0].id;
      tegnListe(); tegnDetalje(); opdaterBadge();
    }).catch(function (er) { if (l) l.innerHTML = '<div class="fs-tom"><b>Kunne ikke hente forslag</b>' + e(er.message) + '</div>'; })
      .then(function () { henter = false; });
  }

  function tegnListe() {
    if (!EL) return;
    var l = EL.querySelector('.fs-liste');
    var h = '<div class="fs-seg"><button data-f="aabne" class="' + (FILTER === 'aabne' ? 'on' : '') + '">Åbne</button><button data-f="alle" class="' + (FILTER === 'alle' ? 'on' : '') + '">Alle</button></div>';
    if (!DATA) { l.innerHTML = h + '<div class="fs-tom">Henter …</div>'; return; }
    var liste = DATA.forslag.filter(function (f) { return FILTER === 'alle' || aabne(f); });
    if (!liste.length) h += '<div class="fs-tom"><b>Ingen forslag lige nu</b>Nye rekvisitioner og iOpgaver dukker op her efter hver Overblik-kørsel.</div>';
    liste.forEach(function (f) {
      h += '<button class="fs-r' + (f.id === VALGT ? ' valgt' : '') + '" data-id="' + e(f.id) + '">' + pill(f.status) +
        '<b>' + e(f.adresse || f.opgave) + '</b><small>' + e([f.kunde, f.opgave].filter(String).join(' · ')) + '</small>' +
        '<small>' + (f.modtaget ? '🕒 ' + e(f.modtaget) : '') + (datoTxt(f.forslagDato) ? ' · forslag ' + e(datoTxt(f.forslagDato)) : '') + '</small></button>';
    });
    l.innerHTML = h;
  }

  function valgFor(f) {
    if (!V[f.id]) V[f.id] = {
      fra: rensDato(f.valgtFra) || rensDato(f.forslagDato), til: rensDato(f.valgtTil),
      navne: (f.valgtMedarbejdere.length ? f.valgtMedarbejdere : f.forslagMedarbejdere).slice(),
      tekst: f.valgtTekst || f.planTekst || f.adresse || '', note: f.valgtNote || f.note || ''
    };
    return V[f.id];
  }
  function fuldNavn(kort) {
    var m = (DATA && DATA.kalender && DATA.kalender.montoerer) || [];
    for (var i = 0; i < m.length; i++) if (m[i] === kort || fornavn(m[i]).toLowerCase() === fornavn(kort).toLowerCase()) return m[i];
    return kort;
  }

  function tegnDetalje() {
    if (!EL) return;
    var d = EL.querySelector('.fs-det'), w = EL.querySelector('.fs-wrap');
    var f = DATA && DATA.forslag.filter(function (x) { return x.id === VALGT; })[0];
    w.classList.toggle('detalje', !!f);
    if (!f) { d.innerHTML = '<div class="fs-tom"><b>Vælg et forslag</b>Til venstre står de forslag, Claude har lavet ud fra mailen.</div>'; return; }
    var v = valgFor(f);
    v.navne = v.navne.map(fuldNavn);
    var h = '<div class="kilde">' + e([f.kilde, f.kunde, f.rekv].filter(String).join(' · ')) + ' &nbsp;' + pill(f.status) + '</div>' +
      '<h2>' + e(f.adresse || 'Adresse mangler') + '</h2><div class="op">' + e(f.opgave) + '</div>' +
      '<div class="tid">' + (f.modtaget ? '🕒 Modtaget ' + e(f.modtaget) : '') + (f.frist ? ' · Frist: ' + e(f.frist) : '') + '</div>';
    h += '<div class="fs-info">';
    if (f.kontakt) h += '<span>Kontakt</span><div>' + e(f.kontakt) + '</div>';
    if (f.adgang) h += '<span>Adgang</span><div>' + e(f.adgang) + '</div>';
    if (f.faktura) h += '<span>Faktura</span><div>' + e(f.faktura) + '</div>';
    if (f.behandletAf) h += '<span>Behandlet</span><div>' + e(f.behandletAf + ' · ' + f.behandlet) + '</div>';
    h += '</div>';
    if (f.advarsler) h += '<div class="fs-adv">⚠️ ' + e(f.advarsler) + '</div>';
    if (f.skoenTimer || f.grundlag) h += '<div class="fs-skoen"><h3>Tidsskøn</h3><div class="s">ca. ' + e(String(f.skoenTimer || '?').replace('.', ',')) + ' timer · ' + e(f.skoenMand || 1) + ' mand</div><div class="g">' + e(f.grundlag) + '</div></div>';

    // dage
    var dage = (DATA.kalender && DATA.kalender.dage) || [];
    h += '<div class="fs-h">Dag <small>antal ledige montører pr. dag</small></div><div class="fs-dage">';
    dage.forEach(function (x) {
      h += '<button class="fs-dag' + (x.dato === v.fra ? ' on' : '') + (x.ledige ? '' : ' nul') + '" data-dag="' + x.dato + '"><b>' + e(x.ugedag) + '</b><small>' + (x.iPlan ? x.ledige + ' ledige' : 'ikke i planen') + '</small></button>';
    });
    h += '</div>';
    if (!v.fra) h += '<div class="fs-note">Vælg en dag ovenfor (eller en dato i "Fra"), før du kan godkende.</div>';
    h += '<div class="fs-felt" style="margin-top:10px"><div><label>Fra</label><input type="date" id="fs_fra" value="' + e(v.fra) + '"></div><div><label>Til (flere dage, valgfri)</label><input type="date" id="fs_til" value="' + e(v.til) + '"></div></div>';

    // medarbejdere
    var dag = LEDIG[v.fra];
    h += '<div class="fs-h">Hvem skal lave den? <small>' + (v.fra ? e(datoTxt(v.fra)) : 'vælg en dag') + ' · vælg en eller flere</small></div><div class="fs-folk">';
    var folk = dag ? dag.personer : ((DATA.kalender && DATA.kalender.montoerer) || []).map(function (n) { return {navn: n, status: '', tekst: ''}; });
    folk.forEach(function (p) {
      var on = v.navne.indexOf(p.navn) >= 0, fx = f.forslagMedarbejdere.map(fuldNavn).indexOf(p.navn) >= 0;
      var s = p.status === 'ledig' ? 'Ledig' : p.status === 'fri' ? (p.tekst || 'Fri') : p.status === 'optaget' ? (p.tekst || 'Optaget') : '';
      h += '<button class="fs-p ' + e(p.status) + (on ? ' on' : '') + '" data-p="' + e(p.navn) + '" title="' + e(p.tekst) + '">' + (on ? '✓ ' : '') + e(fornavn(p.navn)) +
        (s ? ' <small>· ' + e(s) + '</small>' : '') + (fx ? ' <span class="fx">forslag</span>' : '') + '</button>';
    });
    h += '</div>';
    if (dag && v.navne.some(function (n) { var p = dag.personer.filter(function (x) { return x.navn === n; })[0]; return p && p.status !== 'ledig'; }))
      h += '<div class="fs-note">Valgt medarbejder har allerede noget den dag. Opgaven lægges som et ekstra kort ved siden af – intet overskrives.</div>';

    h += '<div class="fs-h">Tekst i renseplanen</div><input id="fs_tekst" value="' + e(v.tekst) + '" placeholder="Fx Stadionvej 13B 2.th emhætte 07:30">';
    h += '<div class="fs-h">Note til montøren <small>vises i appen under opgaven</small></div><textarea id="fs_note">' + e(v.note) + '</textarea>';

    var tl = tlf(f.kontakt);
    var pv = PV && PV.id === f.id ? PV : null;
    if (pv) {
      h += '<div class="fs-pv"><h3>' + (pv.fri.length ? '⚠️ Kan ikke lægges i planen' : 'Sådan kommer det til at se ud') + '</h3>';
      if (pv.henter) h += '<div class="l">Tjekker planen …</div>';
      (pv.fri || []).forEach(function (x) { h += '<div class="l fri">⛔ ' + e(x.linje) + '</div>'; });
      if (pv.fri.length) h += '<div class="g">Der står fravær. Intet bliver gemt – vælg en anden dag eller medarbejder.</div>';
      else {
        (pv.preview || []).forEach(function (x) { h += '<div class="l ny">＋ ' + e(x.linje) + '</div>'; });
        (pv.sprunget || []).forEach(function (x) { h += '<div class="l spr">↷ ' + e(x.linje || (fornavn(x.navn) + ' ' + datoTxt(x.dato))) + ' <small>(' + e(x.grund) + ' – tilføjes ikke igen)</small></div>'; });
        if ((pv.mangler || []).length) h += '<div class="g">Disse datoer findes ikke i renseplanen: ' + e(pv.mangler.map(datoTxt).join(', ')) + '</div>';
        if (!pv.henter) h += '<div class="fs-knapper" style="margin-top:10px"><button class="fs-b god" data-a="bekraeft">✓ Bekræft og ' + (DATA.skriv ? 'læg i planen' : 'godkend') + '</button><button class="fs-b" data-a="pvluk">Annullér</button></div>';
      }
      h += '</div>';
    }
    h += '<div class="fs-knapper"><button class="fs-b god" data-a="godkend"' + (v.fra ? '' : ' disabled title="Vælg en dato først" style="opacity:.45;cursor:not-allowed"') + '>✓ Godkend' + (DATA.skriv ? ' og læg i planen' : '') + '</button>' +
      '<button class="fs-b" data-a="udsaet">Udsæt</button><button class="fs-b" data-a="afvis">Afvis</button>' +
      (tl[0] ? '<a class="fs-b ring" href="tel:' + tl[0] + '">Ring ' + tl[0].replace(/(\d{2})(?=\d)/g, '$1 ') + '</a>' : '') +
      (f.mailLink ? '<a class="fs-b" href="' + e(f.mailLink) + '" target="_blank" rel="noopener">Åbn mail →</a>' : '') + '</div>';
    if (!DATA.skriv) h += '<div class="fs-note">Fase 2: Godkend gemmer dit valg. Opgaven lægges først automatisk i renseplanen, når fase 3 er slået til.</div>';
    d.innerHTML = h;
    ['fs_fra', 'fs_til', 'fs_tekst', 'fs_note'].forEach(function (id) {
      var x = document.getElementById(id); if (!x) return;
      x.addEventListener('change', function () { laesFelter(f); PV = null; if (id === 'fs_fra') { sikrLedig(v.fra); tegnDetalje(); } });
    });
  }
  function laesFelter(f) {
    var v = valgFor(f), g = function (id) { var x = document.getElementById(id); return x ? x.value : ''; };
    v.fra = g('fs_fra'); v.til = g('fs_til'); v.tekst = g('fs_tekst'); v.note = g('fs_note');
  }
  function sikrLedig(dato) {
    if (!dato || LEDIG[dato]) return;
    kald('forslagLedig', [S.pin, dato, 5]).then(function (r) { (r.dage || []).forEach(function (d) { LEDIG[d.dato] = d; }); tegnDetalje(); }).catch(function () {});
  }

  // Godkend: vis først et preview (gemmer intet); "Bekræft" gemmer
  function preview() {
    var f = DATA.forslag.filter(function (x) { return x.id === VALGT; })[0]; if (!f) return;
    laesFelter(f);
    var v = valgFor(f);
    if (!v.fra) return toast('Vælg en dato først');
    if (!v.navne.length || !v.tekst.trim()) return toast('Vælg mindst én medarbejder og skriv en tekst');
    PV = {id: f.id, henter: true, preview: [], sprunget: [], fri: [], mangler: []}; tegnDetalje();
    kald('forslagBehandl', [S.pin, f.id, 'preview', {fra: v.fra, til: v.til, navne: v.navne, tekst: v.tekst, note: v.note}]).then(function (r) {
      if (r.fejl) { PV = null; tegnDetalje(); return toast(r.fejl); }
      PV = {id: f.id, preview: r.preview || [], sprunget: r.sprunget || [], fri: r.fri || [], mangler: r.mangler || []};
      tegnDetalje();
      var b = EL && EL.querySelector('.fs-pv'); if (b && b.scrollIntoView) b.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    }).catch(function (er) { PV = null; tegnDetalje(); toast('Fejl: ' + er.message); });
  }
  function send(handling) {
    var f = DATA.forslag.filter(function (x) { return x.id === VALGT; })[0]; if (!f) return;
    laesFelter(f);
    var v = valgFor(f);
    if (handling === 'godkend' && !v.fra) return toast('Vælg en dato først');
    if (handling === 'godkend' && (!v.navne.length || !v.tekst.trim())) return toast('Vælg mindst én medarbejder og tekst');
    PV = null;
    if (handling === 'afvis' && !confirm('Afvis forslaget? Det gemmes, men kommer ikke i planen.')) return;
    toast('Gemmer …');
    kald('forslagBehandl', [S.pin, f.id, handling, {fra: v.fra, til: v.til, navne: v.navne, tekst: v.tekst, note: v.note}]).then(function (r) {
      if (r.fejl) return toast(r.fejl);
      toast(r.besked || (handling === 'godkend' ? (r.skrevet ? 'Lagt i renseplanen ✓' + (r.preview && r.preview.length ? ' – ' + r.preview.map(function (x) { return x.linje; }).join(' · ') : '') : 'Godkendt ✓') : handling === 'afvis' ? 'Afvist' : 'Udsat'));
      delete V[f.id]; VALGT = null; DATA = null; hent();
      if (r.skrevet && typeof hentPlan === 'function') try { hentPlan(); } catch (er) {}
    }).catch(function (er) { toast('Fejl: ' + er.message); });
  }

  function klik(ev) {
    var t = ev.target.closest('[data-a],[data-id],[data-f],[data-dag],[data-p]'); if (!t) return;
    var f = DATA && DATA.forslag.filter(function (x) { return x.id === VALGT; })[0];
    if (t.dataset.id) { if (f) laesFelter(f); VALGT = t.dataset.id; tegnListe(); tegnDetalje(); return; }
    if (t.dataset.f) { FILTER = t.dataset.f; DATA = null; tegnListe(); return hent(); }
    if (t.dataset.dag && f) { laesFelter(f); valgFor(f).fra = t.dataset.dag; PV = null; sikrLedig(t.dataset.dag); tegnDetalje(); return; }
    if (t.dataset.p && f) {
      laesFelter(f);
      var v = valgFor(f), i = v.navne.indexOf(t.dataset.p);
      if (i >= 0) v.navne.splice(i, 1); else v.navne.push(t.dataset.p);
      PV = null; return tegnDetalje();
    }
    var a = t.dataset.a;
    if (a === 'luk') return luk();
    if (a === 'opdater') { DATA = null; return hent(); }
    if (a === 'tilbage') { VALGT = null; tegnListe(); return tegnDetalje(); }
    if (a === 'godkend') return t.disabled ? toast('Vælg en dato først') : preview();
    if (a === 'bekraeft') return send('godkend');
    if (a === 'pvluk') { PV = null; return tegnDetalje(); }
    if (a === 'afvis' || a === 'udsaet') return send(a);
  }
  document.addEventListener('keydown', function (ev) {
    if (!EL || ev.key !== 'Escape') return;
    if (/INPUT|TEXTAREA/.test((ev.target && ev.target.tagName) || '')) return ev.target.blur();
    luk();
  });

  /* ---------- badge, topbar-knap, menu og link fra Overblik-mailen ---------- */
  function opdaterBadge() {
    var n = antalNye();
    document.querySelectorAll('.fs-badge').forEach(function (b) { b.textContent = n; b.style.display = n ? '' : 'none'; });
  }
  function hentBadge() {
    if (henter || !admin() || !S.pin || EL) return;
    henter = true;
    kald('forslagListe', [S.pin, false]).then(function (r) {
      DATA = r; LEDIG = {};
      (r.kalender && r.kalender.dage || []).forEach(function (d) { LEDIG[d.dato] = d; });
      opdaterBadge();
      if (EL) { if (!VALGT && r.forslag.length && window.innerWidth > 860) VALGT = r.forslag[0].id; tegnListe(); tegnDetalje(); }
    }).catch(function () {}).then(function () { henter = false; if (EL && !DATA) hent(); });
  }
  var origTegn = window.tegn;
  window.tegn = function () {
    origTegn.apply(this, arguments);
    if (!admin()) return;
    var top = document.querySelector('.top-indre');
    if (top && !top.querySelector('.fs-knap')) {
      var b = document.createElement('button');
      b.className = 'tk fs-knap'; b.title = 'Opgaveforslag fra mailen';
      b.innerHTML = '✨<span class="kun-pc"> Forslag</span><span class="fs-badge" style="display:none"></span>';
      b.onclick = function () { aaben(); };
      top.insertBefore(b, top.querySelector('.rl-knap') || top.querySelector('.t-knap') || top.querySelector('[onclick="skiftTema()"]'));
    }
    if (DATA) opdaterBadge(); else hentBadge();
    var q = new URLSearchParams(location.search);
    if (q.get('side') === 'forslag' && !window.__fsAabnet) { window.__fsAabnet = true; aaben(q.get('id') || null); }
  };
  setInterval(hentBadge, 10 * 60 * 1000);
  var origMenu = window.visMenu;
  window.visMenu = function () {
    origMenu();
    if (!admin()) return;
    var k = document.querySelector('#lag .knapper'); if (!k) return;
    var b = document.createElement('button'); b.className = 'k';
    b.innerHTML = '✨ Opgaveforslag<span class="fs-badge" style="display:none"></span>';
    b.onclick = function () { aaben(); };
    k.insertBefore(b, k.children[0] || null);
    if (DATA) opdaterBadge(); else hentBadge();
  };
  if (S.data && document.querySelector('.top-indre')) window.tegn();

  window.VXFORSLAG = {aaben: aaben, luk: luk};
})();
