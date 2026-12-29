/* Verbindet Makro und RepUp unter einem Icon: Umschalter, gemeinsames Gewicht, Umzug vom alten RepUp-Icon.
   Wird in beiden Seiten vor dem Hauptskript geladen, damit die Apps schon den abgeglichenen Stand lesen. */
(() => {
  const inRep = /\/repup\//.test(location.pathname);
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
  const alone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (!inRep) set('apps_home', 1);
  /* Nur das alte, eigene RepUp-Icon startet direkt in RepUp und kennt Makro nicht */
  const oldIcon = inRep && alone && !get('apps_home', 0);

  /* ---- Gewicht abgleichen: Was sich seit dem letzten Abgleich geändert hat, gilt für beide ---- */
  const dayOf = ms => { const d = new Date(ms); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) };
  const okKg = v => typeof v === 'number' && v >= 20 && v <= 400;
  function syncWeights() {
    if (oldIcon) return;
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
  try { syncWeights() } catch (e) { console.warn('Gewicht nicht abgeglichen', e) }

  /* ---- Läuft noch ein Workout, geht es beim Öffnen direkt dort weiter ---- */
  const act = get('wo_active', null);
  let seen = true; try { seen = sessionStorage.getItem('apps_seen'); sessionStorage.setItem('apps_seen', '1') } catch {}
  if (!inRep && alone && !seen && act && Date.now() - act.start < 6 * 36e5) { location.replace('repup/'); return }
  /* Aus dem Zwischenspeicher zurückgeholte Seiten haben einen alten Stand */
  addEventListener('pageshow', e => { if (e.persisted) location.reload() });

  /* ---- Umschalter ---- */
  const css = document.createElement('style');
  css.textContent = `#apps{position:sticky;top:0;z-index:1;padding:calc(env(safe-area-inset-top) + 8px) 16px 8px;background:color-mix(in srgb,var(--bg) 86%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
#apps div{max-width:408px;margin:auto;display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:15px;background:var(--card);border:1px solid var(--line)}
#apps a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:40px;border-radius:11px;color:var(--mut);font-weight:700;font-size:15px;text-decoration:none}
#apps a[aria-current]{background:color-mix(in srgb,var(--ac,var(--acc)) 20%,transparent);color:var(--fg)}
#apps svg{width:20px;height:20px;flex:none}#apps i{width:8px;height:8px;border-radius:50%;background:#22c55e}
body.training #apps{position:static}body:has(#wizard:not([hidden])) #apps{display:none}
#apps+main{padding-top:10px}.move b{display:block;font-size:17px;margin-bottom:4px}.move ol{margin:8px 0;padding-left:20px}.move li{margin:4px 0}.move textarea{width:100%;min-height:90px;margin:8px 0;font:inherit;color:inherit;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:9px}`;
  document.head.append(css);
  const AV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C9 2 8.300 5 7.500 8 6.800 10.500 5 11.800 5 15a7 7 0 0 0 14 0c0-3.200-1.800-4.500-2.500-7C15.700 5 15 2 12 2z" fill="#8fc25a"/><circle cx="12" cy="15" r="3.200" fill="#96603a"/></svg>';
  const DB = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="#5b8cff"><path d="M2 10h1.500v4H2zM4.500 7H8v10H4.500zM8 11h8v2H8zM16 7h3.500v10H16zM20.500 10H22v4h-1.500z"/></svg>';
  if (!oldIcon) {
    const bar = document.createElement('div'); bar.id = 'apps'; bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', 'App wechseln');
    bar.innerHTML = `<div><a href="${inRep ? '../' : './'}" ${inRep ? '' : 'aria-current="page"'}>${AV}Makro</a><a href="${inRep ? './' : 'repup/'}" ${inRep ? 'aria-current="page"' : ''}>${DB}RepUp${act ? '<i title="Workout läuft"></i>' : ''}</a></div>`;
    document.body.prepend(bar);
    bar.onclick = e => {
      const a = e.target.closest('a'); if (!a) return; e.preventDefault();
      if (a.hasAttribute('aria-current')) return scrollTo({ top: 0, behavior: 'smooth' });
      /* Versionsnummer anhängen, damit RepUp nie veraltet aus dem Zwischenspeicher kommt */
      location.replace(inRep ? '../' : 'repup/' + (typeof VERSION === 'string' && VERSION !== 'dev' ? '?v=' + VERSION : ''));
    };
  }

  /* ---- Umzug: altes RepUp-Icon kopiert, die gemeinsame App fügt ein ---- */
  if (!inRep) return;
  const hasWorkouts = () => { try { return hist().length > 0 } catch { return false } };
  window.moveCard = () => oldIcon
    ? `<div class="card move"><b>RepUp ist jetzt in Makro 🥑</b><div class="mut">Beide Apps laufen unter dem Makro-Icon. So nimmst du deine Workouts mit:</div><ol class="mut"><li>Hier auf „Workouts kopieren“ tippen.</li><li>Makro öffnen und oben auf „RepUp“ tippen.</li><li>Dort auf „Einfügen“ tippen.</li></ol><button class="p w" data-move="copy">Workouts kopieren</button><div class="mut" id="mvMsg" role="status"></div></div>`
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
      try { await navigator.clipboard.writeText(t); say(`Kopiert: ${hist().length} Workouts. Jetzt Makro öffnen, oben auf „RepUp“ und dann auf „Einfügen“ tippen. Lösch dieses Icon erst, wenn dort alles da ist.`) } catch { manual(t) }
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
