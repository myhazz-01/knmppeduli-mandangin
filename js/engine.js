/* engine.js — Mesin performa turbo2: API batch/SWR/dedupe/epoch/prefetch, Router instan, Sesi, UI, Kompresi Foto, Ekspor. */
(function (w) {
  'use strict';

  var CFG = w.APP_CONFIG || {};
  var BACA = {};
  function aksiBaca(s) { s.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
  aksiBaca('auth.config auth.boot public.bootstrap users.list file.getPreview file.syncFailures dash.summary fish.list condition.list production.list harvest.list activity.list partnership.list content.list master.all report.generate notif.list audit.list settings.get migration.scan');

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtNum(n, dec) {
    var v = Number(n || 0);
    return v.toLocaleString('id-ID', dec !== undefined ? { maximumFractionDigits: dec } : undefined);
  }
  function fmtRp(n) {
    return 'Rp ' + Math.round(Number(n || 0)).toLocaleString('id-ID');
  }
  function fmtDate(s) {
    if (!s) return '-';
    var d = new Date(s);
    if (isNaN(d.getTime())) return String(s).slice(0, 10);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  function debounce(fn, ms) {
    var t;
    return function () {
      var a = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, a); }, ms);
    };
  }
  function hashData(d) {
    var s = JSON.stringify(d || '');
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h;
  }
  function isDemoMode() {
    var u = String(CFG.GAS_API_URL || '').trim();
    var unconf = !u || u.indexOf('TEMPEL_URL_EXEC') > -1 || u.indexOf('XXXX') > -1;
    return (unconf && CFG.USE_DEMO_WHEN_UNCONFIGURED !== false) || !!CFG.FORCE_DEMO;
  }

  function ApiError(code, message, fields) {
    this.code = code || 'SERVER';
    this.message = message || 'Terjadi kesalahan.';
    this.fields = fields || null;
  }
  ApiError.prototype = Object.create(Error.prototype);

  var Muat = {
    n: 0,
    mulai: function () {
      this.n++;
      var bar = document.getElementById('top-progress');
      if (bar) { bar.classList.add('on'); bar.style.width = '72%'; }
    },
    selesai: function () {
      this.n = Math.max(0, this.n - 1);
      if (this.n === 0) {
        var bar = document.getElementById('top-progress');
        if (bar) {
          bar.style.width = '100%';
          setTimeout(function () { bar.classList.remove('on'); bar.style.width = '0%'; }, 180);
        }
      }
    }
  };

  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  var API = {
    token: '',
    putus: false,
    lastMs: 0,
    panggil: function (action, payload, o) {
      o = o || {};
      var self = this;
      var req = { action: action, token: this.token, payload: Object.assign({}, payload || {}) };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      if (!o.diam) Muat.mulai();

      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai();
        if (res.tokenBaru) {
          self.token = res.tokenBaru;
          Sesi.simpanToken(res.tokenBaru);
        }
        if (res.ms != null) self.lastMs = res.ms;
        if (res.nq > 0) kurasNotif();
        var ok = res.ok !== undefined ? res.ok : res.success;
        if (!ok) {
          var er = res.error || {};
          var msg = er.message || res.message || 'Gagal memproses permintaan.';
          if (er.code === 'AUTH_REQUIRED' && action.indexOf('auth.') !== 0) {
            Sesi.berakhir(msg);
          }
          throw new ApiError(er.code, msg, er.fields);
        }
        if (!BACA[action] && action !== 'batch') {
          Data.setelahTulis(o.sesudah, res.sesudah);
        }
        return o.lengkap ? res : res.data;
      }, function (err) {
        if (!o.diam) Muat.selesai();
        throw (err instanceof ApiError) ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
      });
    },
    _kirim: function (req, o, coba) {
      var self = this;
      if (isDemoMode() && w.DEMO_SERVER) {
        return w.DEMO_SERVER.handle(req);
      }
      var ctrl = w.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = BACA[req.action] || req.action === 'batch';

      return fetch(CFG.GAS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(req),
        redirect: 'follow',
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        clearTimeout(batas);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (t) {
        try { return JSON.parse(t); }
        catch (e) { throw new Error('Server membalas tidak valid. Periksa URL /exec dan hak akses "Anyone".'); }
      }).then(function (res) {
        self.putus = false;
        if (res && !res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) {
          return jeda(650 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        }
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) {
          return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        }
        self.putus = true;
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu).' : 'Tidak dapat terhubung ke server.');
      });
    },
    hangatkan: function (lingkup) {
      if (isDemoMode()) return;
      try {
        var k = 'warm_' + lingkup;
        var t = Number(sessionStorage.getItem(k) || 0);
        if (Date.now() - t < 240000) return;
        sessionStorage.setItem(k, String(Date.now()));
        fetch(CFG.GAS_API_URL + '?w=' + encodeURIComponent(lingkup), { mode: 'no-cors' }).catch(function () { });
      } catch (e) { }
    }
  };
  var kurasNotif = debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 600);

  /* ---------- Lapisan Data SWR + Dedupe + Epoch + Batcher + Prefetch */
  var Data = {
    c: {},
    inflight: {},
    epoch: 0,
    dipakai: {},
    antre: null,
    SEGAR: 30000,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {};
      var k = this.kunci(a, p);
      var e = this.c[k];
      var segar = o.ttl == null ? this.SEGAR : o.ttl;
      this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) {
        if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
        return Promise.resolve(e.d);
      }
      return this._jaringan(a, p, k, false);
    },
    _jaringan: function (a, p, k, latar) {
      var self = this;
      var ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      var pr = this._antre(a, p, latar).then(function (d) {
        delete self.inflight[k];
        if (ep !== self.epoch && latar) return d;
        var lama = self.c[k];
        var h = hashData(d);
        self.c[k] = { d: d, t: Date.now(), h: h };
        self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k]) {
          Router.segarkanDiam();
        }
        return d;
      }, function (er) {
        delete self.inflight[k];
        if (latar) return null;
        throw er;
      });
      this.inflight[k] = pr;
      return pr;
    },
    _antre: function (a, p, diam) {
      var self = this;
      return new Promise(function (ok, gagal) {
        if (!self.antre) {
          self.antre = [];
          setTimeout(function () { self._kirimAntre(); }, 0);
        }
        self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
      });
    },
    _kirimAntre: function () {
      var q = this.antre;
      this.antre = null;
      while (q && q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) {
          var j = paket[0];
          API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal);
          continue;
        }
        (function (paket) {
          API.panggil('batch', { calls: paket.map(function (x) { return { action: x.a, payload: x.p }; }) }, { diam: paket.every(function (x) { return x.diam; }) })
            .then(function (hasil) {
              paket.forEach(function (x, i) {
                var r = (hasil && hasil[i]) || {};
                if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
                if (r.ok || r.success) x.ok(r.data);
                else {
                  var er = r.error || {};
                  if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message);
                  x.gagal(new ApiError(er.code, er.message || r.message));
                }
              });
            }, function (er) {
              paket.forEach(function (x) { x.gagal(er); });
            });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++;
      var self = this;
      Object.keys(this.c).forEach(function (k) {
        self.c[k].basi = true;
        self.c[k].tulis = true;
      });
      (hasil || []).forEach(function (r, i) {
        var q = minta && minta[i];
        if (r && (r.ok || r.success) && q) {
          var act = Array.isArray(q) ? q[0] : q.action;
          var pl = Array.isArray(q) ? q[1] : q.payload;
          self.c[self.kunci(act, pl)] = { d: r.data, t: Date.now(), h: hashData(r.data) };
        }
      });
      this.simpanSesi();
    },
    hapusSemua: function () {
      this.c = {};
      this.inflight = {};
      this.epoch++;
      try { sessionStorage.removeItem('knmp_swr_' + Sesi.uid()); } catch (e) { }
    },
    prefetch: function (daftar, segera) {
      var self = this;
      var run = function () {
        (daftar || []).forEach(function (x) {
          var k = self.kunci(x[0], x[1] || {});
          if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true);
        });
      };
      if (segera) run();
      else if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 2200 });
      else setTimeout(run, 750);
    },
    simpanSesi: debounce(function () {
      try {
        var o = {};
        Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30)
          .forEach(function (k) { o[k] = Data.c[k]; });
        sessionStorage.setItem('knmp_swr_' + Sesi.uid(), JSON.stringify(o));
      } catch (e) { }
    }, 900),
    pulihkanSesi: function () {
      try {
        var o = JSON.parse(sessionStorage.getItem('knmp_swr_' + Sesi.uid()) || '{}');
        Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; });
      } catch (e) { }
    }
  };

  function Q(a, p, o) { return Data.ambil(a, p, o); }
  function T(a, p, o) { return API.panggil(a, p, o); }

  /* ---------- Sesi */
  var Sesi = {
    boot: null,
    uid: function () { return (this.boot && this.boot.me && this.boot.me.userId) || 'anon'; },
    tokenTersimpan: function () { try { return sessionStorage.getItem('knmp_tok') || ''; } catch (e) { return ''; } },
    simpanToken: function (t) {
      API.token = t || '';
      try { if (t) sessionStorage.setItem('knmp_tok', t); else sessionStorage.removeItem('knmp_tok'); } catch (e) { }
    },
    bootTersimpan: function () {
      try { var s = sessionStorage.getItem('knmp_boot'); return s ? JSON.parse(s) : null; } catch (e) { return null; }
    },
    terapkanBoot: function (b) {
      this.boot = b;
      try { sessionStorage.setItem('knmp_boot', JSON.stringify(b)); } catch (e) { }
    },
    hapus: function () {
      Data.hapusSemua();
      this.boot = null;
      this.simpanToken('');
      try { sessionStorage.removeItem('knmp_boot'); } catch (e) { }
    },
    berakhir: function (msg) {
      this.hapus();
      UI.toast(msg || 'Sesi berakhir. Silakan masuk kembali.', 'warn');
      w.location.hash = '#/login';
    },
    isMaster: function () { return this.boot && this.boot.me && this.boot.me.role === 'Master Admin'; },
    canPublish: function () { return this.boot && this.boot.flags && this.boot.flags.canPublish; },
    showValueRp: function () { return !this.boot || !this.boot.flags || this.boot.flags.showValueRp !== false; }
  };

  /* ---------- Router Instan + State per Halaman */
  var Halaman = {};
  var HST = {};
  var Router = {
    seq: 0,
    curId: '',
    curQ: {},
    daftar: function (id, def) { Halaman[id] = def; },
    parse: function () {
      var raw = (w.location.hash || '#/').slice(1);
      var parts = raw.split('?');
      var path = parts[0].replace(/^\/+|\/+$/g, '') || 'beranda';
      var q = {};
      if (parts[1]) {
        parts[1].split('&').forEach(function (kv) {
          var a = kv.split('=');
          if (a[0]) q[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || '');
        });
      }
      return { id: path, q: q };
    },
    go: function (id, q) {
      var qs = q ? Object.keys(q).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&') : '';
      w.location.hash = '#/' + id + (qs ? '?' + qs : '');
    },
    tampilkan: function (opts) {
      opts = opts || {};
      var parsed = this.parse();
      var id = parsed.id;
      var def = Halaman[id];
      if (!def) {
        id = Sesi.boot ? 'dashboard' : 'beranda';
        def = Halaman[id];
      }

      var isPub = !!def.publik;
      if (!isPub && !API.token && id !== 'login') {
        w.location.hash = '#/login';
        return;
      }
      if (id === 'login' && API.token && Sesi.boot) {
        w.location.hash = '#/dashboard';
        return;
      }

      this.seq++;
      var mySeq = this.seq;
      this.curId = id;
      this.curQ = parsed.q;

      if (w.Shell) w.Shell.renderFrame(id, def);
      var mount = document.getElementById('page-mount');
      if (!mount) return;

      var ctx = {
        id: id,
        q: parsed.q,
        state: HST[id] = HST[id] || {},
        el: document.createElement('div'),
        basi: function () { return Router.seq !== mySeq; },
        afterList: [],
        nanti: function (fn) { this.afterList.push(fn); }
      };

      var skelTimer = null;
      if (!opts.diam) {
        skelTimer = setTimeout(function () {
          if (!ctx.basi()) {
            mount.innerHTML = '<div class="card"><div class="skel" style="height:28px;width:45%;margin-bottom:16px"></div><div class="skel" style="height:140px;width:100%"></div></div>';
          }
        }, 90);
      }

      Promise.resolve(def.render(ctx)).then(function () {
        clearTimeout(skelTimer);
        if (ctx.basi()) return;
        var scrollY = opts.diam ? w.scrollY : 0;
        mount.innerHTML = '';
        mount.appendChild(ctx.el);
        mount.classList.remove('dim');
        ctx.afterList.forEach(function (fn) { try { fn(ctx.el); } catch (e) { } });
        if (opts.diam) w.scrollTo(0, scrollY);
        else if (!opts.keepScroll) w.scrollTo(0, 0);
        UI.hydrateDriveImages(mount);
      }).catch(function (err) {
        clearTimeout(skelTimer);
        if (ctx.basi()) return;
        mount.classList.remove('dim');
        mount.innerHTML = '<div class="card"><h3>Gagal Memuat Halaman</h3><p style="color:var(--muted);margin:8px 0 14px">' + esc(err && err.message ? err.message : 'Terjadi kesalahan.') + '</p><button class="btn btn-primary" onclick="Router.muatUlang()">Coba Lagi</button></div>';
      });
    },
    muatUlang: function () {
      var mount = document.getElementById('page-mount');
      if (mount) mount.classList.add('dim');
      this.tampilkan({ diam: false, keepScroll: true });
    },
    segarkanDiam: debounce(function () {
      Router.tampilkan({ diam: true });
    }, 120)
  };

  /* ---------- UI Helpers, Drive Private Image Loader, Kompresi Gambar, Ekspor PDF/Excel */
  var UI = {
    toast: function (msg, jenis) {
      var wrap = document.getElementById('toast-root');
      if (!wrap) return;
      var el = document.createElement('div');
      el.className = 'toast-item ' + (jenis || 'ok');
      el.innerHTML = '<span>' + esc(msg) + '</span>';
      wrap.appendChild(el);
      setTimeout(function () { el.remove(); }, 3400);
    },
    modal: function (title, bodyHtml, footHtml) {
      var root = document.getElementById('modal-root');
      if (!root) return;
      root.innerHTML =
        '<div class="modal-overlay" id="active-modal">' +
          '<div class="modal-box" role="dialog" aria-modal="true">' +
            '<div class="modal-head"><h3>' + esc(title) + '</h3><button type="button" class="btn-ghost" id="modal-close-btn">' + w.ico('close', 18) + '</button></div>' +
            '<div class="modal-body" id="modal-body-el">' + bodyHtml + '</div>' +
            (footHtml ? '<div class="modal-foot">' + footHtml + '</div>' : '') +
          '</div>' +
        '</div>';
      var close = function () { root.innerHTML = ''; };
      document.getElementById('modal-close-btn').onclick = close;
      document.getElementById('active-modal').addEventListener('click', function (e) {
        if (e.target.id === 'active-modal') close();
      });
      return { close: close, body: document.getElementById('modal-body-el') };
    },
    closeModal: function () {
      var root = document.getElementById('modal-root');
      if (root) root.innerHTML = '';
    },
    hydrateDriveImages: function (container) {
      var imgs = container.querySelectorAll('img[data-drive-id]');
      imgs.forEach(function (img) {
        var did = img.getAttribute('data-drive-id');
        if (!did || img.getAttribute('data-loaded')) return;
        img.setAttribute('data-loaded', '1');
        if (did.indexOf('http') === 0 || did.indexOf('data:') === 0) {
          img.src = did;
          return;
        }
        if (img.getAttribute('data-public') === '1') {
          img.src = 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(did) + '&sz=w800';
          return;
        }
        // Foto privat internal -> muat lewat endpoint terautentikasi agar tetap aman
        Q('file.getPreview', { driveFileId: did }, { ttl: 600000 }).then(function (res) {
          if (res && res.dataUrl) img.src = res.dataUrl;
          else if (res && res.fallbackUrl) img.src = res.fallbackUrl;
        }).catch(function () { });
      });
    },
    compressImage: function (file) {
      return new Promise(function (resolve, reject) {
        if (!file) return resolve(null);
        if (file.type === 'application/pdf') {
          if (file.size > 5 * 1024 * 1024) return reject(new Error('Ukuran PDF maksimal 5 MB.'));
          var rPdf = new FileReader();
          rPdf.onload = function () { resolve({ fileName: file.name, mimeType: 'application/pdf', base64: rPdf.result }); };
          rPdf.onerror = function () { reject(new Error('Gagal membaca berkas PDF.')); };
          rPdf.readAsDataURL(file);
          return;
        }
        if (!file.type.startsWith('image/')) return reject(new Error('Format file harus gambar (JPG/PNG/WebP) atau PDF.'));
        var reader = new FileReader();
        reader.onload = function (ev) {
          var img = new Image();
          img.onload = function () {
            var maxDim = 1280;
            var w0 = img.width, h0 = img.height;
            if (w0 > maxDim || h0 > maxDim) {
              var ratio = Math.min(maxDim / w0, maxDim / h0);
              w0 = Math.round(w0 * ratio);
              h0 = Math.round(h0 * ratio);
            }
            var canvas = document.createElement('canvas');
            canvas.width = w0; canvas.height = h0;
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w0, h0);
            var dataUrl = canvas.toDataURL('image/jpeg', 0.82);
            resolve({ fileName: file.name.replace(/\.\w+$/, '.jpg'), mimeType: 'image/jpeg', base64: dataUrl });
          };
          img.onerror = function () { reject(new Error('Gambar tidak valid.')); };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    },
    exportExcelHtml: function (filename, title, headers, rows) {
      var th = headers.map(function (h) { return '<th style="background:#0B4F6C;color:#fff;padding:8px;border:1px solid #ccc">' + esc(h) + '</th>'; }).join('');
      var trs = rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td style="padding:6px 8px;border:1px solid #ddd">' + esc(c) + '</td>'; }).join('') + '</tr>';
      }).join('');
      var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><h3>' + esc(title) + '</h3><table border="1">' + '<thead><tr>' + th + '</tr></thead><tbody>' + trs + '</tbody></table></body></html>';
      var blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename.endsWith('.xls') ? filename : filename + '.xls';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
  };

  /* Prefetch niat saat kursor mendekat / touchstart / focus */
  var niatLast = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[href^="#/"]');
      if (!a) return;
      var id = a.getAttribute('href').slice(2).split(/[?/]/)[0];
      var d = Halaman[id];
      if (!d || !d.muat || Date.now() - (niatLast[id] || 0) < 30000) return;
      if (!d.publik && !API.token) return;
      niatLast[id] = Date.now();
      Data.prefetch(d.muat({}), true);
    }, { passive: true });
  });

  w.KNMP = {
    esc: esc, fmtNum: fmtNum, fmtRp: fmtRp, fmtDate: fmtDate, debounce: debounce,
    hashData: hashData, isDemoMode: isDemoMode,
    API: API, Data: Data, Q: Q, T: T, Sesi: Sesi, Router: Router, Halaman: Halaman, HST: HST, UI: UI
  };
  w.Router = Router;
  w.Q = Q;
  w.T = T;
})(window);
