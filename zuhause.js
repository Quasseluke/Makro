/* Zuhause der Avocado im Profil: ihr eigenes Gym zum Einrichten und der Level-Weg.
   Wird nach extras.js, garderobe.js und avocado.js geladen. Eingerichtet wird in S.room = {platz: teil}, '' = leer. */
const zuhause = (() => {
  const css = document.createElement('style');
  css.textContent = `#avoCard .raum{position:relative;display:block}#avoCard .raum>svg{display:block;width:100%;height:auto}#avoCard .raum button{position:absolute;left:12%;top:42%;width:48%;height:54%;background:none!important;border:0!important;padding:0}
.sagt{position:absolute;left:50%;top:36%;max-width:44%;background:#fff;color:#15181d;border-radius:16px;padding:8px 12px;font-weight:700;font-size:.86rem;line-height:1.25;animation:up .25s;pointer-events:none}.sagt::after{content:'';position:absolute;left:14px;bottom:-5px;width:13px;height:13px;background:#fff;transform:rotate(45deg);border-radius:3px}
.lvrow{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.lvrow b{font-size:1.5rem;font-weight:900;font-style:italic;text-transform:uppercase}.lvrow span{color:var(--mut);font-size:.88rem;text-align:right}
#avoCard .weg{width:100%;padding:0;margin:10px 0 14px;overflow:hidden;text-align:left;border-radius:18px;line-height:1.35}#avoCard .weg svg{display:block;width:100%;height:auto}#avoCard .weg div{display:flex;justify-content:space-between;gap:10px;padding:10px 13px;font-size:.86rem;font-weight:600}#avoCard .weg i{font-style:normal;color:var(--ac);white-space:nowrap}
#avoCard .seg{margin:0 0 2px;background:var(--bg)}.plz{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}.plz button{width:auto;padding:8px 13px;border-radius:99px;font-size:.84rem}.plz button[aria-pressed=true]{background:var(--ac)!important;border-color:var(--ac)!important;color:#fff}
#wegBox{padding:0;background:#05060f;flex-direction:column;align-items:center;justify-content:flex-start}#wegTop{width:100%;max-width:440px;display:flex;gap:10px;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:#0b0d10;z-index:3}#wegTop>div{flex:1;min-width:0}#wegTop button{width:44px;height:44px;padding:0;flex:none}#wegTop p{display:flex;justify-content:space-between;gap:8px;margin:0;font-weight:800;font-size:.92rem}#wegTop p span:last-child{color:#6fe3b8;white-space:nowrap}#wegTop .xpb{margin:7px 0 0;background:#ffffff1f}
#wegS{position:relative;flex:1;min-height:0;width:100%;max-width:440px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}#wegM{position:relative;overflow:hidden}#wegM>svg{position:absolute;left:0;top:0;display:block}
#wegM button{position:absolute;width:62px;height:62px;margin:-31px 0 0 -31px;padding:0;border-radius:50%;font-size:26px;line-height:1;background:#1b2140!important;border:4px solid #ffffff59!important}#wegM button span{filter:grayscale(1);opacity:.65}#wegM button.ok{background:linear-gradient(135deg,#6fe3b8,#2f9a6a)!important;border-color:#fff!important}#wegM button.ok span{filter:none;opacity:1}#wegM button.jetzt{border-color:#ffe08a!important;box-shadow:0 0 0 7px #ffe08a55}#wegM button b{position:absolute;left:50%;bottom:-11px;transform:translateX(-50%);min-width:34px;padding:2px 7px;border-radius:99px;background:#39406b;color:#fff;font-size:12px;font-weight:900;line-height:1.3}#wegM button.ok b{background:#fff;color:#15181d}
#wegM .nm{position:absolute;transform:translateY(-50%);background:#0b0d10b8;color:#fff;border-radius:99px;padding:4px 11px;font-size:.82rem;font-weight:700;white-space:nowrap;pointer-events:none}#wegA{position:absolute;width:90px;height:100px;margin:-94px 0 0 -45px;pointer-events:none;z-index:2;filter:drop-shadow(0 3px 5px #0006)}#wegA svg{width:100%;height:100%;overflow:visible}
#wegI{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));width:calc(100% - 24px);max-width:416px;margin:0!important;padding:12px!important;display:flex;gap:12px;align-items:center;z-index:4;animation:none!important}#wegI[hidden]{display:none}#wegI .bild{position:relative;width:112px;height:112px;flex:none;border-radius:16px;overflow:hidden}#wegI .bild svg{position:absolute;inset:0;width:100%;height:100%}#wegI .bild .avo{inset:8px 0 2px;height:calc(100% - 10px)}#wegI .tx{flex:1;min-width:0}#wegI .tx b{display:block;font-size:1.05rem}#wegI .tx .mut{margin:2px 0 9px;font-size:.86rem}#wegI .tx button{padding:11px}`;
  document.head.append(css);
  const { OUT } = garderobe, de = v => Math.round(v).toLocaleString('de-DE'), btn = (t, f, c) => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b };
  const get = k => { try { return localStorage.getItem(k) } catch { return null } }, put = (k, v) => { try { localStorage.setItem(k, v) } catch {} };
  /* Nur die Avocado, ohne Hintergrund */
  const cut = s => Array.isArray(s) ? s[1] : s.slice(s.indexOf('<svg class="avo"')), rank = l => extras.RANK.find(r => l >= r[0])[1];

  /* ================= Gym: Plätze und Teile ================= */
  const db = (x, y, c, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-11 0H11" stroke="#d5dbe6" stroke-width="4"/><rect x="-17" y="-9" width="8" height="18" rx="2.500" fill="${c}"/><rect x="9" y="-9" width="8" height="18" rx="2.500" fill="${c}"/></g>`;
  const rack = (c, frame, n) => `<path d="M242 ${n > 2 ? 236 : 276}V356M342 ${n > 2 ? 236 : 276}V356" stroke="${frame}" stroke-width="8" stroke-linecap="round"/>` + c.slice(-n).map((k, i) => { const y = 334 - (n - 1 - i) * 36; return `<path d="M236 ${y}H348" stroke="${frame}" stroke-width="8" stroke-linecap="round"/>${db(268, y - 13, k, 1.1)}${db(316, y - 13, k, 1.1)}` }).join('');
  const em = (t, x, y, s) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle">${t}</text>`, shelf = '<path d="M188 74H338V84H188z" fill="#7a5233"/><path d="M200 84v9M326 84v9" stroke="#5a3a22" stroke-width="5"/>';
  const wall = (a, b, x = '') => `<path d="M0 0H358V322H0z" fill="${a}"/>${x}<path d="M0 306H358V322H0z" fill="${b}"/>`, rug = (a, x) => `<ellipse cx="132" cy="380" rx="122" ry="17" fill="${a}"/>${x}`;
  const poster = (bg, x) => `<rect x="196" y="112" width="62" height="82" rx="4" fill="${bg}"/>${x}`, words = (l, y, s) => l.map((t, i) => `<text x="227" y="${y + i * (s + 3)}" font-size="${s}" font-weight="900" fill="#fff" text-anchor="middle">${t}</text>`).join('');
  const SLOT = [['wand', 'Wand', 1], ['boden', 'Boden', 1], ['bild', 'Bild'], ['regal', 'Regal'], ['ecke', 'Wandplatz'], ['decke', 'Decke'], ['hantel', 'Hanteln'], ['matte', 'Teppich'], ['pflanze', 'Pflanze'], ['extra', 'Extra'], ['tier', 'Haustier']];
  /* [Kennung, Platz, Zeichen, Name, was zählt ('' = von Anfang an), wie viel, Bild]. Kennungen nie umbenennen */
  const ROOM = [
    ['blau', 'wand', '🟦', 'Blau', '', 0, wall('#434880', '#262a52')], ['wald', 'wand', '🟩', 'Waldgrün', 'streak', 7, wall('#3f7a5c', '#224a37')],
    ['nacht', 'wand', '🌌', 'Neonlicht', 'level', 10, wall('#1b1833', '#0d0b1c', '<path d="M0 10H358M0 226H358" stroke="#ff5cc8" stroke-width="4"/><path d="M0 18H358M0 218H358" stroke="#5ce1ff" stroke-width="2.500"/>')],
    ['ziegel', 'wand', '🧱', 'Ziegel', 'n', 15, wall('#a4553f', '#5a2c20', `<path d="${Array.from({ length: 13 }, (_, r) => `M0 ${r * 25}H358` + Array.from({ length: 8 }, (_, c) => `M${c * 50 + (r % 2) * 25} ${r * 25}v25`).join('')).join('')}" stroke="#c98a74" stroke-width="2.500" fill="none" opacity=".6"/>`)],
    ['gold', 'wand', '✨', 'Goldwand', 'level', 25, wall('#b98620', '#6b4a0c', '<path d="' + Array.from({ length: 10 }, (_, i) => `M${i * 40} 0V306`).join('') + '" stroke="#f2cf72" stroke-width="7" opacity=".45"/>')],
    ['holz', 'boden', '🟫', 'Holz', '', 0, '<path d="M0 322H358V400H0z" fill="#8a5f3d"/><path d="M0 342H358M0 368H358M70 322 46 400M150 322 142 400M230 322 240 400M300 322 322 400" stroke="#734c2e" stroke-width="3"/>'],
    ['gummi', 'boden', '⬛', 'Gummimatten', 'n', 5, '<path d="M0 322H358V400H0z" fill="#2b2f38"/><path d="M0 356H358M90 322 60 400M180 322V400M270 322 300 400" stroke="#4a5160" stroke-width="3"/><g fill="#5b8cff" opacity=".7"><circle cx="40" cy="338" r="1.800"/><circle cx="126" cy="346" r="1.800"/><circle cx="214" cy="334" r="1.800"/><circle cx="318" cy="348" r="1.800"/><circle cx="250" cy="384" r="1.800"/></g>'],
    ['schach', 'boden', '🏁', 'Schachbrett', 'level', 6, '<path d="M0 322H358V400H0z" fill="#e8ebf2"/><path d="' + [[322, 342, 1.06], [342, 368, 1.2], [368, 400, 1.36]].map(([y, z], r) => Array.from({ length: 12 }, (_, i) => (i + r) % 2 ? '' : (a => { const f = (i, y) => 179 + (i - 6) * 40 * (1 + (y - 322) / 160); return `M${f(i, y)} ${y}H${f(i + 1, y)}L${f(i + 1, z)} ${z}H${f(i, z)}z` })()).join('')).join('') + '" fill="#3a4152"/>'],
    ['satz', 'bild', '🟥', 'Noch ein Satz', '', 0, poster('#e5484d', words(['NOCH', 'EIN', 'SATZ!'], 144, 15))], ['avo', 'bild', '🥑', 'Avocado', 'n', 3, poster('#f6ecd2', '<g transform="translate(227 153) scale(.09) translate(-512 -503)"><path d="M512 160c-84 0-124 84-150 172-24 82-88 134-88 256 0 150 106 258 238 258s238-108 238-258c0-122-64-174-88-256-26-88-66-172-150-172z" fill="#3c8230"/><path d="M512 206c-60 0-88 66-110 142-26 88-84 136-84 238 0 126 86 214 194 214s194-88 194-214c0-102-58-150-84-238-22-76-50-142-110-142z" fill="#d6ec86"/><circle cx="512" cy="655" r="98" fill="#96603a"/></g>')],
    ['rekord', 'bild', '📈', 'Rekordkurve', 'rec', 10, poster('#14263f', '<path d="M206 178 220 162 231 168 248 130" fill="none" stroke="#6fe3b8" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M238 131l11-3 2 11" fill="none" stroke="#6fe3b8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')],
    ['buch', 'regal', '📚', 'Bücher', '', 0, shelf + em('📚', 216, 70, 34) + em('🧴', 312, 70, 28)], ['medaille', 'regal', '🥇', 'Medaillen', 'n', 1, shelf + em('🥉', 214, 70, 32) + em('🥈', 263, 70, 32) + em('🥇', 312, 70, 32)],
    ['pokal', 'regal', '🏆', 'Pokale', 'n', 40, shelf + em('🥇', 214, 70, 30) + em('🏆', 263, 70, 40) + em('🏅', 312, 70, 30)], ['goldig', 'regal', '👑', 'Königsregal', 'n', 100, shelf + em('🏆', 213, 70, 36) + em('👑', 263, 70, 40) + em('🏆', 313, 70, 36)],
    ['spiegel', 'ecke', '🪞', 'Spiegel', '', 0, '<rect x="274" y="112" width="62" height="98" rx="8" fill="#a9c6ff" stroke="#dfe6f5" stroke-width="4"/><path d="M284 198 326 122M300 204 334 146" stroke="#fff" stroke-width="6" opacity=".6"/>'],
    ['uhr', 'ecke', '🕒', 'Wanduhr', 'level', 4, ''], ['tv', 'ecke', '📺', 'Fernseher', 'level', 16, '<rect x="268" y="124" width="80" height="54" rx="6" fill="#0b0d10"/><rect x="273" y="129" width="70" height="44" rx="3" fill="#2f7fe0"/><path d="M273 160q20-12 36-2t34-4v19h-70z" fill="#3f9a5a"/><circle cx="328" cy="141" r="6" fill="#fff1b8"/>'],
    ['neon', 'ecke', '💡', 'Neonschild', 'rec', 20, '<rect x="268" y="128" width="78" height="44" rx="12" fill="#0b0d1088" stroke="#ff5cc8" stroke-width="4"/><text x="307" y="159" font-size="25" font-weight="900" font-style="italic" fill="#7ff0ff" text-anchor="middle">GYM</text>'],
    ['ringe', 'decke', '⭕', 'Turnringe', 'level', 9, '<path d="M152 0V92M178 0V92" stroke="#e8c07a" stroke-width="4"/><g fill="none" stroke="#c98a4a" stroke-width="6"><circle cx="152" cy="104" r="11"/><circle cx="178" cy="104" r="11"/></g>'], ['boxsack', 'decke', '🥊', 'Boxsack', 'n', 25, '<path d="M165 0V24M165 24 151 42M165 24 179 42" stroke="#aab4c2" stroke-width="3.500"/><rect x="146" y="40" width="38" height="112" rx="15" fill="#c23a40"/><path d="M146 66h38M146 126h38" stroke="#8d2328" stroke-width="6"/><path d="M154 74v44" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>'],
    ['klein', 'hantel', '🏋️', 'Kleiner Ständer', '', 0, rack(['#5b8cff', '#e5484d'], '#20242c', 2)], ['gross', 'hantel', '💪', 'Großer Ständer', 'n', 30, rack(['#5b8cff', '#e5484d', '#6fe3b8'], '#20242c', 3)], ['golden', 'hantel', '🌟', 'Goldständer', 'rec', 30, rack(['#f2c14e', '#f2c14e', '#f2c14e'], '#5a3a8e', 3)],
    ['rot', 'matte', '🔴', 'Roter Teppich', '', 0, rug('#e5484d', '<ellipse cx="132" cy="380" rx="104" ry="12" fill="none" stroke="#fff9" stroke-width="2.500" stroke-dasharray="9 8"/>')], ['welle', 'matte', '🔵', 'Blauer Teppich', 'rec', 5, rug('#3a63d0', '<ellipse cx="132" cy="380" rx="92" ry="12" fill="#5b8cff"/><ellipse cx="132" cy="380" rx="54" ry="7" fill="#a9c6ff"/>')], ['kern', 'matte', '🥑', 'Avocado-Teppich', 'prot', 10, rug('#3c8230', '<ellipse cx="132" cy="380" rx="108" ry="13" fill="#d6ec86"/><ellipse cx="168" cy="380" rx="34" ry="8" fill="#96603a"/>')],
    ['kaktus', 'pflanze', '🌵', 'Kaktus', '', 0, em('🌵', 320, 390, 46)], ['topf', 'pflanze', '🪴', 'Topfpflanze', 'water', 5, em('🪴', 318, 390, 54)], ['palme', 'pflanze', '🌴', 'Palme', 'water', 30, em('🌴', 316, 390, 78)],
    ['shaker', 'extra', '🥤', 'Shake', 'prot', 5, em('🥤', 266, 392, 34)], ['radio', 'extra', '📻', 'Radio', 'rec', 3, em('📻', 264, 392, 40)], ['kugel', 'extra', '🔔', 'Kettlebell', 'n', 10, '<path d="M253 366q-3-19 11-19t11 19" fill="none" stroke="#20242c" stroke-width="7"/><circle cx="264" cy="375" r="17" fill="#20242c"/><circle cx="264" cy="376" r="8" fill="#5b8cff"/>'], ['eisbad', 'extra', '🛁', 'Eisbad', 'water', 20, em('🛁', 262, 394, 52) + em('🧊', 254, 362, 16) + em('🧊', 274, 364, 14)],
    ['kroete', 'tier', '🐢', 'Schildkröte', 'level', 7, em('🐢', 30, 392, 38)], ['katze', 'tier', '🐈', 'Katze', 'streak', 14, em('🐈', 34, 390, 48)], ['papagei', 'tier', '🦜', 'Papagei', 'n', 60, em('🦜', 30, 388, 46)], ['hund', 'tier', '🐕', 'Hund', 'level', 20, em('🐕', 34, 390, 54)]
  ].map(([id, s, i, n, f, z, art]) => ({ id, s, i, n, f, z, art }));
  const UNIT = { n: ['Workout', 'Workouts'], rec: ['Rekord', 'Rekorde'], streak: ['Tag Serie', 'Tage Serie'], water: ['Mal Wasserziel', 'Mal Wasserziel'], prot: ['Mal Eiweißziel', 'Mal Eiweißziel'] };
  const stats = () => ({ ...avocado.facts(), level: extras.level().l }), free = (x, F) => !x.f || F[x.f] >= x.z;
  const inRoom = s => { const v = S.room[s]; return v === '' ? null : ROOM.find(x => x.s === s && x.id === v) || ROOM.find(x => x.s === s && !x.f) || null };
  function clock() { const d = new Date(), h = (d.getHours() % 12 + d.getMinutes() / 60) * 30, m = d.getMinutes() * 6; return `<circle cx="306" cy="150" r="32" fill="#f2f3f5" stroke="#20242c" stroke-width="6"/><g stroke="#20242c" stroke-linecap="round"><path d="M306 150V134" stroke-width="5" transform="rotate(${h} 306 150)"/><path d="M306 150V127" stroke-width="3.500" transform="rotate(${m} 306 150)"/></g>` }
  let pose = 'push', talk = 0;
  function roomSvg() {
    const a = s => { const x = inRoom(s); return x ? x.id === 'uhr' ? clock() : x.art : '' }, [sky] = gymArt('rest', true);
    /* Aus dem Fenster sieht man den Hintergrund, den die Avocado gerade trägt */
    const view = sky.replace(/^<svg class="bgs" viewBox="[^"]*" preserveAspectRatio="[^"]*"/, '<svg x="28" y="36" width="102" height="88" viewBox="-4 24 190 164" preserveAspectRatio="xMidYMid slice"');
    const me = cut(gymArt(pose)).replace('<svg class="avo"', '<svg x="22" y="150" width="220" height="238"');
    return `<svg viewBox="0 0 358 400" aria-hidden="true">${a('wand')}${a('boden')}<rect x="20" y="28" width="118" height="104" rx="10" fill="#f2f3f5"/>${view}<path d="M79 36V124M28 80H130" stroke="#f2f3f5" stroke-width="5"/>${a('regal')}${a('bild')}${a('ecke')}${a('decke')}${a('hantel')}${a('matte')}${me}${a('tier')}${a('extra')}${a('pflanze')}</svg>`;
  }
  const SAY = ['Noch ein Satz geht!', 'Schau, wie stark ich bin 💪', 'Hier gefällt es mir!', 'Trinken nicht vergessen 💧', 'Was trainieren wir heute?', 'Gemeinsam schaffen wir das!'];
  function room() {
    const r = el('div', null, 'raum'); r.innerHTML = roomSvg(); const b = btn('', () => {
      const P = ['push', 'curl', 'legs', 'rest']; pose = P[(P.indexOf(pose) + 1) % P.length]; r.firstChild.outerHTML = roomSvg(); r.querySelector('.sagt')?.remove(); const s = el('div', pose === 'rest' ? 'Kurze Pause 😴' : SAY[talk++ % SAY.length], 'sagt'); r.append(s); setTimeout(() => s.remove(), 2600);
    }); b.setAttribute('aria-label', 'Avocado antippen'); r.append(b); return r;
  }

  /* ================= Level-Weg ================= */
  const TOP = OUT.at(-1).l, STEP = 122, wave = i => Math.sin(i * 1.12 + .4) * .72 + Math.sin(i * .47) * .28;
  /* Weg als dichte Punktliste, 24 Punkte je Level: zum Malen, zum Laufen und damit kein Baum darauf steht */
  function trail(W, H) {
    const X = i => W / 2 + wave(i) * (W / 2 - 62), Y = i => H - 190 - i * STEP, L = []; for (let i = 0; i < TOP - 1; i++) for (let k = 0; k < 24; k++) { const t = k / 24, e = t * t * (3 - 2 * t); L.push([X(i) + (X(i + 1) - X(i)) * e, Y(i) - t * STEP]) } L.push([X(TOP - 1), Y(TOP - 1)]); return L;
  }
  const frac = v => v.l >= TOP ? TOP - 1 : v.l - 1 + .27 + .33 * (v.xp - v.from) / (v.to - v.from);
  const d = L => 'M' + L.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L');
  function scenery(W, H, L) {
    let s = '', seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, lv = y => (H - 190 - y) / STEP + 1, at = y => L[Math.max(0, Math.min(L.length - 1, Math.round((lv(y) - 1) * 24)))][0], yo = l => H - 190 - (l - 1) * STEP;
    const stop = [[1, '#4aa862'], [6, '#2f8557'], [10, '#256b57'], [13, '#4c7a9a'], [17, '#8fc0e8'], [21, '#5f8fe0'], [24, '#3a3f9a'], [27, '#17123f'], [30, '#05060f']];
    s += `<defs><linearGradient id="wgL" x1="0" y1="1" x2="0" y2="0">${stop.map(([l, c]) => `<stop offset="${Math.min(1, 1 - yo(l) / H).toFixed(3)}" stop-color="${c}"/>`).join('')}</linearGradient></defs><path fill="url(#wgL)" d="M0 0H${W}V${H}H0z"/>`;
    for (const [l, c, h] of [[17.5, '#6f8fb8', 1], [15.6, '#56789c', 1], [13.8, '#3f6180', 1], [12, '#2a6a58', 0], [9.4, '#2f7a55', 0], [6.6, '#358a58', 0], [3.8, '#3f9a5c', 0]]) {
      const y = yo(l); if (h) { let p = `M0 ${y + 330}`, q = ''; for (let i = 0; i <= 4; i++) { const x = i * W / 4, t = y + (i % 2 ? 0 : 74) + rnd() * 40; p += `L${x} ${t}`; if (i % 2) q += `<path d="M${x} ${t}l28 40-12-5-16 13-14-13-13 5z" fill="#fff"/>` } s += `<path d="${p}L${W} ${y + 330}z" fill="${c}"/>${q}` } else s += `<path d="M0 ${y + 40}Q${W * .25} ${y - 34} ${W * .55} ${y + 16}T${W} ${y - 6}V${y + 400}H0z" fill="${c}"/>`;
    }
    for (let y = H - 30; y > 0; y -= 34) {
      const l = lv(y), x = 14 + rnd() * (W - 28), far = Math.abs(x - at(y)) > 74 && Math.abs(x - at(y - 40)) > 62, r = rnd();
      if (l < 12.6) { if (!far) continue; const k = .75 + rnd() * .5; s += l < 5 && r < .55 ? `<g transform="translate(${x} ${y})"><path d="M0 0v10" stroke="#23613a" stroke-width="2.500"/><circle r="5.500" fill="${['#ff7aa8', '#ffe08a', '#fff'][Math.floor(r * 9) % 3]}"/><circle r="2.200" fill="#c98f1d"/></g>` : `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 0h8v14h-8z" fill="#6b4426"/><path d="M0-48 20-13H11L24 3H-24L-11-13H-20z" fill="${l > 7 ? '#174a37' : '#1f6b45'}"/>${l > 10.500 ? '<path d="M0-48 9-32 0-36-9-32z" fill="#fff"/>' : ''}</g>` }
      else if (l > 17.4 && l < 25) { if (r < .5) s += `<g transform="translate(${x} ${y}) scale(${.6 + rnd() * .7})" fill="#fff" opacity="${l > 22 ? .35 : .75}"><ellipse rx="42" ry="13"/><circle cx="-14" cy="-9" r="15"/><circle cx="10" cy="-13" r="19"/></g>` }
      if (l > 22.5) for (let i = 0; i < 3; i++) s += `<circle cx="${rnd() * W}" cy="${y + rnd() * 34}" r="${.8 + rnd() * 1.4}" fill="#fff" opacity="${Math.min(1, (l - 22) / 3) * .85}"/>`;
    }
    const pl = (l, c, x, r) => { const y = yo(l), X = at(y) > W / 2 ? 44 : W - 44; s += `<g transform="translate(${X} ${y})"><circle r="${r}" fill="${c}"/>${x}</g>` };
    pl(25.5, '#4a9dff', '<path d="M-14-8q10-10 18-2t-5 10-13-8zM-4 14q10-8 16 0-8 8-16 0z" fill="#4fd37a"/>', 24); pl(27.5, '#ff9d5c', '<path d="M-24-7q24 9 48 0M-25 8q25 9 50 0" stroke="#d9703a" stroke-width="4" fill="none"/><ellipse rx="42" ry="9" transform="rotate(-18)" fill="none" stroke="#ffe0b0" stroke-width="4" stroke-dasharray="88 62" stroke-dashoffset="-2"/>', 26); pl(29.4, '#c9a4ff', '<circle cx="-7" cy="-6" r="5" fill="#a67be0"/><circle cx="8" cy="5" r="7" fill="#a67be0"/>', 20);
    return s;
  }
  const box = el('div', null, 'ovl'); box.id = 'wegBox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Level-Weg');
  box.innerHTML = '<div id="wegTop"><div><p><span id="wegL"></span><span id="wegN"></span></p><div class="xpb"><i id="wegP"></i></div></div><button type="button" id="wegX" aria-label="Schließen">✕</button></div><div id="wegS"><div id="wegM"></div></div><div id="wegI" class="card" hidden></div>'; document.body.append(box);
  const close = () => { box.hidden = true; $('wegI').hidden = true; $('wegM').replaceChildren() }; $('wegX').onclick = close; document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close() });
  function info(o) {
    const v = extras.level(), ok = o.l <= v.l, on = extras.worn(o.g) === o.id, i = $('wegI'), b = el('div', null, 'bild'), t = el('div', null, 'tx'); b.innerHTML = extras.probe(o, () => gymArt('curl', true).join('')); t.append(el('b', `${o.i} ${o.n}`), el('div', ok ? `Freigeschaltet mit Level ${o.l}` : `Ab Level ${o.l}, noch ${de(50 * o.l * (o.l - 1) - v.xp)} Punkte`, 'mut'));
    const act = ok && !(on && o.g === 'head'); if (act) t.append(btn(on ? 'Ausziehen' : 'Anziehen', () => { extras.wear(o, !on); extras.redraw(); $('wegA').innerHTML = cut(gymArt('curl')); info(o) }, on ? '' : 'p')); else t.append(btn(ok ? 'Trägt sie gerade' : 'Weiter sammeln', () => i.hidden = true)); i.replaceChildren(b, t); i.hidden = false;
    /* Das angetippte Teil soll nicht hinter der Info verschwinden */
    const S0 = $('wegS'), n = $('wegM').querySelectorAll('button')[OUT.indexOf(o)], over = n.offsetTop + 80 - (S0.scrollTop + S0.clientHeight - i.offsetHeight - 24); if (over > 0) S0.scrollBy({ top: over, behavior: calm.matches ? 'auto' : 'smooth' });
  }
  function way() {
    const v = extras.level(), nx = OUT.find(o => o.l > v.l); box.hidden = false; $('wegI').hidden = true; $('wegL').textContent = `Level ${v.l} · ${rank(v.l)}`; $('wegN').textContent = `Noch ${de(v.to - v.xp)}` + (nx ? ` bis ${nx.i}` : ` bis Level ${v.l + 1}`); $('wegP').style.width = (v.xp - v.from) / (v.to - v.from) * 100 + '%';
    const S0 = $('wegS'), M = $('wegM'), W = S0.clientWidth, H = 190 + (TOP - 1) * STEP + 170, L = trail(W, H), end = frac(v), old = Math.min(end, Math.max(0, +(get('kal_weg') ?? end) || 0)); put('kal_weg', end.toFixed(3)); M.style.height = H + 'px';
    const start = [[W * .5 - 40, H + 20], [L[0][0], L[0][1] + 90]], road = `M${start[0].join(' ')}Q${start[1].join(' ')} ${L[0].join(' ')}` + d(L).replace('M', 'L');
    M.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${scenery(W, H, L)}<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${road}" stroke="#0003" stroke-width="42" transform="translate(0 7)"/><path d="${road}" stroke="#f0d9a4" stroke-width="34"/><path d="${road}" stroke="#c9a968" stroke-width="3" stroke-dasharray="10 12"/></g></svg>`;
    for (const o of OUT) { const [x, y] = L[(o.l - 1) * 24], b = btn('', () => info(o), (o.l <= v.l ? 'ok' : '') + (o.l === v.l ? ' jetzt' : '')), n = el('div', o.n, 'nm'); b.append(el('span', o.i), el('b', String(o.l))); b.setAttribute('aria-label', `Level ${o.l}: ${o.n}${o.l <= v.l ? '' : ', noch gesperrt'}`); b.style.cssText = `left:${x}px;top:${y}px`; n.style.cssText = (x > W / 2 ? `right:${W - x + 42}px` : `left:${x + 42}px`) + `;top:${y}px`; M.append(b, n) }
    const A = el('div'); A.id = 'wegA'; A.innerHTML = cut(gymArt('curl')); M.append(A);
    const go = q => { const i = q * 24, a = L[Math.floor(i)], b = L[Math.min(L.length - 1, Math.floor(i) + 1)], f = i % 1, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; A.style.left = x + 'px'; A.style.top = y + 'px'; return y }, see = y => S0.scrollTop = y - S0.clientHeight * .56;
    if (calm.matches || end - old < .02) return see(go(end));
    see(go(old)); const t0 = performance.now(), T = Math.min(3200, 900 + (end - old) * 500), step = n => { if (box.hidden || !A.isConnected) return; const t = Math.min(1, Math.max(0, (n - t0 - 500) / T)), e = t * t * (3 - 2 * t); see(go(old + (end - old) * e)); A.style.transform = t < 1 ? `translateY(${-Math.abs(Math.sin(n / 95)) * 7}px)` : ''; if (t < 1) requestAnimationFrame(step) }; requestAnimationFrame(step);
  }
  /* Ausschnitt vom Weg in der Karte: dieses Level und die nächsten drei */
  function strip(v) {
    const a = Math.min(v.l, TOP - 3), X = i => 44 + i * 90, Y = i => (i % 2 ? 44 : 62), L = []; for (let i = -.6; i <= 3.6; i += .05) { const k = Math.floor(i), t = i - k, e = t * t * (3 - 2 * t); L.push([X(i), Y(Math.abs(k)) + (Y(Math.abs(k + 1)) - Y(Math.abs(k))) * e]) }
    const q = v.l >= TOP ? 3 : .33 + .3 * (v.xp - v.from) / (v.to - v.from), p = L[Math.round((q + .6) / .05)], b = btn('', way, 'weg'), nx = OUT.find(o => o.l > v.l);
    b.innerHTML = `<svg viewBox="0 0 358 96" aria-hidden="true"><path d="M0 0H358V96H0z" fill="#2c6b63"/><path d="M0 0H358V46Q270 18 180 40T0 34z" fill="#33428a"/><path d="M0 76Q90 58 190 78T358 70V96H0z" fill="#2f8557"/><g fill="none" stroke-linecap="round"><path d="${d(L)}" stroke="#f0d9a4" stroke-width="17"/><path d="${d(L)}" stroke="#c9a968" stroke-width="2" stroke-dasharray="7 8"/></g>${[0, 1, 2, 3].map(i => { const o = OUT[a + i - 1], ok = o.l <= v.l; return `<circle cx="${X(i)}" cy="${Y(i)}" r="19" fill="${ok ? '#2f9a6a' : '#1b2140'}" stroke="${o.l === v.l ? '#ffe08a' : ok ? '#fff' : '#ffffff70'}" stroke-width="3"/><text x="${X(i)}" y="${Y(i) + 6.5}" font-size="18" text-anchor="middle" opacity="${ok ? 1 : .6}">${o.i}</text><rect x="${X(i) - 12}" y="${Y(i) + 13}" width="24" height="14" rx="7" fill="${ok ? '#fff' : '#39406b'}"/><text x="${X(i)}" y="${Y(i) + 23.5}" font-size="10.500" font-weight="900" text-anchor="middle" fill="${ok ? '#15181d' : '#fff'}">${o.l}</text>` }).join('')}${cut(gymArt('curl', true)).replace('<svg class="avo"', `<svg x="${p[0] - 27}" y="${p[1] - 52}" width="54" height="60"`)}</svg>`;
    const t = el('div'); t.append(el('span', `Noch ${de(v.to - v.xp)} Punkte bis Level ${v.l + 1}` + (nx ? `: ${nx.n}` : '')), el('i', 'Zum Weg ›')); b.append(t); return b;
  }

  /* ================= Karte im Profil ================= */
  let key = '', tab = 'kleid', all = false, slot = 'wand';
  function clothes(v) {
    const g = el('div', null, 'outs'), l = all ? OUT : OUT.slice(0, OUT.filter(o => o.l <= v.l).length + 3), r = [g];
    for (const o of l) { const b = btn('', () => { extras.wear(o, extras.worn(o.g) !== o.id); card(); extras.redraw() }); b.append(el('span', v.l >= o.l ? o.i : '🔒'), o.n); if (v.l < o.l) { b.append(el('small', 'ab Level ' + o.l)); b.disabled = true } b.setAttribute('aria-pressed', extras.worn(o.g) === o.id); g.append(b) }
    if (all || l.length < OUT.length) { const m = btn(all ? 'Weniger anzeigen' : `Alle ${OUT.length} Teile bis Level ${TOP} ansehen`, () => { all = !all; card() }); m.style.cssText = 'width:100%;margin-top:10px'; r.push(m) } return r;
  }
  function things() {
    const F = stats(), p = el('div', null, 'plz'), g = el('div', null, 'outs'), must = SLOT.find(s => s[0] === slot)[2], now = inRoom(slot), own = ROOM.filter(x => free(x, F)).length;
    for (const [id, n] of SLOT) { const b = btn(n, () => { slot = id; card() }); b.setAttribute('aria-pressed', id === slot); p.append(b) }
    for (const x of ROOM.filter(x => x.s === slot)) {
      const ok = free(x, F), on = now === x, b = btn('', () => { if (on && must) return; S.room[slot] = on ? '' : x.id; save('room', slot); card() }); b.append(el('span', ok ? x.i : '🔒'), x.n); if (!ok) { b.append(el('small', x.f === 'level' ? 'ab Level ' + x.z : `${de(F[x.f])} von ${x.z} ${UNIT[x.f][x.z === 1 ? 0 : 1]}`)); b.disabled = !on } b.setAttribute('aria-pressed', on); g.append(b);
    }
    return [p, g, el('p', `${own} von ${ROOM.length} Sachen freigeschaltet. ${must ? '' : 'Nochmal tippen räumt den Platz leer. '}Durchs Fenster siehst du den Hintergrund aus der Kleidung.`, 'mut')];
  }
  function card() {
    const v = extras.level(), k = JSON.stringify([v, S.avo, S.room, tab, all, slot, avocado.face(), gymItems.length, today()]); if (k === key) return;
    const inn = el('div', null, 'in'), h = el('div', null, 'lvrow'), seg = el('div', null, 'seg'), info = el('details'), ul = el('ul'); h.append(el('b', 'Level ' + v.l), el('span', rank(v.l)));
    seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Avocado einrichten'); for (const [id, n] of [['kleid', '👕 Kleidung'], ['gym', '🏠 Gym einrichten']]) { const b = btn(n, () => { tab = id; card() }, tab === id ? 'on' : ''); b.setAttribute('aria-pressed', tab === id); seg.append(b) }
    info.append(el('summary', 'So sammelst du Punkte')); for (const t of ['Workout gemacht: 50', '🏆 Rekord mit neuem Gewicht: 15', '🏆 Rekord mit mehr Wiederholungen: 5', 'Eiweißziel erreicht: 15', 'Essen eingetragen: 10', 'Wasserziel erreicht: 10', 'Alle Supplemente abgehakt: 5', 'Monats-Challenge geschafft: 150']) ul.append(el('li', t)); info.append(ul, 'Gezählt wird einmal pro Tag, Rekorde einmal pro Übung und Workout. Verlieren kannst du nichts, auch nicht an Pausentagen.');
    inn.append(h, strip(v), seg, ...(tab === 'gym' ? things() : clothes(v)), info); $('avoCard').replaceChildren(room(), inn); key = k;
  }

  /* Hinweis auf „Heute“, wenn es neue Sachen fürs Gym gibt */
  extras.noteFns.push(() => {
    const F = stats(), own = ROOM.filter(x => x.f && free(x, F)).map(x => x.s + '.' + x.id); let seen = null; try { seen = JSON.parse(get('kal_room')) } catch {} const neu = own.filter(x => !seen?.includes(x)); if (seen && !neu.length) return [];
    const done = () => { put('kal_room', JSON.stringify([...new Set([...(seen || []), ...own])])); extras.draw() }, one = ROOM.find(x => x.s + '.' + x.id === neu[0]);
    return [{ k: 'g' + (seen ? neu.join() : 'neu'), i: '🏠', t: !seen ? 'Deine Avocado hat jetzt ein eigenes Gym zum Einrichten!' : neu.length === 1 ? `Neu fürs Avocado-Gym: ${one.i} ${one.n}` : `${neu.length} neue Sachen fürs Avocado-Gym!`, b: [['Ausblenden', done], ['Ansehen', () => { tab = 'gym'; if (seen && one) slot = one.s; done(); show('me'); scrollTo(0, 0) }, 'p']] }];
  });
  return { card, way, ROOM, SLOT };
})();
redrawAll();
