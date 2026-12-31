/* Eigene Übungen anlegen, ändern und löschen. Wird nach dem Hauptskript in repup/index.html geladen.
   Gespeichert als {id, type:'ex', n, m (Gruppe), time, like (Übung mit derselben Bewegung), mus:[[Hauptmuskeln],[Hilfsmuskeln]], rest, step, tips, gone}.
   gone = gelöscht, aber noch in alten Workouts: aus den Listen raus, Name und Verlauf bleiben. */
const ownEx = (() => {
  const css = document.createElement('style');
  css.textContent = `.ue label.t{display:block;margin:16px 0 6px;font-weight:700}.ue .mus{display:flex;flex-wrap:wrap;gap:7px}.ue .mus button{width:auto;padding:9px 13px;border-radius:99px;font-size:14px;font-weight:600}.ue .mus button.h{background:#1d4fff;border-color:#1d4fff;color:#fff}.ue .mus button.s{background:#8db8ff;border-color:#8db8ff;color:#0b1a3a}.ue .lg{display:flex;gap:14px;margin-top:8px;font-size:13px;color:var(--mut)}.ue .lg i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:5px;vertical-align:-1px}.ue .stage{margin:10px 0 0;padding:6px;height:170px}.ue .stage svg{height:100%;width:100%}.ue textarea{width:100%;min-height:96px;box-sizing:border-box;padding:12px;border:1px solid var(--line);border-radius:14px;background:var(--bg);color:var(--fg);font:inherit;resize:vertical}.ue textarea:focus{outline:2px solid var(--acc);outline-offset:-1px}.ue details{margin-top:16px}.ue summary{font-weight:700;padding:6px 0}#ueMsg{color:var(--bad,#ff7a7a);min-height:1.4em;margin:10px 0 0;font-weight:600}.eg{font-size:12px;color:var(--acc);font-weight:700}`;
  document.head.append(css);
  const KEYS = Object.keys(M3), KEYOF = Object.fromEntries(KEYS.map(k => [M3[k], k])), split = t => (t || '').split(', ').map(x => KEYOF[x]).filter(Boolean), norm = t => t.toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim();
  const GRP = { upperchest: 'Brust', chest: 'Brust', frontdelt: 'Schultern', sidedelt: 'Schultern', reardelt: 'Schultern', biceps: 'Arme', triceps: 'Arme', forearm: 'Arme', abs: 'Bauch', obliques: 'Bauch', traps: 'Rücken', lats: 'Rücken', midback: 'Rücken', lowerback: 'Rücken', glutes: 'Beine', quads: 'Beine', hams: 'Beine', adductors: 'Beine', calves: 'Beine', abductors: 'Beine' };
  const base = id => EX.find(e => e.id === id), RESTS = [30, 60, 90, 120, 150, 180, 240, 300], used = id => all('workout').some(w => w.ex.some(e => e.id === id)) || all('tpl').some(t => t.ex.some(e => e.id === id)) || !!active?.ex.some(e => e.id === id) || !!draft?.ex.some(e => e.id === id);
  let f = null, ctx = '', touched = false, grpSet = false;

  /* to = 'add' oder 'swapto': danach gleich ins Workout übernehmen */
  function form(id, to = '', name = '') {
    const o = id ? items[id] : null; ctx = to; f = o ? { mus: [[], []], ...structuredClone(o) } : { n: name.trim(), m: MUS.includes(mus) ? mus : '', mus: [[], []], tips: [] }; touched = f.mus.flat().length > 0; grpSet = !!o || !!f.m;
    open(`<div class="ue"><h2 style="margin-top:0">${id ? 'Übung bearbeiten' : 'Eigene Übung'}</h2>
<label class="t" for="ueN">Name</label><input id="ueN" maxlength="60" placeholder="z. B. Rudern an der blauen Maschine" value="${esc(f.n || '')}">
<label class="t">Was zählst du?</label><div class="seg" role="group" aria-label="Was zählst du?"><button type="button" data-u="kg">Gewicht und Wdh.</button><button type="button" data-u="zeit">Zeit in Sekunden</button></div>
<label class="t">Welche Muskeln?</label><div class="mus" id="ueM">${KEYS.map(k => `<button type="button" data-m="${k}">${M3[k]}</button>`).join('')}</div><div class="lg"><span><i style="background:#1d4fff"></i>1× tippen: Hauptmuskel</span><span><i style="background:#8db8ff"></i>2×: hilft mit</span></div>
<label class="t" for="ueG">Gruppe</label><select id="ueG"><option value="">Bitte wählen</option>${MUS.map(m => `<option>${m}</option>`).join('')}</select>
<label class="t" for="ueL">Bewegung wie bei</label><select id="ueL"></select><div id="ueP"></div>
<details ${f.rest || f.step || f.tips.length ? 'open' : ''}><summary>Mehr einstellen</summary>
<label class="t" for="ueR">Pause nach dem Satz</label><select id="ueR"><option value="">Wie sonst (${restText(rest)})</option>${RESTS.map(r => `<option value="${r}" ${r === f.rest ? 'selected' : ''}>${restText(r)}</option>`).join('')}</select>
<label class="t" for="ueS">Gewicht steigern um (kg)</label><input id="ueS" inputmode="decimal" placeholder="Wie sonst (${fmt(step)})" value="${f.step ? fmt(f.step) : ''}">
<label class="t" for="ueT">Hinweise</label><textarea id="ueT" maxlength="800" placeholder="Eine Zeile pro Hinweis, z. B. Sitz auf Stufe 4">${esc(f.tips.join('\n'))}</textarea></details>
<p id="ueMsg" role="status"></p><button class="p w" id="ueOk">${id ? 'Speichern' : to ? 'Erstellen und hinzufügen' : 'Erstellen'}</button>${id ? '<button class="x w" id="ueDel">Übung löschen</button>' : ''}<button class="w" data-a="close">Abbrechen</button></div>`);
    dlg.classList.remove('full'); dlg.scrollTop = 0; const Q = s => dlg.querySelector(s);
    const kind = () => dlg.querySelectorAll('[data-u]').forEach(b => { const on = (b.dataset.u === 'zeit') === !!f.time; b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on) });
    const chips = () => { dlg.querySelectorAll('#ueM button').forEach(b => { const k = b.dataset.m, c = f.mus[0].includes(k) ? 'h' : f.mus[1].includes(k) ? 's' : ''; b.className = c; b.setAttribute('aria-label', M3[k] + (c === 'h' ? ', Hauptmuskel' : c ? ', hilft mit' : '')) }); if (!grpSet) f.m = GRP[f.mus[0][0]] || ''; Q('#ueG').value = f.m || '' };
    const moves = () => { const v = f.like || '', order = [f.m, ...MUS.filter(m => m !== f.m)].filter(Boolean); Q('#ueL').innerHTML = '<option value="">Keine Animation</option>' + order.map(m => { const l = EX.filter(e => e.m === m && anim(e)); return l.length ? `<optgroup label="${m}">${l.map(e => `<option value="${e.id}">${esc(e.n)}</option>`).join('')}</optgroup>` : '' }).join(''); Q('#ueL').value = v };
    const look = () => { const e = base(f.like), k = e && anim(e); Q('#ueP').innerHTML = k ? `<div class="stage"><svg class="anim" viewBox="0 -16 200 216" data-anim="${k}" aria-hidden="true">${draw(k, 0)}</svg></div>` : '' };
    kind(); chips(); moves(); look();
    dlg.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { f.time = b.dataset.u === 'zeit' ? 1 : 0; kind() });
    Q('#ueM').onclick = ev => { const k = ev.target.dataset?.m; if (!k) return; const [h, s] = f.mus; touched = true; if (h.includes(k)) { h.splice(h.indexOf(k), 1); s.push(k) } else if (s.includes(k)) s.splice(s.indexOf(k), 1); else h.push(k); const old = f.m; chips(); if (f.m !== old) moves() };
    Q('#ueG').onchange = ev => { f.m = ev.target.value; grpSet = !!f.m; moves() };
    Q('#ueL').onchange = ev => { f.like = ev.target.value; const e = base(f.like); if (e && !touched) { const g = FIG3[e.id]; if (g) f.mus = [split(g[0]), split(g[1])]; if (!grpSet) f.m = e.m } if (e?.time && !id) f.time = 1; kind(); const g = f.m; chips(); if (!f.m && g) { f.m = g; Q('#ueG').value = g } look() };
    Q('#ueOk').onclick = () => save(id); if (id) Q('#ueDel').onclick = () => remove(id); if (!f.n) setTimeout(() => { if (matchMedia('(hover:hover)').matches) Q('#ueN')?.focus() }, 50);
  }
  function save(id) {
    const Q = s => dlg.querySelector(s), msg = (t, el) => { Q('#ueMsg').textContent = t; if (el) { Q(el).focus(); Q(el).scrollIntoView({ block: 'center' }) } }, n = Q('#ueN').value.trim(); if (!n) return msg('Gib der Übung einen Namen.', '#ueN');
    const twin = exList().find(e => norm(e.n) === norm(n) && e.id !== id); if (twin && !twin.gone) { msg(`„${twin.n}“ gibt es schon.${id ? ' Nimm einen anderen Namen.' : ''}`); if (!id) { const b = document.createElement('button'); b.className = 'w'; b.textContent = ctx ? 'Diese hinzufügen' : 'Diese ansehen'; b.dataset.a = ctx || 'info'; b.dataset.v = twin.id; Q('#ueMsg').append(b) } return Q('#ueMsg').scrollIntoView({ block: 'center' }) } if (!Q('#ueG').value) return msg('Wähl mindestens einen Muskel oder eine Gruppe.');
    const st = num(Q('#ueS').value), o = { ...(id ? items[id] : {}), id: id || twin?.id || 'e' + uid(), type: 'ex', n, m: Q('#ueG').value, time: f.time ? 1 : 0, like: f.like || '', mus: f.mus, tips: Q('#ueT').value.split('\n').map(t => t.trim()).filter(Boolean).slice(0, 12), rest: +Q('#ueR').value || 0, step: st > 0 && st <= 100 ? st : 0 }; delete o.gone;
    put(o); if (ctx) { const b = document.createElement('button'); b.dataset.a = ctx; b.dataset.v = o.id; b.hidden = true; dlg.append(b); b.click(); toast(`„${n}“ ist erstellt und dabei`); return }
    if (!id) { filter = ''; mus = '' } dlg.close(); render(); toast(id ? 'Gespeichert' : `„${n}“ ist erstellt`); if (id) info(id);
  }
  function remove(id) { const keep = used(id); ask(keep ? 'Übung löschen? Sie verschwindet aus der Liste. In alten Workouts und Vorlagen bleibt sie stehen.' : 'Übung wirklich löschen?', 'Löschen', () => { if (keep) put({ ...items[id], gone: 1 }); else del(id); render(); toast('Gelöscht') }) }
  return { form, remove };
})();
render();
