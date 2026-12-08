/* Almacenamiento local de Hierro.
   Todo vive en el propio móvil: datos en localStorage (JSON) y fotos en IndexedDB.
   Cada documento lleva _u (última modificación, ms) y los borrados dejan una lápida en meta.tomb,
   así que añadir sincronización con un servidor (Firebase, Supabase…) más adelante consiste en
   implementar un adaptador remoto con push(cambios) / pull(desde) y llamarlo desde Store.onChange. */
(function (root) {
  var KEY = 'hierro:v1';
  var COLS = ['workouts', 'bodyweight', 'measures', 'exercises', 'photos', 'routines'];
  function empty() { return { v: 1, workouts: {}, bodyweight: {}, measures: {}, exercises: {}, photos: {}, routines: {}, profile: null, meta: { tomb: {} } }; }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }

  var Store = {
    data: empty(),
    ok: true,          // false si el navegador no deja guardar (modo privado, almacenamiento lleno…)
    error: null,
    _subs: [],
    _t: null,

    load: function () {
      try {
        var raw = root.localStorage.getItem(KEY);
        if (raw) {
          var d = JSON.parse(raw);
          var base = empty();
          for (var k in base) if (d[k] == null) d[k] = base[k];
          if (!d.meta.tomb) d.meta.tomb = {};
          this.data = d;
        }
      } catch (e) { this.ok = false; this.error = 'read'; }
      // Pide al navegador que no borre los datos (Chrome/Android; en iOS no hace nada)
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
      return this.data;
    },
    // Escritura inmediata (se llama tras cada cambio; los cambios masivos usan batch)
    flush: function () {
      try { root.localStorage.setItem(KEY, JSON.stringify(this.data)); this.ok = true; this.error = null; return true; }
      catch (e) { this.ok = false; this.error = (e && (e.name === 'QuotaExceededError' || e.code === 22)) ? 'quota' : 'write'; return false; }
    },
    onChange: function (fn) { this._subs.push(fn); },
    _emit: function (what) { var s = this._subs; for (var i = 0; i < s.length; i++) { try { s[i](what); } catch (e) { console.error(e); } } },
    _batch: 0,
    batch: function (fn) { this._batch++; try { fn(); } finally { this._batch--; } if (!this._batch) { var ok = this.flush(); this._emit('batch'); if (!ok) throw { code: 'storage', reason: this.error }; } },
    _commit: function (what) { if (this._batch) return; var ok = this.flush(); this._emit(what); if (!ok) throw { code: 'storage', reason: this.error }; },

    list: function (col) { var o = this.data[col] || {}, out = []; for (var id in o) { var d = clone(o[id]); d.id = id; out.push(d); } return out; },
    get: function (col, id) { var d = (this.data[col] || {})[id]; if (!d) return null; d = clone(d); d.id = id; return d; },
    put: function (col, id, doc) {
      if (COLS.indexOf(col) < 0) throw new Error('Colección desconocida: ' + col);
      var d = clone(doc) || {}; delete d.id; d._u = Date.now();
      this.data[col][id] = d; delete this.data.meta.tomb[col + '/' + id];
      this._commit(col);
    },
    del: function (col, id) {
      if (!this.data[col] || !this.data[col][id]) return;
      delete this.data[col][id]; this.data.meta.tomb[col + '/' + id] = Date.now();
      this._commit(col);
    },
    profile: function () { return this.data.profile ? clone(this.data.profile) : null; },
    setProfile: function (p) { var d = clone(p) || {}; d._u = Date.now(); this.data.profile = d; this._commit('profile'); },
    meta: function (k) { return this.data.meta[k]; },
    setMeta: function (k, v) { this.data.meta[k] = clone(v); this._commit('meta'); },
    // Guarda sin avisar a la app (para el entreno en directo, que se guarda a cada toque)
    setMetaQuiet: function (k, v) { if (v == null) delete this.data.meta[k]; else this.data.meta[k] = clone(v); return this.flush(); },

    /* copia de seguridad */
    exportJSON: function () {
      var o = { app: 'Hierro', version: 2, exportado: new Date().toISOString(), profile: clone(this.data.profile) };
      for (var i = 0; i < COLS.length; i++) o[COLS[i]] = this.list(COLS[i]);
      return o;
    },
    // Fusiona una copia: añade o sustituye documentos; no borra nada que no esté en la copia
    importJSON: function (o, opts) {
      opts = opts || {};
      if (!o || o.app !== 'Hierro' || !Array.isArray(o.workouts)) throw new Error('No parece una copia de Hierro.');
      var self = this, n = { workouts: 0, bodyweight: 0, measures: 0, exercises: 0, photos: 0, routines: 0 };
      this.batch(function () {
        for (var i = 0; i < COLS.length; i++) {
          var col = COLS[i], arr = o[col] || [];
          for (var j = 0; j < arr.length; j++) {
            var d = arr[j]; if (!d) continue;
            var id = d.id || (col === 'bodyweight' || col === 'measures' ? String(d.fecha || '').slice(0, 10) : null);
            if (!id) continue;
            var c = clone(d); delete c.id; if (!c._u) c._u = Date.now();
            self.data[col][id] = c; n[col]++;
          }
        }
        if (o.profile && (opts.profile || !self.data.profile)) self.data.profile = clone(o.profile);
      });
      return n;
    },
    wipe: function (col) { var self = this; this.batch(function () { var o = self.data[col]; for (var id in o) { self.data.meta.tomb[col + '/' + id] = Date.now(); } self.data[col] = {}; }); },
    bytes: function () { try { return (root.localStorage.getItem(KEY) || '').length * 2; } catch (e) { return 0; } }
  };

  // Otra pestaña cambió los datos
  try { root.addEventListener('storage', function (e) { if (e.key === KEY) { Store.load(); Store._emit('external'); } }); } catch (e) { }

  /* Fotos en IndexedDB (como data URL para máxima compatibilidad con Safari antiguo) */
  var Photos = {
    _db: null, _cache: {},
    _open: function (retry) {
      var self = this;
      if (self._db) return Promise.resolve(self._db);
      return new Promise(function (res, rej) {
        if (!root.indexedDB) return rej(new Error('Sin IndexedDB'));
        var r;
        try { r = root.indexedDB.open('hierro-fotos', 1); } catch (e) { return rej(e); }
        r.onupgradeneeded = function () { r.result.createObjectStore('img'); };
        r.onsuccess = function () { self._db = r.result; res(self._db); };
        r.onerror = function () { rej(r.error); };
      }).catch(function (e) { if (!retry) return new Promise(function (r2) { setTimeout(r2, 300); }).then(function () { return self._open(true); }); throw e; });
    },
    _tx: function (mode, fn) {
      return this._open().then(function (db) {
        return new Promise(function (res, rej) {
          var t = db.transaction('img', mode), st = t.objectStore('img'), out;
          var q = fn(st); if (q) q.onsuccess = function () { out = q.result; };
          t.oncomplete = function () { res(out); }; t.onerror = function () { rej(t.error); }; t.onabort = function () { rej(t.error); };
        });
      });
    },
    put: function (id, dataUrl) { this._cache[id] = dataUrl; return this._tx('readwrite', function (s) { return s.put(dataUrl, id); }); },
    get: function (id) { var self = this; if (self._cache[id]) return Promise.resolve(self._cache[id]); return this._tx('readonly', function (s) { return s.get(id); }).then(function (v) { if (v) self._cache[id] = v; return v; }); },
    del: function (id) { delete this._cache[id]; return this._tx('readwrite', function (s) { return s['delete'](id); }); }
  };

  root.Store = Store; root.Photos = Photos;
})(window);
