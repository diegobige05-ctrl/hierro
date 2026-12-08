  /* ================= AMIGOS (Supabase) ================= */
  const SB_URL = 'https://vbithvziyebxnsizlybq.supabase.co', SB_KEY = 'sb_publishable_s4k0G8sq4MvwLkqCwkKs5A_-n1dklyZ';
  const APP_URL = 'https://diegobige05-ctrl.github.io/hierro/';
  const SBK = 'hierro:sb', SBSIG = 'hierro:sbsig';
  const SO = { ses: null, me: null, friends: [], reqs: [], feed: [], hist: {}, loaded: false, loading: false, err: null, invite: null, tab: 'rank', name: '' };
  try { SO.ses = JSON.parse(localStorage.getItem(SBK) || 'null'); SO.invite = localStorage.getItem('hierro:inv') || null; } catch (e) { SO.ses = null; }
  const invSave = c => { SO.invite = c; try { if (c) localStorage.setItem('hierro:inv', c); else localStorage.removeItem('hierro:inv'); } catch (e) { } };
  function sbSave(s) { SO.ses = s; try { if (s) localStorage.setItem(SBK, JSON.stringify(s)); else localStorage.removeItem(SBK); } catch (e) { } }
  const sesFrom = j => ({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + ((j.expires_in || 3600) - 90) * 1000, uid: j.user && j.user.id });
  async function sbAuth(path, body) {
    const r = await fetch(SB_URL + '/auth/v1/' + path, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.msg || j.error_description || j.message || ('Error ' + r.status));
    return j;
  }
  async function sbToken(force) {
    if (!SO.ses) return null;
    if (!force && Date.now() < SO.ses.exp) return SO.ses.at;
    const j = await sbAuth('token?grant_type=refresh_token', { refresh_token: SO.ses.rt }); sbSave(sesFrom(j)); return SO.ses.at;
  }
  async function sb(method, path, body, prefer, retry) {
    const t = await sbToken(); if (!t) throw new Error('Sin sesión');
    const h = { apikey: SB_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }; if (prefer) h.Prefer = prefer;
    const r = await fetch(SB_URL + '/rest/v1/' + path, { method, headers: h, body: body == null ? undefined : JSON.stringify(body) });
    if (r.status === 401 && !retry) { await sbToken(true); return sb(method, path, body, prefer, true); }
    const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) { }
    if (!r.ok) { const er = new Error((j && (j.message || j.hint)) || ('Error ' + r.status)); er.status = r.status; er.code = j && j.code; throw er; }
    return j;
  }
  const inList = ids => 'in.(' + ids.map(x => '"' + x + '"').join(',') + ')';
  // lo que ven tus amigos: rangos, rutinas y entrenos. Nunca el peso corporal, medidas, fotos ni la dieta.
  function socSummary() {
    const g = M.global;
    const ex = (M.exList || []).filter(s => s.rank).sort((a, b) => b.rank.score - a.rank.score).slice(0, 20).map(s => ({ n: s.name, r: s.rank.r, s: Math.round(s.rank.score) }));
    let rt = []; try { rt = routinesList().slice(0, 10).map(r => ({ n: r.n, d: r.dias || [], e: (r.ej || []).slice(0, 12).map(x => exName(x.n)) })); } catch (e) { }
    const last = M.ws && M.ws.length ? M.ws[M.ws.length - 1].day : null;
    const mon = G.mondayOf(M.today); let wk = 0; for (let i = 0; i < 7; i++) if (M.daily.has(G.addDays(mon, i))) wk++;
    return { g: g ? { r: g.r, s: Math.round(g.score) } : null, ex, rt, lvl: M.level ? M.level.lvl : 1, n: M.ws ? M.ws.length : 0, last, wk, racha: M.streak ? M.streak.active : 0 };
  }
  function socWorkouts() {
    const from = G.addDays(M.today, -90);
    return (M.ws || []).filter(w => w.day >= from).slice(-120).map(w => ({
      id: String(w.id || w.ini).slice(0, 80), fecha: new Date(w.date).toISOString(),
      datos: { t: (w.t || 'Entreno').slice(0, 60), dur: w.durMin || 0, vol: Math.round(w.vol || 0), sets: w.nSets || 0, pr: (w.prs || []).length,
        ej: (w.exs || []).slice(0, 14).map(x => ({ n: exName(x.key).slice(0, 60), s: x.sets.filter(s => s.tp !== 'w').slice(0, 8).map(s => [Math.round((s.w || 0) * 10) / 10, s.r || 0]) })) }
    }));
  }
  async function socPush(force) {
    if (!SO.ses || !SO.me || !M) return;
    const res = socSummary(); const ws = socWorkouts();
    const hist = (M.evo || []).filter(s => s.global != null).map(s => ({ dia: s.day, puntos: Math.round(Math.max(0, Math.min(1000, s.global))), rango: G.rankOf(s.global).r + 1 }));
    const nombre = (S.prof && S.prof.nombre || SO.me.nombre || 'Atleta').slice(0, 30);
    const sig = hash(JSON.stringify([res, ws.map(w => [w.id, w.datos.sets, w.datos.vol]), hist, nombre]));
    let old = null; try { old = localStorage.getItem(SBSIG); } catch (e) { }
    if (!force && old === sig) return;
    const uid = SO.ses.uid;
    await sb('PATCH', 'perfiles?id=eq.' + uid, { nombre, resumen: res, actualizado: new Date().toISOString() });
    if (ws.length) await sb('POST', 'entrenos?on_conflict=usuario,id', ws.map(w => ({ usuario: uid, ...w })), 'resolution=merge-duplicates,return=minimal');
    const remote = await sb('GET', 'entrenos?select=id&usuario=eq.' + uid) || [];
    const keep = new Set(ws.map(w => w.id)); const gone = remote.map(x => x.id).filter(id => !keep.has(id));
    if (gone.length) await sb('DELETE', 'entrenos?usuario=eq.' + uid + '&id=' + inList(gone.slice(0, 100)));
    if (hist.length) await sb('POST', 'historial_rango?on_conflict=usuario,dia', hist.map(h => ({ usuario: uid, ...h })), 'resolution=merge-duplicates,return=minimal');
    try { localStorage.setItem(SBSIG, sig); } catch (e) { }
  }
  let socT = null, socBusy = false;
  function socSchedule() { if (!SO.ses || !SO.me) return; clearTimeout(socT); socT = setTimeout(async () => { if (socBusy) return; socBusy = true; try { await socPush(); } catch (e) { console.warn('amigos', e.message); } socBusy = false; }, 4000); }
  async function socLoad() {
    if (!SO.ses || SO.loading) return; SO.loading = true; SO.err = null;
    try {
      const uid = SO.ses.uid;
      const me = await sb('GET', 'perfiles?select=*&id=eq.' + uid); SO.me = me && me[0] || null;
      if (SO.me) {
        SO.reqs = await sb('POST', 'rpc/mis_solicitudes', {}) || [];
        const am = await sb('GET', 'amistades?select=de,para&estado=eq.aceptada') || [];
        const ids = am.map(a => a.de === uid ? a.para : a.de);
        SO.friends = ids.length ? await sb('GET', 'perfiles?select=id,nombre,codigo,resumen,actualizado&id=' + inList(ids)) || [] : [];
        const all = ids.concat([uid]); const from = G.addDays(M.today, -120);
        const h = await sb('GET', 'historial_rango?select=usuario,dia,puntos,rango&dia=gte.' + from + '&usuario=' + inList(all) + '&order=dia.asc') || [];
        SO.hist = {}; h.forEach(x => { (SO.hist[x.usuario] || (SO.hist[x.usuario] = [])).push(x); });
        SO.feed = ids.length ? await sb('GET', 'entrenos?select=usuario,id,fecha,datos&usuario=' + inList(ids) + '&order=fecha.desc&limit=40') || [] : [];
        if (SO.invite) { const c = SO.invite; invSave(null); await socAdd(c, true); }
      }
      SO.loaded = true;
    } catch (e) { SO.err = /fetch|network|Load failed/i.test(e.message) ? 'Sin conexión: no puedo cargar a tus amigos ahora.' : e.message; if (/refresh|invalid|Sin sesión/i.test(e.message)) { sbSave(null); SO.me = null; } }
    SO.loading = false; if (V.tab === 'amigos') render();
  }
  async function socJoin() {
    const inp = document.getElementById('soname'); const nombre = ((inp && inp.value) || (S.prof && S.prof.nombre) || '').trim().slice(0, 30);
    if (!nombre) return toast('Escribe tu nombre.');
    SO.loading = true; render();
    try {
      if (!SO.ses) { const j = await sbAuth('signup', { data: {} }); sbSave(sesFrom(j)); }
      let row = null;
      for (let i = 0; i < 3 && !row; i++) { try { row = (await sb('POST', 'perfiles', { id: SO.ses.uid, nombre, resumen: socSummary() }, 'return=representation'))[0]; } catch (e) { if (e.code !== '23505') throw e; const ex = await sb('GET', 'perfiles?select=*&id=eq.' + SO.ses.uid); if (ex && ex[0]) row = ex[0]; } }
      SO.me = row; try { localStorage.removeItem(SBSIG); } catch (e) { }
      SO.loading = false; await socPush(true).catch(() => { }); await socLoad();
      toast('¡Perfil creado! Comparte tu código con tus amigos', 3500);
    } catch (e) { SO.loading = false; SO.err = /anonymous/i.test(e.message) ? 'El servidor no tiene activadas las cuentas sin email.' : /fetch|network|Load failed/i.test(e.message) ? 'Sin conexión. Inténtalo de nuevo.' : e.message; render(); }
  }
  async function socAdd(code, quiet) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4) { if (!quiet) toast('Ese código no es válido.'); return; }
    try {
      const r = await sb('POST', 'rpc/pedir_amistad', { cod: code });
      const msg = { enviada: 'Solicitud enviada. Cuando acepte, aparecerá aquí.', aceptada: '¡Ya sois amigos!', ya_amigos: 'Ya sois amigos.', eres_tu: 'Ese es tu propio código.', no_existe: 'No hay nadie con ese código.', demasiadas: 'Tienes demasiadas solicitudes pendientes.' }[r] || 'Hecho';
      toast(msg, 3200); if (!quiet) await socLoad();
    } catch (e) { toast('No se pudo enviar: ' + e.message); }
  }
  function socInvite(code) { invSave(String(code).toUpperCase()); if (SO.ses && SO.me) { const c = SO.invite; invSave(null); socAdd(c); } }
  const waLink = () => 'https://wa.me/?text=' + encodeURIComponent(`¡Entrena conmigo en Hierro! 🏋️ Rangos de fuerza, rutinas y dieta, gratis.\nÁbrelo aquí y añádeme: ${APP_URL}#amigo=${SO.me.codigo}\nMi código: ${SO.me.codigo}`);
  const ptsAgo = (uid, days) => { const h = SO.hist[uid] || []; if (!h.length) return null; const lim = G.addDays(M.today, -days); let v = null; for (const x of h) if (x.dia <= lim) v = x.puntos; return v; };
  const nowPts = p => p && p.resumen && p.resumen.g ? p.resumen.g.s : null;
  function spark(uid, w, hgt) {
    const h = (SO.hist[uid] || []).filter(x => x.puntos != null); if (h.length < 2) return '';
    const xs = h.map(x => G.parseDay(x.dia).getTime()), mn = Math.min(...xs), mx = Math.max(...xs), lo = Math.min(...h.map(x => x.puntos)) - 10, hi = Math.max(...h.map(x => x.puntos)) + 10;
    const pts = h.map((x, i) => `${(((xs[i] - mn) / Math.max(1, mx - mn)) * (w - 8) + 4).toFixed(1)},${(hgt - 4 - ((x.puntos - lo) / Math.max(1, hi - lo)) * (hgt - 8)).toFixed(1)}`).join(' ');
    return `<svg class="spk" viewBox="0 0 ${w} ${hgt}" width="100%" height="${hgt}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#a78bfa" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  }
  function vAmigos() {
    const head = '<h1 class="vt">Amigos</h1>';
    if (!SO.ses || !SO.me) {
      if (SO.ses && !SO.loaded && !SO.loading) { setTimeout(socLoad, 0); }
      const loading = SO.loading;
      return `${head}<section class="card sohero"><div class="soart">${[2, 5, 8].map((t, i) => `<span style="-webkit-animation-delay:${i * 0.12}s;animation-delay:${i * 0.12}s">${medal(G.rankAt(t), [64, 86, 64][i])}</span>`).join('')}</div>
<h2 class="tt">Entrena con tus amigos</h2><p class="mute">Añádelos con un código o un enlace de WhatsApp y mirad quién sube antes de rango.</p>
<ul class="soli"><li><b>Clasificación</b> de rangos entre amigos</li><li><b>Sus rutinas</b> y sus últimos entrenos</li><li><b>Cómo evoluciona</b> el rango de cada uno</li></ul>
${SO.invite ? `<div class="banner">Te han invitado con el código <b>${esc(SO.invite)}</b>: al crear tu perfil le llegará tu solicitud.</div>` : ''}
${SO.err ? `<div class="banner">${esc(SO.err)}</div>` : ''}
<label class="f" for="soname">Tu nombre para tus amigos</label><input class="in" id="soname" maxlength="30" value="${esc((S.prof && S.prof.nombre) || '')}">
<button class="btn pri big wide" data-act="sojoin" ${loading ? 'disabled' : ''} style="margin-top:12px">${loading ? 'Creando…' : 'Crear mi perfil de amigos'}</button>
<p class="note">Tus amigos verán tu nombre, tus rangos, tus rutinas y tus entrenos (ejercicios y series). No verán tu peso, tus medidas, tus fotos ni tu dieta. Puedes dejar de compartir cuando quieras.</p></section>`;
    }
    if (!SO.loaded && !SO.loading) setTimeout(socLoad, 0);
    const me = SO.me; const inc = SO.reqs.filter(r => r.recibida), out = SO.reqs.filter(r => !r.recibida);
    const meRow = { id: me.id, nombre: me.nombre + ' (tú)', resumen: socSummary(), me: true };
    const rows = SO.friends.concat([meRow]).sort((a, b) => (nowPts(b) || 0) - (nowPts(a) || 0));
    const rankList = rows.map((p, i) => { const g = p.resumen && p.resumen.g; const rk = g ? G.rankAt(g.r) : null; const a = ptsAgo(p.id, 7), n = nowPts(p); const d = a != null && n != null ? n - a : null;
      return `<button class="mrow sorow${p.me ? ' me' : ''}" ${p.me ? 'data-act="go" data-go="fuerza"' : `data-act="sofriend" data-id="${p.id}"`}><span class="sopos num">${i + 1}</span>${medal(rk, 40)}<span class="grow"><b>${esc(p.nombre)}</b><br><span class="note">${rk ? `<span style="color:${rk.color}">${esc(rk.label)}</span>` : 'Sin rango aún'}${p.resumen && p.resumen.last ? ' · entrenó ' + esc(ago(p.resumen.last, M.today)) : ''}</span></span><span class="sopts"><b class="num">${n != null ? nf(n, 0) : '—'}</b>${d ? `<small class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${nf(Math.abs(d), 0)}</small>` : '<small class="mute">pts</small>'}</span></button>`; }).join('');
    const byId = Object.fromEntries(SO.friends.map(f => [f.id, f]));
    const feed = SO.feed.map(w => { const f = byId[w.usuario]; if (!f) return ''; const d = w.datos || {}; const rk = f.resumen && f.resumen.g ? G.rankAt(f.resumen.g.r) : null;
      return `<div class="card sofeed"><div class="sofh">${medal(rk, 34)}<span class="grow"><b>${esc(f.nombre)}</b><br><span class="note">${esc(ago(w.fecha.slice(0, 10), M.today))} · ${esc(d.t || 'Entreno')}</span></span>${d.pr ? `<span class="chip pr">${d.pr} récord${d.pr > 1 ? 's' : ''}</span>` : ''}</div>
<div class="sofk"><span><b class="num">${nf(d.sets || 0, 0)}</b> series</span><span><b class="num">${ton(d.vol || 0)}</b> volumen</span>${d.dur ? `<span><b class="num">${nf(d.dur, 0)}</b> min</span>` : ''}</div>
<div class="note">${(d.ej || []).slice(0, 5).map(x => esc(x.n)).join(' · ')}${(d.ej || []).length > 5 ? '…' : ''}</div></div>`; }).join('');
    return `${head}
<section class="card socode"><div class="soch"><div><span class="note">Tu código</span><b class="num">${esc(me.codigo)}</b></div><a class="btn pri" href="${esc(waLink())}" target="_blank" rel="noopener">Invitar por WhatsApp</a></div>
<div class="soadd"><input class="in" id="socode" maxlength="8" placeholder="Código de un amigo" autocapitalize="characters" autocomplete="off"><button class="btn" data-act="soadd">Añadir</button></div>
<div class="btns" style="margin-top:6px"><button class="btn sm ghost" data-act="socopy">Copiar enlace</button><button class="btn sm ghost" data-act="soreload">${SO.loading ? 'Cargando…' : 'Actualizar'}</button></div></section>
${SO.err ? `<div class="banner">${esc(SO.err)}</div>` : ''}
${inc.length ? `<div class="card"><h2>Solicitudes<small>${inc.length}</small></h2>${inc.map(r => `<div class="mrow" style="cursor:default"><span><b>${esc(r.nombre)}</b><br><span class="note">quiere ser tu amigo</span></span><span class="btns" style="margin:0"><button class="btn sm pri" data-act="soyes" data-id="${r.id}">Aceptar</button><button class="btn sm" data-act="sono" data-id="${r.id}">No</button></span></div>`).join('')}</div>` : ''}
${out.length ? `<p class="note">Pendientes de aceptar: ${out.map(r => esc(r.nombre)).join(', ')}</p>` : ''}
${seg('sotab', [['rank', 'Clasificación'], ['feed', 'Actividad']], V.sotab || 'rank')}
${(V.sotab || 'rank') === 'rank' ? `<div class="card list">${rankList}</div>${!SO.friends.length ? '<p class="note" style="text-align:center">Aún no tienes amigos aquí: invítalos por WhatsApp con tu código.</p>' : ''}`
  : (feed || `<p class="note" style="text-align:center">${SO.friends.length ? 'Tus amigos aún no han registrado entrenos.' : 'Cuando tengas amigos verás aquí sus entrenos.'}</p>`)}
<div class="btns cen"><button class="btn sm ghost" data-act="soleave">Dejar de compartir</button></div>
<p class="note" style="text-align:center">Tu perfil de amigos está ligado a este móvil. Si borras los datos del navegador, tendrás que crearlo de nuevo.</p>`;
  }
  async function sheetFriend(id) {
    const f = SO.friends.find(x => x.id === id); if (!f) return;
    let ws = SO.feed.filter(w => w.usuario === id);
    const Sh = openSheet(f.nombre, () => {
      const R = f.resumen || {}; const g = R.g; const rk = g ? G.rankAt(g.r) : null; const a30 = ptsAgo(id, 30);
      return `<div class="xhero">${medal(rk, 130, { ring: !!rk })}<h1 class="vt">${esc(f.nombre)}</h1><p style="margin:2px 0">${rk ? `<b style="color:${rk.color}">${esc(rk.label)}</b> · <b class="num">${nf(g.s, 0)}</b> pts` : '<span class="mute">Sin rango aún</span>'}</p>
${rk ? `<p class="rmsg">${esc(RANK_MSG[rk.r])}</p>` : ''}</div>
<div class="kpis">${kpi(nf(R.n || 0, 0), 'Entrenos')}${kpi(nf(R.wk || 0, 0), 'Esta semana', 'días')}${kpi('Nv ' + nf(R.lvl || 1, 0), 'Nivel')}${kpi(a30 != null && g ? sign(g.s - a30, 0) : '—', 'Puntos en 30 días')}</div>
<div class="card"><h2>Evolución del rango</h2>${spark(id, 320, 90) || '<p class="note">Aún no hay suficiente historial.</p>'}</div>
${(R.ex || []).length ? `<div class="card"><h2>Rangos por ejercicio</h2>${R.ex.map(x => { const r = G.rankAt(x.r); return `<div class="mrow" style="cursor:default"><span>${esc(x.n)}</span><span><b style="color:${r.color}">${esc(r.name)}</b> <span class="note">${nf(x.s, 0)}</span></span></div>`; }).join('')}</div>` : ''}
${(R.rt || []).length ? `<div class="card"><h2>Sus rutinas</h2>${R.rt.map(r => `<div class="dwp"><b>${esc(r.n)}</b>${(r.d || []).length ? ` · <span class="note">${r.d.map(i => DOW[i]).join(' ')}</span>` : ''}<br><span class="note">${r.e.map(esc).join(' · ')}</span></div>`).join('')}<button class="btn sm wide" data-act="socopyrt" data-id="${id}" style="margin-top:8px">Copiar sus rutinas a las mías</button></div>` : ''}
<div class="card"><h2>Últimos entrenos</h2>${ws.length ? ws.slice(0, 10).map(w => { const d = w.datos || {}; return `<details class="sowk"><summary><span><b>${esc(d.t || 'Entreno')}</b><br><span class="note">${esc(dlong(w.fecha.slice(0, 10)))} · ${nf(d.sets || 0, 0)} series${d.pr ? ` · ${d.pr} récords` : ''}</span></span></summary>${(d.ej || []).map(x => `<div class="dwp"><b>${esc(x.n)}</b><br><span class="note">${x.s.map(s => `${s[0] ? nf(s[0], 1) + '×' : ''}${s[1]}`).join(' · ')}</span></div>`).join('')}</details>`; }).join('') : '<p class="note">Sin entrenos recientes.</p>'}</div>
<div class="btns cen"><button class="btn sm ghost" data-act="sodel" data-id="${id}">Eliminar de amigos</button></div>`;
    }, { live: false });
    return Sh;
  }
  const SOC_ACT = {
    sojoin: () => socJoin(),
    soadd: () => { const i = document.getElementById('socode'); socAdd(i && i.value); },
    soreload: () => { SO.loaded = false; socLoad(); render(); },
    socopy: () => { const u = APP_URL + '#amigo=' + SO.me.codigo; try { navigator.clipboard.writeText(u).then(() => toast('Enlace copiado'), () => prompt('Copia el enlace:', u)); } catch (e) { prompt('Copia el enlace:', u); } },
    soyes: async a => { try { await sb('POST', 'rpc/responder_amistad', { otro: a.dataset.id, aceptar: true }); toast('¡Ya sois amigos!'); } catch (e) { toast(e.message); } socLoad(); },
    sono: async a => { try { await sb('POST', 'rpc/responder_amistad', { otro: a.dataset.id, aceptar: false }); } catch (e) { toast(e.message); } socLoad(); },
    sofriend: a => sheetFriend(a.dataset.id),
    sodel: async a => { if (!confirm('¿Eliminar de tus amigos?')) return; try { await sb('POST', 'rpc/borrar_amigo', { otro: a.dataset.id }); } catch (e) { return toast(e.message); } while (sheets.length) closeSheet(); toast('Eliminado'); socLoad(); },
    socopyrt: a => {
      const f = SO.friends.find(x => x.id === a.dataset.id); const rt = f && f.resumen && f.resumen.rt || []; if (!rt.length) return;
      const keyOf = name => { const e = G.CATALOG.find(c => c.es === name); return e ? e.hevy : name; };
      try { Store.batch(() => rt.forEach((r, i) => Store.put('routines', 'rt-' + Date.now().toString(36) + i, { n: `${r.n} (de ${f.nombre})`.slice(0, 60), dias: [], ej: r.e.map(n => ({ n: keyOf(n), series: 3, reps: [8, 12], desc: 90 })) }))); } catch (e) { return toast(failMsg(e)); }
      toast(`${rt.length} rutina${rt.length > 1 ? 's' : ''} copiada${rt.length > 1 ? 's' : ''} a Entrenar`);
    },
    soleave: async () => {
      if (!confirm('Se borrará tu perfil de amigos (tus amigos dejarán de verte). Tus datos de entreno en este móvil no se tocan. ¿Seguir?')) return;
      try { await sb('DELETE', 'perfiles?id=eq.' + SO.ses.uid); } catch (e) { return toast('No se pudo: ' + e.message); }
      sbSave(null); SO.me = null; SO.friends = []; SO.feed = []; SO.reqs = []; SO.loaded = false; try { localStorage.removeItem(SBSIG); } catch (e) { } render(); toast('Has dejado de compartir');
    }
  };
  const freeCard = () => `<div class="card freec"><span class="frb">Gratis por ahora</span><h2>Hierro es gratis</h2><p class="note" style="margin:0">Mientras la app coge ritmo, todo es gratis. Más adelante habrá una versión de pago con extras.</p></div>`;
  if (SO.ses) setTimeout(() => { if (M && S.prof && S.prof.nombre) socLoad(); }, 1500);
