/* sistem.js — Pusat Notifikasi, Log Audit, Persetujuan Akun (Kuota 7), Pengaturan, Master Data, & Migrasi DB. */
(function (w) {
  'use strict';
  var K = w.KNMP;
  var esc = K.esc;

  /* ---------- 1. PUSAT NOTIFIKASI */
  K.Router.daftar('notifikasi', {
    publik: false,
    judul: 'Pusat Notifikasi',
    muat: function () { return [['notif.list', {}]]; },
    render: function (ctx) {
      return K.Q('notif.list', {}).then(function (res) {
        if (ctx.basi()) return;
        var items = res.items || [], settings = res.settings || [];
        var st = ctx.state; st.filter = st.filter || 'ALL';
        var unread = items.filter(function (i) { return !i.isRead; }).length;

        ctx.el.innerHTML =
          '<div class="page-head"><div><h1 class="page-title">Pusat Notifikasi</h1><p class="page-sub">Pemberitahuan permintaan akun, kemitraan, kondisi ikan, dan status sinkronisasi Drive.</p></div>' +
          '<button type="button" class="btn btn-outline" id="btn-n-readall">' + w.ico('check', 16) + ' Tandai Semua Dibaca</button></div>' +
          '<div class="tabs" style="margin-bottom:16px" id="n-tabs">' +
            '<button type="button" class="tab-btn ' + (st.filter === 'ALL' ? 'active' : '') + '" data-f="ALL">Semua (' + items.length + ')</button>' +
            '<button type="button" class="tab-btn ' + (st.filter === 'UNREAD' ? 'active' : '') + '" data-f="UNREAD">Belum Dibaca (' + unread + ')</button>' +
            (K.Sesi.isMaster() ? '<button type="button" class="tab-btn ' + (st.filter === 'CFG' ? 'active' : '') + '" data-f="CFG">Pengaturan Notifikasi</button>' : '') +
          '</div><div id="n-mount"></div>';

        function paint() {
          var mount = ctx.el.querySelector('#n-mount');
          if (st.filter === 'CFG') {
            mount.innerHTML = '<form id="ns-form" class="card grid" style="gap:12px">' +
              settings.map(function (s) {
                return '<div style="display:grid;grid-template-columns:1fr auto;gap:10px;padding:10px;border:1px solid var(--border);border-radius:10px;align-items:center">' +
                  '<div><strong>' + esc(s.label) + '</strong><div style="font-size:12px;color:var(--muted)">Penerima: ' + esc(s.recipients) + ' · Kanal: ' + esc(s.channel) + '</div></div>' +
                  '<label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" name="en_' + esc(s.id) + '"' + (String(s.enabled) !== 'false' ? ' checked' : '') + '> Aktif</label>' +
                '</div>';
              }).join('') +
              '<button type="submit" class="btn btn-primary" style="justify-self:start">Simpan Pengaturan Notifikasi</button></form>';
            mount.querySelector('#ns-form').onsubmit = function (e) {
              e.preventDefault();
              var payload = settings.map(function (s) {
                return { id: s.id, enabled: !!mount.querySelector('[name="en_' + s.id + '"]').checked, recipients: s.recipients, channel: s.channel };
              });
              K.T('notif.settingsSave', { items: payload }, { sesudah: [['notif.list', {}]] }).then(function () {
                K.UI.toast('Pengaturan notifikasi disimpan.', 'ok');
              });
            };
            return;
          }
          var list = items.filter(function (i) { return st.filter !== 'UNREAD' || !i.isRead; });
          if (!list.length) { mount.innerHTML = '<div class="card" style="text-align:center;color:var(--muted)">Tidak ada notifikasi.</div>'; return; }
          mount.innerHTML = '<div class="grid" style="gap:10px">' + list.map(function (n) {
            var cls = n.severity === 'critical' ? 'badge-red' : n.severity === 'warning' ? 'badge-amber' : 'badge-blue';
            return '<div class="card card-sm" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;' + (!n.isRead ? 'border-left:4px solid var(--primary)' : 'opacity:.8') + '">' +
              '<div><div style="display:flex;gap:8px;align-items:center;margin-bottom:4px"><strong>' + esc(n.judul) + '</strong><span class="badge ' + cls + '">' + esc(n.jenis) + '</span></div><div style="font-size:13px;color:var(--muted)">' + esc(n.isi) + '</div><div style="font-size:11.5px;color:var(--muted);margin-top:4px">' + K.fmtDate(n.createdAt) + '</div></div>' +
              (!n.isRead ? '<button type="button" class="btn btn-outline btn-sm btn-nread" data-id="' + esc(n.id) + '">Tandai Dibaca</button>' : '<span class="badge badge-gray">Dibaca</span>') +
            '</div>';
          }).join('') + '</div>';
        }
        paint();
        ctx.el.querySelector('#n-tabs').onclick = function (e) {
          var b = e.target.closest('button[data-f]'); if (!b) return;
          st.filter = b.getAttribute('data-f');
          ctx.el.querySelectorAll('#n-tabs .tab-btn').forEach(function (t) { t.classList.toggle('active', t === b); });
          paint();
        };
        ctx.el.querySelector('#btn-n-readall').onclick = function () {
          K.T('notif.markRead', {}, { sesudah: [['notif.list', {}], ['auth.boot', {}]] }).then(function () { K.Router.muatUlang(); });
        };
        ctx.el.addEventListener('click', function (e) {
          var b = e.target.closest('.btn-nread'); if (!b) return;
          K.T('notif.markRead', { id: b.getAttribute('data-id') }, { sesudah: [['notif.list', {}], ['auth.boot', {}]] }).then(function () { K.Router.muatUlang(); });
        });
      });
    }
  });

  /* ---------- 2. LOG AKTIVITAS & AUDIT */
  K.Router.daftar('audit', {
    publik: false,
    judul: 'Log Aktivitas & Audit',
    muat: function () { return [['audit.list', {}]]; },
    render: function (ctx) {
      return K.Q('audit.list', {}).then(function (logs) {
        if (ctx.basi()) return;
        logs = logs || [];
        var st = ctx.state; st.q = st.q || '';
        ctx.el.innerHTML =
          '<div class="page-head"><div><h1 class="page-title">Log Aktivitas &amp; Audit</h1><p class="page-sub">Rekam jejak perubahan data, login, dan aktivitas penting (tidak dapat diubah melalui antarmuka).</p></div>' +
          '<input type="search" id="au-q" class="form-control" style="max-width:280px" placeholder="Cari aktor, aksi, modul..." value="' + esc(st.q) + '"></div>' +
          '<div id="au-mount"></div>';

        function paint() {
          var q = (st.q || '').toLowerCase();
          var list = logs.filter(function (l) {
            return !q || (l.userName + ' ' + l.action + ' ' + l.module + ' ' + l.recordId).toLowerCase().indexOf(q) > -1;
          });
          ctx.el.querySelector('#au-mount').innerHTML = '<div class="table-wrap"><table class="data-table"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Modul</th><th>Ref ID</th><th style="text-align:right">Detail</th></tr></thead><tbody>' +
            (list.length ? list.map(function (l) {
              return '<tr><td class="tnum">' + K.fmtDate(l.timestamp) + '</td><td><strong>' + esc(l.userName) + '</strong></td><td><span class="badge badge-blue">' + esc(l.action) + '</span></td><td>' + esc(l.module) + '</td><td class="tnum">' + esc(l.recordId) + '</td><td style="text-align:right"><button type="button" class="btn btn-outline btn-sm btn-adet" data-id="' + esc(l.id) + '">Detail</button></td></tr>';
            }).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:24px">Belum ada log audit.</td></tr>') +
          '</tbody></table></div>';
        }
        paint();
        ctx.el.querySelector('#au-q').oninput = function (e) { st.q = e.target.value; paint(); };
        ctx.el.addEventListener('click', function (e) {
          var b = e.target.closest('.btn-adet'); if (!b) return;
          var item = logs.find(function (x) { return x.id === b.getAttribute('data-id'); });
          if (!item) return;
          K.UI.modal('Detail Log Audit ' + item.logId,
            '<div style="display:grid;gap:10px;font-size:13px"><div><strong>Pengguna:</strong> ' + esc(item.userName) + ' (' + esc(item.userId) + ')</div><div><strong>Aksi &amp; Modul:</strong> ' + esc(item.action) + ' · ' + esc(item.module) + '</div><div><strong>Sebelum:</strong><pre style="background:var(--surface-low);padding:10px;border-radius:8px;overflow:auto;margin:4px 0">' + esc(item.beforeValue || '-') + '</pre></div><div><strong>Sesudah:</strong><pre style="background:var(--surface-low);padding:10px;border-radius:8px;overflow:auto;margin:4px 0">' + esc(item.afterValue || '-') + '</pre></div></div>'
          );
        });
      });
    }
  });

  /* ---------- 3. PERSETUJUAN AKUN & PENGGUNA (KHUSUS MASTER ADMIN, KUOTA 7) */
  K.Router.daftar('pengguna', {
    publik: false,
    judul: 'Persetujuan Akun & Pengguna',
    muat: function () { return [['users.list', {}]]; },
    render: function (ctx) {
      return K.Q('users.list', {}).then(function (d) {
        if (ctx.basi()) return;
        var users = d.users || [], quota = d.quota || { active: 0, max: 7 };
        var pending = users.filter(function (u) { return u.status === 'Menunggu'; });
        var pct = Math.min(100, Math.round((quota.active / quota.max) * 100));

        ctx.el.innerHTML =
          '<div class="page-head"><div><h1 class="page-title">Persetujuan Akun &amp; Pengguna</h1><p class="page-sub">Sistem membatasi maksimal 7 akun internal aktif. Menonaktifkan akun otomatis membebaskan slot kuota dan mencabut sesinya.</p></div>' +
          '<div class="card card-sm" style="min-width:240px"><div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px"><span>Kuota Akun Aktif</span><strong class="tnum">' + quota.active + ' / ' + quota.max + '</strong></div><div style="height:8px;background:var(--surface-tint);border-radius:99px;overflow:hidden"><div style="height:100%;width:' + pct + '%;background:' + (quota.active >= quota.max ? 'var(--red)' : 'var(--primary)') + '"></div></div></div></div>' +

          '<div class="card" style="margin-bottom:20px"><h3 style="margin-bottom:12px">Permintaan Akun Menunggu Persetujuan (' + pending.length + ')</h3>' +
            (pending.length ? '<div class="grid grid-2">' + pending.map(function (u) {
              return '<div class="card card-sm" style="background:var(--surface-low);display:grid;gap:8px">' +
                '<div style="display:flex;justify-content:space-between;align-items:start"><div><strong>' + esc(u.nama) + '</strong><div style="font-size:12.5px;color:var(--muted)">' + esc(u.email) + '</div></div><span class="badge badge-amber">Menunggu</span></div>' +
                '<div style="font-size:12.5px;color:var(--muted)">Divisi: ' + esc(u.divisi || '-') + '<br>Catatan: ' + esc(u.catatan || '-') + '</div>' +
                '<div style="display:flex;gap:8px;justify-content:flex-end">' +
                  '<button type="button" class="btn btn-outline btn-sm btn-urej" data-id="' + esc(u.id) + '">Tolak</button>' +
                  '<button type="button" class="btn btn-primary btn-sm btn-uapp" data-id="' + esc(u.id) + '"' + (quota.active >= quota.max ? ' disabled' : '') + '>Setujui Sebagai Anggota</button>' +
                '</div></div>';
            }).join('') + '</div>' : '<p style="color:var(--muted)">Tidak ada permintaan akun yang menunggu.</p>') +
          '</div>' +

          '<div class="card"><h3 style="margin-bottom:12px">Daftar Seluruh Akun Internal</h3>' +
            '<div class="table-wrap"><table class="data-table"><thead><tr><th>Nama &amp; Email</th><th>Peran</th><th>Status</th><th>Login Terakhir</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
              users.map(function (u) {
                var sb = u.status === 'Aktif' ? 'badge-green' : u.status === 'Menunggu' ? 'badge-amber' : u.status === 'Ditolak' ? 'badge-red' : 'badge-gray';
                return '<tr><td><strong>' + esc(u.nama) + '</strong><div style="font-size:12px;color:var(--muted)">' + esc(u.email) + '</div></td>' +
                  '<td><select class="form-control sel-urole" data-id="' + esc(u.id) + '" style="width:auto;min-height:34px;padding:4px 8px"><option value="Admin Anggota"' + (u.role === 'Admin Anggota' ? ' selected' : '') + '>Admin Anggota</option><option value="Master Admin"' + (u.role === 'Master Admin' ? ' selected' : '') + '>Master Admin</option></select></td>' +
                  '<td><span class="badge ' + sb + '">' + esc(u.status) + '</span></td>' +
                  '<td class="tnum">' + K.fmtDate(u.lastLoginAt) + '</td>' +
                  '<td style="text-align:right">' + (u.status === 'Aktif' ? '<button type="button" class="btn btn-outline btn-sm btn-utog" data-id="' + esc(u.id) + '" data-next="Nonaktif">Nonaktifkan</button>' : (u.status === 'Nonaktif' ? '<button type="button" class="btn btn-primary btn-sm btn-utog" data-id="' + esc(u.id) + '" data-next="Aktif">Aktifkan</button>' : '-')) + '</td></tr>';
              }).join('') +
            '</tbody></table></div></div>';

        ctx.el.addEventListener('click', function (e) {
          var ap = e.target.closest('.btn-uapp');
          if (ap) {
            K.T('users.approve', { id: ap.getAttribute('data-id'), role: 'Admin Anggota' }, { sesudah: [['users.list', {}], ['auth.boot', {}]] })
              .then(function () { K.UI.toast('Akun disetujui.', 'ok'); K.Router.muatUlang(); })
              .catch(function (err) { K.UI.toast(err.message, 'err'); });
            return;
          }
          var rj = e.target.closest('.btn-urej');
          if (rj) {
            K.T('users.reject', { id: rj.getAttribute('data-id'), alasan: 'Ditolak oleh Master Admin' }, { sesudah: [['users.list', {}], ['auth.boot', {}]] })
              .then(function () { K.UI.toast('Pengajuan ditolak.', 'warn'); K.Router.muatUlang(); })
              .catch(function (err) { K.UI.toast(err.message, 'err'); });
            return;
          }
          var tg = e.target.closest('.btn-utog');
          if (tg) {
            K.T('users.toggleStatus', { id: tg.getAttribute('data-id'), status: tg.getAttribute('data-next') }, { sesudah: [['users.list', {}], ['auth.boot', {}]] })
              .then(function () { K.UI.toast('Status akun diubah.', 'ok'); K.Router.muatUlang(); })
              .catch(function (err) { K.UI.toast(err.message, 'err'); });
          }
        });
        ctx.el.addEventListener('change', function (e) {
          var sel = e.target.closest('.sel-urole'); if (!sel) return;
          K.T('users.changeRole', { id: sel.getAttribute('data-id'), role: sel.value }, { sesudah: [['users.list', {}]] })
            .then(function () { K.UI.toast('Peran pengguna diperbarui.', 'ok'); })
            .catch(function (err) { K.UI.toast(err.message, 'err'); K.Router.muatUlang(); });
        });
      });
    }
  });

  /* ---------- 4. PENGATURAN & MASTER DATA + MIGRASI */
  function renderMasterAndSettings(ctx, allowSystem) {
    var st = ctx.state;
    st.tab = st.tab || (allowSystem ? 'profil' : 'spesies');
    var reqs = [K.Q('master.all', {})];
    if (allowSystem) reqs.push(K.Q('settings.get', {}));

    return Promise.all(reqs).then(function (res) {
      if (ctx.basi()) return;
      var m = res[0] || {};
      var cfgRes = res[1] || { appSettings: {}, secrets: {} };
      var s = cfgRes.appSettings || {};
      var sec = cfgRes.secrets || {};

      var tabList = allowSystem
        ? [
            ['profil', 'Profil & Kontak'], ['sistem', 'Sistem & Keamanan'], ['spesies', 'Spesies Ikan'],
            ['satuan', 'Satuan Ukur'], ['lokasi', 'Lokasi'], ['kondisi', 'Kondisi Ikan'],
            ['pengolahan', 'Jenis Penanganan'], ['migrasi', 'Migrasi Database']
          ]
        : [['spesies', 'Spesies Ikan'], ['satuan', 'Satuan Ukur'], ['lokasi', 'Lokasi'], ['kondisi', 'Kondisi Ikan'], ['pengolahan', 'Jenis Penanganan']];

      ctx.el.innerHTML =
        '<div class="page-head"><div><h1 class="page-title">' + (allowSystem ? 'Pengaturan &amp; Master Data' : 'Master Data Operasional') + '</h1><p class="page-sub">Kelola identitas website, aturan operasional, master dropdown dinamis, dan utilitas migrasi database.</p></div></div>' +
        '<div class="tabs" style="margin-bottom:16px" id="set-tabs">' +
          tabList.map(function (t) { return '<button type="button" class="tab-btn ' + (st.tab === t[0] ? 'active' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') +
        '</div><div id="set-mount"></div>';

      function paint() {
        var mount = ctx.el.querySelector('#set-mount');
        if (st.tab === 'profil' && allowSystem) {
          mount.innerHTML = '<form id="prof-form" class="card grid" style="gap:14px">' +
            '<div class="grid grid-2"><div class="form-group"><label class="form-label">Nama Perusahaan Tampilan</label><input class="form-control" name="COMPANY_NAME" value="' + esc(s.COMPANY_NAME || '') + '"></div><div class="form-group"><label class="form-label">Email Resmi</label><input class="form-control" name="COMPANY_EMAIL" value="' + esc(s.COMPANY_EMAIL || '') + '"></div></div>' +
            '<div class="grid grid-2"><div class="form-group"><label class="form-label">Telepon</label><input class="form-control" name="COMPANY_PHONE" value="' + esc(s.COMPANY_PHONE || '') + '"></div><div class="form-group"><label class="form-label">WhatsApp (628xxx)</label><input class="form-control" name="COMPANY_WHATSAPP" value="' + esc(s.COMPANY_WHATSAPP || '') + '"></div></div>' +
            '<div class="form-group"><label class="form-label">Alamat Operasional</label><input class="form-control" name="COMPANY_ADDRESS" value="' + esc(s.COMPANY_ADDRESS || '') + '"></div>' +
            '<div class="form-group"><label class="form-label">Judul Hero Beranda</label><input class="form-control" name="HERO_TITLE" value="' + esc(s.HERO_TITLE || '') + '"></div>' +
            '<div class="form-group"><label class="form-label">Subjudul Hero Beranda</label><textarea class="form-control" name="HERO_SUBTITLE">' + esc(s.HERO_SUBTITLE || '') + '</textarea></div>' +
            '<div class="grid grid-2"><div class="form-group"><label class="form-label">Instagram URL</label><input class="form-control" name="SOCIAL_INSTAGRAM" value="' + esc(s.SOCIAL_INSTAGRAM || '') + '"></div><div class="form-group"><label class="form-label">Facebook URL</label><input class="form-control" name="SOCIAL_FACEBOOK" value="' + esc(s.SOCIAL_FACEBOOK || '') + '"></div></div>' +
            '<button type="submit" class="btn btn-primary" style="justify-self:start">Simpan Profil Website</button></form>';
          mount.querySelector('#prof-form').onsubmit = function (e) {
            e.preventDefault();
            var obj = {}; new FormData(e.target).forEach(function (v, k) { obj[k] = v; });
            K.T('settings.save', { appSettings: obj }, { sesudah: [['settings.get', {}], ['auth.boot', {}], ['public.bootstrap', {}]] })
              .then(function () { K.UI.toast('Profil website disimpan.', 'ok'); K.Router.muatUlang(); });
          };
          return;
        }
        if (st.tab === 'sistem' && allowSystem) {
          mount.innerHTML = '<form id="sys-form" class="card grid" style="gap:14px">' +
            '<h3>Konfigurasi Autentikasi &amp; Keamanan (Script Properties)</h3>' +
            '<div class="grid grid-2"><div class="form-group"><label class="form-label">Google OAuth Client ID</label><input class="form-control" name="GOOGLE_CLIENT_ID" value="' + esc(sec.GOOGLE_CLIENT_ID || '') + '" placeholder="123456-xxx.apps.googleusercontent.com"></div><div class="form-group"><label class="form-label">reCAPTCHA v3 Site Key (Opsional)</label><input class="form-control" name="RECAPTCHA_SITE_KEY" value="' + esc(sec.RECAPTCHA_SITE_KEY || '') + '"></div></div>' +
            '<div class="form-group"><label class="form-label">reCAPTCHA Secret Key (Opsional — ' + (sec.RECAPTCHA_SECRET_KEY_ADA ? 'Tersimpan: ' + esc(sec.RECAPTCHA_SECRET_KEY_MASKED) : 'Belum diisi') + ')</label><input type="password" class="form-control" name="RECAPTCHA_SECRET_KEY" placeholder="Kosongkan jika tidak ingin mengubah"></div>' +
            '<h3>Fleksibilitas Operasional &amp; Hak Anggota</h3>' +
            '<div class="grid grid-3">' +
              '<div class="form-group"><label class="form-label">Tampilkan Nilai (Rp)</label><select class="form-control" name="SHOW_VALUE_RP"><option value="true"' + (s.SHOW_VALUE_RP !== 'false' ? ' selected' : '') + '>Aktif (Fleksibel Opsional)</option><option value="false"' + (s.SHOW_VALUE_RP === 'false' ? ' selected' : '') + '>Sembunyikan</option></select></div>' +
              '<div class="form-group"><label class="form-label">Izin Publish Admin Anggota</label><select class="form-control" name="MEMBER_CAN_PUBLISH"><option value="true"' + (s.MEMBER_CAN_PUBLISH !== 'false' ? ' selected' : '') + '>Sama seperti Master Admin</option><option value="false"' + (s.MEMBER_CAN_PUBLISH === 'false' ? ' selected' : '') + '>Perlu Tinjauan Master Admin</option></select></div>' +
              '<div class="form-group"><label class="form-label">Akses Baca Log Audit Anggota</label><select class="form-control" name="MEMBER_CAN_VIEW_AUDIT"><option value="true"' + (s.MEMBER_CAN_VIEW_AUDIT !== 'false' ? ' selected' : '') + '>Diizinkan (Baca Saja)</option><option value="false"' + (s.MEMBER_CAN_VIEW_AUDIT === 'false' ? ' selected' : '') + '>Khusus Master Admin</option></select></div>' +
            '</div>' +
            '<div class="grid grid-3">' +
              '<div class="form-group"><label class="form-label">Masa Berlaku Sesi (Jam)</label><input type="number" class="form-control" name="SESSION_HOURS" value="' + esc(s.SESSION_HOURS || '12') + '"></div>' +
              '<div class="form-group"><label class="form-label">Jeda Ajukan Ulang (Hari)</label><input type="number" class="form-control" name="REAPPLY_DAYS" value="' + esc(s.REAPPLY_DAYS || '7') + '"></div>' +
              '<div class="form-group"><label class="form-label">Maks. Submit Publik / 10 Menit</label><input type="number" class="form-control" name="RATE_LIMIT_MAX" value="' + esc(s.RATE_LIMIT_MAX || '5') + '"></div>' +
            '</div>' +
            '<button type="submit" class="btn btn-primary" style="justify-self:start">Simpan Pengaturan Sistem</button></form>';
          mount.querySelector('#sys-form').onsubmit = function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var appSettings = {
              SHOW_VALUE_RP: fd.get('SHOW_VALUE_RP'), MEMBER_CAN_PUBLISH: fd.get('MEMBER_CAN_PUBLISH'),
              MEMBER_CAN_VIEW_AUDIT: fd.get('MEMBER_CAN_VIEW_AUDIT'), SESSION_HOURS: fd.get('SESSION_HOURS'),
              REAPPLY_DAYS: fd.get('REAPPLY_DAYS'), RATE_LIMIT_MAX: fd.get('RATE_LIMIT_MAX')
            };
            var secrets = {};
            ['GOOGLE_CLIENT_ID', 'RECAPTCHA_SITE_KEY', 'RECAPTCHA_SECRET_KEY'].forEach(function (k) {
              var val = fd.get(k); if (val) secrets[k] = val;
            });
            K.T('settings.save', { appSettings: appSettings, secrets: secrets }, { sesudah: [['settings.get', {}], ['auth.boot', {}]] })
              .then(function () { K.UI.toast('Pengaturan sistem diperbarui.', 'ok'); K.Router.muatUlang(); });
          };
          return;
        }
        if (st.tab === 'migrasi' && allowSystem) {
          mount.innerHTML = '<div class="card grid" style="gap:14px">' +
            '<h3>Utilitas Migrasi &amp; Delta-Sync Spreadsheet</h3>' +
            '<p style="color:var(--muted)">Pindahkan atau sinkronkan data dari spreadsheet aplikasi versi sebelumnya secara idempoten (berdasarkan nama header). Spreadsheet sumber hanya dibaca dan tidak pernah diubah.</p>' +
            '<div class="form-group"><label class="form-label">ID atau URL Spreadsheet Sumber</label><input class="form-control" id="mig-src" placeholder="https://docs.google.com/spreadsheets/d/..."></div>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn btn-outline" id="mig-scan">1. Pindai (Dry-Run)</button><button type="button" class="btn btn-primary" id="mig-exec">2. Jalankan Sinkronisasi</button></div>' +
            '<div id="mig-out"></div></div>';
          mount.querySelector('#mig-scan').onclick = function () {
            var src = mount.querySelector('#mig-src').value;
            K.Q('migration.scan', { sourceId: src }, { paksa: true }).then(function (r) {
              mount.querySelector('#mig-out').innerHTML = '<pre style="background:var(--surface-low);padding:12px;border-radius:10px;overflow:auto">' + esc(JSON.stringify(r.results, null, 2)) + '</pre>';
            }).catch(function (err) { K.UI.toast(err.message, 'err'); });
          };
          mount.querySelector('#mig-exec').onclick = function () {
            var src = mount.querySelector('#mig-src').value;
            K.T('migration.execute', { sourceId: src }).then(function (r) {
              mount.querySelector('#mig-out').innerHTML = '<pre style="background:var(--emerald-bg);padding:12px;border-radius:10px;overflow:auto">' + esc(JSON.stringify(r.results, null, 2)) + '</pre>';
              K.UI.toast('Migrasi selesai.', 'ok');
            }).catch(function (err) { K.UI.toast(err.message, 'err'); });
          };
          return;
        }

        // Master Data Tabs
        var typeMap = {
          spesies: { type: 'species', list: m.species || [], title: 'Master Spesies Ikan', cols: ['nama', 'namaIlmiah', 'kategori', 'hargaReferensi'] },
          satuan: { type: 'units', list: m.units || [], title: 'Master Satuan Ukur & Konversi (ke kg)', cols: ['namaSatuan', 'simbol', 'tipe', 'faktorKonversi'] },
          lokasi: { type: 'locations', list: m.locations || [], title: 'Master Lokasi Penyimpanan & Dermaga', cols: ['namaLokasi', 'kategori', 'deskripsi'] },
          kondisi: { type: 'conditions', list: m.conditions || [], title: 'Master Kondisi Ikan', cols: ['namaKondisi', 'warna', 'deskripsi'] },
          pengolahan: { type: 'handlings', list: m.handlings || [], title: 'Master Jenis Penanganan', cols: ['namaPenanganan', 'deskripsi'] }
        };
        var cur = typeMap[st.tab] || typeMap.spesies;
        mount.innerHTML = '<div class="card grid" style="gap:14px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px"><h3>' + cur.title + '</h3><button type="button" class="btn btn-primary btn-sm" id="btn-m-add">' + w.ico('plus', 15) + ' Tambah Data</button></div>' +
          '<div class="table-wrap"><table class="data-table"><thead><tr>' + cur.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '<th>Status</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
            cur.list.map(function (row) {
              var isAct = String(row.active) !== 'false';
              return '<tr>' + cur.cols.map(function (c) { return '<td>' + esc(c === 'hargaReferensi' && row[c] ? K.fmtRp(row[c]) : (row[c] || '-')) + '</td>'; }).join('') +
                '<td><span class="badge ' + (isAct ? 'badge-green' : 'badge-gray') + '">' + (isAct ? 'Aktif' : 'Nonaktif') + '</span></td>' +
                '<td style="text-align:right;white-space:nowrap"><button type="button" class="btn btn-outline btn-sm btn-m-tog" data-id="' + esc(row.id) + '" data-act="' + (isAct ? 'false' : 'true') + '">' + (isAct ? 'Nonaktifkan' : 'Aktifkan') + '</button></td></tr>';
            }).join('') +
          '</tbody></table></div></div>';

        mount.querySelector('#btn-m-add').onclick = function () {
          var body = '<form id="m-form" class="grid" style="gap:10px">' + cur.cols.map(function (c) {
            return '<div class="form-group"><label class="form-label">' + esc(c) + '</label><input class="form-control" name="' + esc(c) + '" ' + (c === cur.cols[0] ? 'required' : '') + '></div>';
          }).join('') + '</form>';
          var dlg = K.UI.modal('Tambah ' + cur.title, body, '<button type="button" class="btn btn-outline" id="m-can">Batal</button><button type="submit" form="m-form" class="btn btn-primary">Simpan</button>');
          dlg.body.closest('.modal-box').querySelector('#m-can').onclick = dlg.close;
          dlg.body.querySelector('#m-form').onsubmit = function (e) {
            e.preventDefault();
            var data = {}; new FormData(e.target).forEach(function (v, k) { data[k] = v; });
            K.T('master.save', { type: cur.type, data: data }, { sesudah: [['master.all', {}]] }).then(function () {
              dlg.close(); K.UI.toast('Master data ditambahkan.', 'ok'); K.Router.muatUlang();
            });
          };
        };
        mount.addEventListener('click', function (e) {
          var b = e.target.closest('.btn-m-tog'); if (!b) return;
          K.T('master.save', { type: cur.type, id: b.getAttribute('data-id'), data: { active: b.getAttribute('data-act') } }, { sesudah: [['master.all', {}]] }).then(function () {
            K.UI.toast('Status master data diperbarui.', 'ok'); K.Router.muatUlang();
          });
        });
      }

      paint();
      ctx.el.querySelector('#set-tabs').onclick = function (e) {
        var b = e.target.closest('button[data-t]'); if (!b) return;
        st.tab = b.getAttribute('data-t');
        ctx.el.querySelectorAll('#set-tabs .tab-btn').forEach(function (t) { t.classList.toggle('active', t === b); });
        paint();
      };
    });
  }

  K.Router.daftar('pengaturan', {
    publik: false,
    judul: 'Pengaturan & Master Data',
    muat: function () { return [['master.all', {}], ['settings.get', {}]]; },
    render: function (ctx) { return renderMasterAndSettings(ctx, true); }
  });

  K.Router.daftar('master-data', {
    publik: false,
    judul: 'Master Data Operasional',
    muat: function () { return [['master.all', {}]]; },
    render: function (ctx) { return renderMasterAndSettings(ctx, false); }
  });
})(window);
