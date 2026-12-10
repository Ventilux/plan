/* Ventilux Plan – design 2. Slås til med ?design=2 og fra med ?design=1 (huskes på enheden).
   Giver hver medarbejder og hver adresse sin egen faste farve, så man kan se hvem der arbejder sammen. */
(function () {
  var q = (location.search.match(/[?&]design=(\d)/) || [])[1];
  try { if (q) localStorage.setItem('vxplan_design', q); } catch (e) {}
  var valgt; try { valgt = localStorage.getItem('vxplan_design'); } catch (e) {}
  var STANDARD = '1';                                   // skiftes til '2' når designet er godkendt
  if ((valgt || STANDARD) !== '2') return;
  document.documentElement.setAttribute('data-design', '2');
  var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = '#0a0c11';

  var PERS = [217, 152, 24, 292, 188, 330, 45, 265, 172, 8, 128, 310];
  var HUES = [210, 262, 186, 146, 326, 292, 236, 166];   // ingen gul/orange – den farve er service
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function hue(s) { return HUES[hash(s) % HUES.length]; }
  function sted(t) {                                    // "Rest Arnold Nielsens Boulevard/…" -> "arnold nielsens boulevard"
    return String(t || '').toLowerCase().replace(/^rest\s+/, '').split(/[\/,(]| - /)[0].replace(/\d.*$/, '').replace(/[^a-zæøå ]/g, '').trim();
  }
  function farvelæg() {
    document.querySelectorAll('.chip').forEach(function (c) {                 // avatar i personvælgeren
      if (c.querySelector('.av') || c.querySelector('svg') || !c.closest('.personer')) return;
      var n = c.textContent.trim(); if (!n) return;
      c.insertAdjacentHTML('afterbegin', av(n));
    });
    var PH = {};                                        // medarbejdere får hver sin farve (efter rækkefølge)
    (S.personer || []).forEach(function (p, i) { PH[init(p)] = PERS[i % PERS.length]; });
    document.querySelectorAll('.av').forEach(function (a) {
      a.style.setProperty('--h', PH[a.textContent] != null ? PH[a.textContent] : hue(a.textContent));
    });
    document.querySelectorAll('.blok:not(.service):not(.ferie)').forEach(function (b) {
      b.style.setProperty('--h', hue(sted(b.firstChild ? b.firstChild.textContent : b.textContent) || 'x'));
    });
    document.querySelectorAll('.raekke:not(.service)').forEach(function (r) {
      var t = r.querySelector('.titel'); if (t) r.style.setProperty('--h', hue(sted(t.textContent) || 'x'));
    });
    document.querySelectorAll('.tavle thead th .dd').forEach(function (d) {   // "9. dec" -> stort tal
      if (d.querySelector('.num')) return;
      var mm = d.textContent.match(/^(\d+)\.\s*(.*)$/);
      if (mm) d.innerHTML = '<span class="num">' + mm[1] + '</span><span>' + mm[2] + '</span>';
    });
  }
  var origTegn = window.tegn;
  window.tegn = function () { origTegn.apply(this, arguments); farvelæg(); };
  var origArk = window.aabnArk;
  window.aabnArk = function () { origArk.apply(this, arguments); farvelæg(); };
  if (S.data && document.querySelector('.top-indre')) window.tegn();
  window.VXDESIGN = {farver: farvelæg};
})();
