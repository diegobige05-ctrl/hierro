// Simulación de window.claude (db, user, downloads, sample, assets) para pruebas locales
(function () {
  const store = new Map(Object.entries(window.__SEED || {}));
  const ver = new Map();
  const listeners = new Set();
  const segs = p => p.split('/');
  const parent = p => segs(p).slice(0, -1).join('/');
  const clone = o => JSON.parse(JSON.stringify(o));
  const snapDoc = (path) => ({ id: segs(path).pop(), exists: store.has(path), data: () => store.has(path) ? clone(store.get(path)) : undefined, metadata: { fromCache: false, hasPendingWrites: false } });
  function notify(path) {
    for (const l of listeners) {
      if (l.kind === 'doc' && l.path === path) setTimeout(() => l.next(snapDoc(path)), 5);
      if (l.kind === 'col' && parent(path) === l.path) setTimeout(() => l.next(colSnap(l.path)), 5);
    }
  }
  function colSnap(path) {
    const docs = [...store.keys()].filter(k => parent(k) === path).sort().map(k => snapDoc(k));
    return { docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: { fromCache: false, hasPendingWrites: false } };
  }
  window.__writes = [];
  const docRef = path => ({
    id: segs(path).pop(), path,
    get: async () => snapDoc(path),
    set: async d => { if (d == null || typeof d !== 'object') throw { code: 'invalid_argument' }; JSON.stringify(d); store.set(path, clone(d)); window.__writes.push(['set', path]); notify(path); },
    update: async d => { if (!store.has(path)) throw { code: 'invalid_argument' }; store.set(path, { ...store.get(path), ...clone(d) }); notify(path); },
    delete: async () => { store.delete(path); window.__writes.push(['del', path]); notify(path); },
    onSnapshot: (next, err) => { const l = { kind: 'doc', path, next, err }; listeners.add(l); setTimeout(() => next(snapDoc(path)), 20); return () => listeners.delete(l); }
  });
  const colRef = path => ({
    path, doc: id => docRef(path + '/' + (id || Math.random().toString(36).slice(2))),
    onSnapshot: (next, err) => { const l = { kind: 'col', path, next, err }; listeners.add(l); setTimeout(() => next(colSnap(path)), 30); return () => listeners.delete(l); },
    get: async () => colSnap(path)
  });
  const db = { doc: docRef, collection: colRef };
  const user = { can: async () => true, isOwner: async () => true, canEdit: async () => true, id: async () => 'u1', me: async () => ({ id: 'u1' }) };
  const downloads = { save: async ({ filename, data }) => { window.__download = { filename, size: String(data).length }; return { status: 'saved' }; } };
  const sample = async (input, opts) => { const t = '- Buena semana: 5 entrenos y 17 récords.\n- **Pecho** por debajo de 10 series: añade 4 series.\n- Empuje/tirón 0,6: equilibra con más press.'; opts && opts.onText && opts.onText({ text: t, delta: t }); return { text: t, truncated: false }; };
  sample.json = async () => ({ fecha: '2026-12-07', hora: '18:30', titulo: 'Push', duracion_min: 62, ejercicios: [{ nombre: 'Press de Banca (Barra)', series: [{ kg: 20, reps: 10, tipo: 'calentamiento' }, { kg: 67.5, reps: 8, rpe: 8 }, { kg: 67.5, reps: null }] }, { nombre: 'Bayesian Curl (Cable)', series: [{ kg: 15, reps: 12 }] }], dudas: ['La tercera serie de banca no se lee'] });
  sample.limits = async () => ({ maxPromptBytes: 262144, images: { maxCount: 5, maxInputBytes: 2e7, mediaTypes: ['image/png', 'image/jpeg'] } });
  const assets = { upload: async b => ({ id: 'a' + Date.now(), url: '/x', sizeBytes: 1, contentType: 'image/jpeg' }), list: async () => ({ assets: [] }), delete: async () => { } };
  const M = { db, user, downloads, sample, assets };
  window.claude = { use: async n => { await new Promise(r => setTimeout(r, 30)); return M[n] || null; } };
})();
