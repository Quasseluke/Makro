/* Kamerafeld in der App: Das Bild läuft in einem Feld statt im ganzen Bildschirm, und das Foto bleibt danach stehen,
   mit dem Stand darauf (wird gelesen, erkannt, nicht geklappt). Wird vor ki.js geladen.
   foto.field(platz, {hint, wait, ratio, size, max, onTake}) → {open, close, busy, done, fail, shots}
   Ohne Kamera-Erlaubnis oder mit „Immer die Handykamera“ (kal_cam) geht es über das Dateifeld, auch dann bleibt das Foto stehen. */
const foto = (() => {
  const css = document.createElement('style');
  css.textContent = `.fcam{margin:12px 0}.fcam[hidden],.fcam [hidden]{display:none!important}.fbox{position:relative;border-radius:22px;overflow:hidden;background:#07080a;border:1px solid var(--line)}.fbox video,.fbox .fimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}.fbox .fx{position:absolute;right:10px;top:10px;width:40px;height:40px;padding:0;border-radius:50%;background:#0b0d10b8!important;border:0!important;color:#fff;z-index:3}
.ftip{position:absolute;left:12px;right:60px;top:12px;color:#fff;font-size:.86rem;font-weight:600;line-height:1.3;text-shadow:0 1px 5px #000}.fmsg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:54px 22px 20px;color:#fff;font-size:.92rem;line-height:1.45}
.fst{position:absolute;left:10px;right:10px;bottom:10px;display:flex;align-items:center;gap:11px;background:#0b0d10d9;color:#fff;border-radius:18px;padding:9px 13px;font-weight:700;font-size:.92rem;line-height:1.3;z-index:2;animation:up .25s}.fst svg{width:44px;height:44px;border-radius:14px;background:linear-gradient(135deg,#6fe3b8,#0e9f7e);flex:none}.fst.w svg{animation:kib 1.1s ease-in-out infinite alternate}.fst.bad{background:#4a1d22e8}
.fscan{position:absolute;left:0;right:0;height:3px;top:8%;background:#6fe3b8;box-shadow:0 0 16px 3px #6fe3b8;z-index:1;animation:fscan 1.7s ease-in-out infinite alternate}@keyframes fscan{to{top:90%}}.fblitz{position:absolute;inset:0;background:#fff;z-index:4;pointer-events:none;animation:fblitz .35s forwards}@keyframes fblitz{to{opacity:0}}
.fbar{display:grid;grid-template-columns:1fr 78px 1fr;gap:10px;align-items:center;margin-top:12px}.fbar button{padding:11px 6px;font-size:.84rem}.fbar .fgo{width:74px;height:74px;padding:0;border-radius:50%;background:#fff!important;border:6px solid var(--ac)!important;justify-self:center}.fbar .fgo:active{transform:scale(.92)}.fbar .fgo:disabled{opacity:.35}
.fnext{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:9px;margin-top:10px}.fnext button{padding:12px 6px;font-size:.9rem}.fcam label{display:flex!important;align-items:center;gap:10px;margin:11px 0 0!important;font-size:.82rem;line-height:1.35;color:var(--mut)}.fcam label input{width:20px;height:20px;flex:none;margin:0;accent-color:var(--ac)}
.fth{display:flex;gap:9px;margin-top:10px}.fth div{position:relative;width:78px;height:78px}.fth img{width:100%;height:100%;object-fit:cover;border-radius:14px;display:block}.fth button{position:absolute;right:-5px;top:-5px;width:30px;height:30px;padding:0;border-radius:50%;font-size:.75rem;background:#0b0d10!important;color:#fff}
#mealCam:has(.fcam:not([hidden]))~#aiTools #aiPhoto,#item:has(#tabCam .fcam:not([hidden])) #tabBtn{display:none}
@media (prefers-reduced-motion:reduce){.fscan,.fblitz,.fst.w svg{animation:none}.fblitz{display:none}}`;
  document.head.append(css);
  const btn = (t, f, c) => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b }, all = [];
  let phone = false; try { phone = localStorage.getItem('kal_cam') === 'handy' } catch {}
  const setPhone = v => { phone = v; try { localStorage.setItem('kal_cam', v ? 'handy' : 'feld') } catch {} };
  const pick = (cam, multi) => new Promise(ok => { const i = el('input'); i.type = 'file'; i.accept = 'image/*'; i.className = 'ffile'; i.hidden = true; if (cam) i.setAttribute('capture', 'environment'); else i.multiple = multi; i.onchange = () => { ok([...i.files]); i.remove() }; i.oncancel = () => { ok([]); i.remove() }; document.querySelectorAll('.ffile').forEach(x => x.remove()); document.body.append(i); i.click() });

  function field(host, o) {
    const max = o.max || 1, root = el('div', null, 'fcam'), box = el('div', null, 'fbox'), bar = el('div', null, 'fbar'), next = el('div', null, 'fnext'), th = el('div', null, 'fth'), lab = el('label'), chk = el('input'); root.hidden = true; box.style.aspectRatio = o.ratio || 1; chk.type = 'checkbox'; lab.append(chk, 'Immer die Handykamera nehmen, dann fragt das iPhone nicht nach der Erlaubnis'); root.append(box, bar, next, th, lab); host.append(root);
    let cam = null, run = 0, shots = [], mode = 'zu';
    const x = btn('✕', () => api.close()); x.className = 'fx'; x.setAttribute('aria-label', 'Foto schließen');
    const off = () => { run++; cam?.getTracks().forEach(t => t.stop()); cam = null };
    const view = (...n) => box.replaceChildren(...n, x), url = b => b.u ||= URL.createObjectURL(b);
    const free = () => { for (const b of shots) if (b.u) URL.revokeObjectURL(b.u); shots = [] };
    function parts() { bar.hidden = mode !== 'live' && mode !== 'leer'; next.hidden = !bar.hidden || max > 1; lab.hidden = bar.hidden && !phone; chk.checked = phone; box.hidden = max > 1 && shots.length >= max && mode !== 'live' }
    function thumbs() { th.hidden = max < 2 || !shots.length; th.replaceChildren(...shots.map((b, i) => { const d = el('div'), m = el('img'), r = btn('✕', () => { URL.revokeObjectURL(b.u); shots.splice(i, 1); thumbs(); o.onChange?.(shots); if (mode === 'voll') { if (!phone) return live(); mode = 'leer'; view(el('div', 'Du kannst noch ein Foto dazunehmen.', 'fmsg')); parts() } }); m.src = url(b); m.alt = `Foto ${i + 1}`; r.setAttribute('aria-label', `Foto ${i + 1} entfernen`); d.append(m, r); return d })) }
    async function live() {
      off(); const my = run; for (const f of all) if (f !== api) f.pause(); stop(); if (max < 2) free(); mode = 'live'; root.hidden = false; o.onChange?.(shots); const v = el('video'), go = bar.querySelector('.fgo'); v.muted = true; v.autoplay = true; v.playsInline = true; v.setAttribute('playsinline', ''); go.disabled = true; parts(); const tip = el('div', 'Kamera startet …', 'ftip'); view(v, tip); root.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false }); if (my !== run) return s.getTracks().forEach(t => t.stop());
        cam = s; v.srcObject = s; await v.play(); if (my !== run) return; tip.textContent = o.hint; go.disabled = false;
      } catch { if (my !== run) return; off(); mode = 'leer'; view(el('div', 'Die Kamera geht hier gerade nicht. Erlaub sie, wenn dein Handy fragt, oder nimm unten die Handykamera oder die Galerie.', 'fmsg')); parts() }
    }
    /* Aufnehmen, was im Feld zu sehen ist: gleicher Ausschnitt wie object-fit: cover */
    async function shoot() {
      const v = box.querySelector('video'); if (!cam || !v?.videoWidth) return; const W = v.videoWidth, H = v.videoHeight, r = box.clientWidth / box.clientHeight, w = Math.min(W, H * r), h = w / r, k = Math.min(1, (o.size || 1280) / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(v, (W - w) / 2, (H - h) / 2, w, h, 0, 0, c.width, c.height); navigator.vibrate?.(30);
      const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .88)); if (b) take([b]);
    }
    async function files(direct) { const l = await pick(direct, max > 1); if (!l.length) return; try { take(await Promise.all(l.slice(0, max).map(f => shrink(f, o.size || 1280)))) } catch { root.hidden = false; off(); mode = 'leer'; view(el('div', 'Das Foto konnte nicht gelesen werden. Versuch es nochmal.', 'fmsg')); parts() } }
    function take(l) {
      root.hidden = false; if (max > 1) { shots = [...shots, ...l].slice(0, max); const z = el('div', null, 'fblitz'); if (cam && shots.length < max) box.append(z), setTimeout(() => z.remove(), 400); else { off(); mode = shots.length < max ? 'leer' : 'voll'; if (mode === 'leer') view(el('div', 'Foto ist da. Du kannst noch eins dazunehmen.', 'fmsg')) } parts(); thumbs(); return o.onChange?.(shots) }
      off(); free(); shots = l.slice(0, 1); still(); box.append(el('div', null, 'fblitz')); o.onTake(shots[0]);
    }
    function still() { mode = 'foto'; const m = el('img', null, 'fimg'); m.src = url(shots[0]); m.alt = 'Dein Foto'; view(m); parts(); buttons() }
    const buttons = (again, ok) => next.replaceChildren(btn('📷 Neues Foto', () => { if (!busy) api.open() }), ...again ? [btn('↻ Nochmal lesen', () => { if (!busy) o.onTake(shots[0]) }, 'p')] : ok && o.next ? [btn(o.next[0], o.next[1], 'p')] : []);
    function state(t, c) { box.querySelectorAll('.fst,.fscan').forEach(n => n.remove()); if (!t || mode !== 'foto') return; const s = el('div', null, 'fst ' + c); s.setAttribute('role', 'status'); s.innerHTML = gymArt('head', true); s.append(el('span', t)); box.append(s); if (c === 'w') box.append(el('div', null, 'fscan')) }
    const api = {
      open() { if (phone || !navigator.mediaDevices?.getUserMedia) return files(true); return live() },
      gallery: () => files(false),
      close() { off(); free(); mode = 'zu'; root.hidden = true; thumbs(); box.replaceChildren(); o.onChange?.(shots) },
      /* Kamera aus, ein gemachtes Foto bleibt */
      pause() { if (mode !== 'live') return; off(); if (shots.length) { mode = 'leer'; view(el('div', 'Du kannst noch ein Foto dazunehmen.', 'fmsg')); parts() } else api.close() },
      busy: t => { next.querySelectorAll('button').forEach(b => b.disabled = true); state(t || o.wait, 'w') }, done: t => { buttons(false, true); state('✓ ' + t, 'ok') }, fail: t => { buttons(true); state(t, 'bad') },
      get shots() { return shots }, get mode() { return mode }, live
    };
    const go = btn('', shoot, 'fgo'); go.setAttribute('aria-label', 'Foto machen'); bar.append(btn('🖼 Galerie', () => files(false)), go, btn('📱 Handykamera', () => files(true)));
    chk.onchange = () => { setPhone(chk.checked); if (phone) files(true) }; thumbs(); all.push(api); return api;
  }
  /* Im Hintergrund ist die Kamera aus, beim Zurückkommen geht es weiter. Beim Verlassen der Seite geht sie ganz aus. */
  let wake = [];
  document.addEventListener('visibilitychange', () => { if (document.hidden) { wake = all.filter(f => f.mode === 'live'); wake.forEach(f => f.pause()) } else { const l = wake; wake = []; if (!phone) l.forEach(f => f.live()) } });
  new MutationObserver(() => { if ($('v-add').hidden) all.forEach(f => { if (!f.over) f.pause() }) }).observe($('v-add'), { attributes: true, attributeFilter: ['hidden'] });

  /* Barcode-Foto: bleibt klein stehen, bis das Produkt da ist */
  const peek = el('div', null, 'fcam'); peek.hidden = true; $('photo').after(peek); let pu = '';
  function barcode(file) { if (pu) URL.revokeObjectURL(pu); pu = ''; peek.replaceChildren(); peek.hidden = !file; if (!file) return () => {}; pu = URL.createObjectURL(file); const b = el('div', null, 'fbox'), m = el('img', null, 'fimg'), n = el('div', null, 'fnext'); b.style.aspectRatio = '16/10'; m.src = pu; m.alt = 'Dein Barcode-Foto'; b.append(m); n.append(btn('📷 Neues Foto', () => $('photo').click())); peek.append(b, n);
    return (t, c) => { b.querySelectorAll('.fst,.fscan').forEach(x => x.remove()); const s = el('div', null, 'fst ' + c); s.innerHTML = gymArt('head', true); s.append(el('span', t)); b.append(s); if (c === 'w') b.append(el('div', null, 'fscan')) } }

  const meal = field($('mealCam'), { hint: 'Teller ganz ins Bild, am besten schräg von oben', wait: 'Foto ist da! Ich schau es mir an …', ratio: 1, size: 1280, next: ['Mengen prüfen ↓', () => $('aiSum').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' })], onTake: b => ai(b) });
  const table = field($('tabCam'), { hint: 'Nährwerttabelle gerade und nah ins Bild', wait: 'Foto ist da! Ich lese die Tabelle …', ratio: '4/5', size: 1600, onTake: b => readTab(b) });
  return { field, meal, table, barcode, pause: () => all.forEach(f => f.pause()) };
})();
