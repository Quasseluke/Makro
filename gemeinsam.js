/* Makro und RepUp sind eine App: index.html ist die Hülle mit der Menüleiste, der Trainingsteil (repup/) läuft darin
   in einem Rahmen (Klasse "embed"). Hier: gemeinsames Gewicht, laufendes Workout, Umzug vom alten RepUp-Icon.
   Wird in beiden Seiten vor dem Hauptskript geladen, damit beide schon den abgeglichenen Stand lesen. */
/* Rekorde für Level und Training, damit beide gleich zählen. Stand einer Übung: kg = schwerstes Gewicht, top = meiste
   Wiederholungen damit, one = bestes geschätztes Maximum, r = meiste Wiederholungen überhaupt */
self.rekord = {
  PT: { kg: 15, r: 5, '': 0 },
  leer: () => ({ kg: 0, top: 0, one: 0, r: 0 }),
  max: s => s.r > 1 ? s.kg * (1 + s.r / 30) : s.kg,
  dazu(h, s) { const k = +s.kg || 0, r = +s.r || 0; if (s.w || !r) return h; return { kg: Math.max(h.kg, k), top: k > h.kg ? r : k === h.kg ? Math.max(h.top, r) : h.top, one: Math.max(h.one, this.max({ kg: k, r })), r: Math.max(h.r, r) } },
  /* 'kg' = neues Gewicht, 'r' = mehr Wiederholungen, '' = kein Rekord. Beim ersten Mal gibt es noch nichts zu schlagen */
  art(h, s) { const k = +s.kg || 0, r = +s.r || 0; if (s.w || !r || !h.r) return ''; if (k > h.kg) return 'kg'; return k === h.kg && r > h.top || k && this.max({ kg: k, r }) > h.one + .001 ? 'r' : '' },
  best(h, sets) { const a = sets.map(s => this.art(h, s)); return a.includes('kg') ? 'kg' : a.includes('r') ? 'r' : '' }
};
(() => {
  const inRep = /\/repup\//.test(location.pathname);
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
  const embed = inRep && parent !== self, W0 = embed ? parent : self;
  const alone = W0.navigator.standalone === true || W0.matchMedia('(display-mode: standalone)').matches;
  if (embed) document.documentElement.classList.add('embed');
  if (!inRep) set('apps_home', 1);
  /* Nur das alte, eigene RepUp-Icon startet direkt in RepUp und kennt Makro nicht */
  const oldIcon = inRep && !embed && alone && !get('apps_home', 0);
  /* Trainingsteil direkt aufgerufen: in die gemeinsame App wechseln */
  if (inRep && !embed && !oldIcon) { location.replace('../#training'); return }

  /* ---- Gewicht abgleichen: Was sich seit dem letzten Abgleich geändert hat, gilt für beide ---- */
  const dayOf = ms => { const d = new Date(ms); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) };
  const okKg = v => typeof v === 'number' && v >= 20 && v <= 400;
  function syncWeights() {
    const kal = get('kal', null), items = get('wo_items', null);
    if (!kal && !items) return;
    const base = kal && items ? get('apps_kg', {}) : {}, K = kal || {}, I = items || {}, W = K.weights ||= {}, R = {}, now = {};
    for (const o of Object.values(I)) if (o?.type === 'body' && okKg(o.kg) && isFinite(o.date)) (R[dayOf(o.date)] ||= []).push(o);
    for (const d in R) R[d].sort((a, b) => b.date - a.date);
    let ck = false, ci = false;
    for (const d of new Set([...Object.keys(W), ...Object.keys(R), ...Object.keys(base)])) {
      const a = okKg(W[d]) ? W[d] : undefined, b = R[d]?.[0].kg, s = base[d];
      let v = a;
      if (a !== b) {
        if (a !== s && b !== s) v = a ?? b; else v = a !== s ? a : b;
        if (v !== a) { if (v == null) delete W[d]; else W[d] = v; ck = true }
        if (v !== b) {
          ci = true;
          if (v == null) for (const o of R[d]) { delete o.kg; if (Object.keys(o).length <= 3) delete I[o.id] }
          else if (R[d]) R[d][0].kg = v;
          else I['bm' + d] = { id: 'bm' + d, type: 'body', date: Math.min(Date.now(), new Date(d + 'T12:00').getTime()), kg: v };
        }
      }
      if (v != null) now[d] = v;
    }
    if (ck) set('kal', K);
    if (ci) set('wo_items', I);
    set('apps_kg', now);
  }
  /* Nur die Hülle gleicht ab, beim Start und bei jedem Wechsel des Bereichs */
  if (!inRep) (window.syncWeights = () => { try { syncWeights() } catch (e) { console.warn('Gewicht nicht abgeglichen', e) } })();

  /* ---- Läuft noch ein Workout, geht es beim Öffnen direkt dort weiter ---- */
  const act = get('wo_active', null);
  let seen = true; try { seen = sessionStorage.getItem('apps_seen'); sessionStorage.setItem('apps_seen', '1') } catch {}
  if (!inRep) window.startTab = location.hash === '#training' || alone && !seen && act && Date.now() - act.start < 6 * 36e5 ? 'train' : 'today';
  /* Aus dem Zwischenspeicher zurückgeholte Seiten haben einen alten Stand */
  if (!embed) addEventListener('pageshow', e => { if (e.persisted) location.reload() });

  const css = document.createElement('style');
  css.textContent = `.move b{display:block;font-size:17px;margin-bottom:4px}.move ol{margin:8px 0;padding-left:20px}.move li{margin:4px 0}.move textarea{width:100%;min-height:90px;margin:8px 0;font:inherit;color:inherit;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:9px}`;
  document.head.append(css);

  /* ---- Umzug: altes RepUp-Icon kopiert, die gemeinsame App fügt ein ---- */
  if (!inRep) return;
  const hasWorkouts = () => { try { return hist().length > 0 } catch { return false } };
  window.moveCard = () => oldIcon
    ? `<div class="card move"><b>RepUp ist jetzt in Makro 🥑</b><div class="mut">Essen und Training sind eine App. So nimmst du deine Workouts mit:</div><ol class="mut"><li>Hier auf „Workouts kopieren“ tippen.</li><li>Makro öffnen und unten auf „Training“ tippen.</li><li>Dort auf „Einfügen“ tippen.</li></ol><button class="p w" data-move="copy">Workouts kopieren</button><div class="mut" id="mvMsg" role="status"></div></div>`
    : alone && !hasWorkouts() && !get('apps_moved', 0)
      ? `<div class="card move"><b>Workouts rüberholen</b><ol class="mut"><li>Altes RepUp-Icon öffnen und „Workouts kopieren“ tippen.</li><li>Hierher zurückkommen und einfügen.</li></ol><button class="p w" data-move="paste">Einfügen</button><button class="w" data-move="skip">Brauche ich nicht</button><div class="mut" id="mvMsg" role="status"></div></div>` : '';
  const say = t => { const m = document.getElementById('mvMsg'); if (m) m.textContent = t };
  const manual = t => { say(t ? 'Bitte den ganzen Text von Hand kopieren:' : 'Bitte hier einfügen und dann nochmal auf „Einfügen“ tippen:');
    if (!document.getElementById('mvTxt')) document.getElementById('mvMsg')?.insertAdjacentHTML('afterend', '<textarea id="mvTxt" aria-label="Workout-Daten"></textarea>');
    const x = document.getElementById('mvTxt'); if (x) { if (t) x.value = t; x.focus(); x.select() } };
  document.addEventListener('click', async e => {
    const m = e.target.closest?.('[data-move]')?.dataset.move; if (!m) return;
    if (m === 'skip') { set('apps_moved', 1); return render() }
    if (m === 'copy') {
      const t = JSON.stringify({ ...JSON.parse(backupData()), set: { rest: get('wo_rest', 90), step: get('wo_step', 5) } });
      try { await navigator.clipboard.writeText(t); say(`Kopiert: ${hist().length} Workouts. Jetzt Makro öffnen, unten auf „Training“ und dann auf „Einfügen“ tippen. Lösch dieses Icon erst, wenn dort alles da ist.`) } catch { manual(t) }
      try { const n = await phDo('readonly', o => o.count()); if (n) document.getElementById('mvMsg').append(` Deine ${n} Fotos kommen nicht mit. Sichere sie vorher unter „Fortschritt“ mit „Alle Fotos sichern“.`) } catch {}
      return;
    }
    let t = document.getElementById('mvTxt')?.value.trim() || '';
    if (!t) try { t = (await navigator.clipboard.readText()).trim() } catch {}
    if (!t) return manual('');
    let j = null; try { j = JSON.parse(t) } catch {}
    if (j?.app !== 'workoutlog') return say('Das sind keine RepUp-Daten. Tippe im alten RepUp zuerst auf „Workouts kopieren“.');
    const s = j.set || {}; if (s.rest > 0 && s.rest <= 600) { rest = s.rest; ls.set('rest', rest) } if (s.step > 0 && s.step <= 50) { step = s.step; ls.set('step', step) }
    restore(t);
  });
})();
