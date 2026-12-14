/* auth.js — Halaman Masuk & Permintaan Akun Internal (Google Sign-In + Ajukan Akun + Akses Darurat Setup Awal). */
(function (w) {
  'use strict';
  var K = w.KNMP;
  var esc = K.esc;

  K.Router.daftar('login', {
    publik: true,
    judul: 'Portal Akses Internal',
    render: function (ctx) {
      var daruratMode = ctx.q.darurat === '1';
      var demoMode = K.isDemoMode();

      return K.Q('auth.config', {}, { ttl: 300000 }).catch(function () {
        return { googleClientId: '', branding: { COMPANY_NAME: 'KNMPPEDULI-MANDANGIN' } };
      }).then(function (cfg) {
        if (ctx.basi()) return;
        var cid = (cfg && cfg.googleClientId) || '';
        var openedAt = Date.now();
        var fp = (localStorage.getItem('knmp_fp') || 'fp_auth');

        ctx.el.innerHTML =
          '<section style="min-height:calc(100vh - 140px);display:grid;place-items:center;padding:32px 16px">' +
            '<div class="card" style="max-width:920px;width:100%;padding:0;overflow:hidden;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">' +
              '<div style="background:linear-gradient(160deg,#0A2540 0%,#0B4F6C 100%);color:#fff;padding:36px;display:flex;flex-direction:column;justify-content:space-between;gap:24px">' +
                '<div>' +
                  '<span class="badge" style="background:rgba(255,255,255,0.14);color:#89F5E7;margin-bottom:16px">PORTAL INTERNAL TERPADU</span>' +
                  '<h1 style="color:#fff;font-size:28px;margin-bottom:12px">Kendali Operasional Perikanan yang Presisi &amp; Terukur.</h1>' +
                  '<p style="color:#C5E7FF;font-size:14px">Kelola pencatatan ikan, stok, kondisi, produksi, panen, kegiatan, kemitraan, dan publikasi website KNMPPEDULI-MANDANGIN dalam satu sistem.</p>' +
                '</div>' +
                '<div style="font-size:12.5px;color:#8AC0E1;border-top:1px solid rgba(255,255,255,0.16);padding-top:14px">' +
                  'Kebijakan Kuota: Maksimal <strong>7 akun internal aktif</strong> (termasuk Master Admin) yang disetujui secara terpusat.' +
                '</div>' +
              '</div>' +
              '<div style="padding:32px">' +
                '<h2 style="font-size:22px;margin-bottom:4px">Masuk &amp; Permintaan Akun</h2>' +
                '<p style="color:var(--muted);font-size:13.5px;margin-bottom:18px">Gunakan akun Google resmi yang telah disetujui oleh Master Admin.</p>' +

                '<div class="tabs" style="margin-bottom:18px">' +
                  '<button type="button" class="tab-btn ' + (!daruratMode ? 'active' : '') + '" id="t-signin">Masuk Google</button>' +
                  '<button type="button" class="tab-btn" id="t-request">Ajukan Akun Baru</button>' +
                  '<button type="button" class="tab-btn ' + (daruratMode ? 'active' : '') + '" id="t-darurat">Akses Darurat</button>' +
                '</div>' +

                '<div id="p-signin" class="' + (daruratMode ? 'hidden' : '') + '" style="display:grid;gap:14px">' +
                  (demoMode ? (
                    '<div style="padding:12px;border-radius:10px;background:var(--amber-bg);color:var(--amber-ink);font-size:13px">' +
                      '<strong>Mode Pratinjau Demo Aktif:</strong> Server GAS belum dikonfigurasi di <code>js/config.js</code>. Anda dapat langsung menguji portal internal sebagai Master Admin atau Admin Anggota.' +
                    '</div>' +
                    '<div class="grid grid-2">' +
                      '<button type="button" class="btn btn-primary" id="btn-demo-master">Masuk Master Admin (Demo)</button>' +
                      '<button type="button" class="btn btn-outline" id="btn-demo-member">Masuk Admin Anggota (Demo)</button>' +
                    '</div>'
                  ) : (
                    cid ? (
                      '<div style="padding:16px;border:1px solid var(--border);border-radius:12px;background:var(--surface-low);text-align:center">' +
                        '<div id="gsi-btn-wrap" style="display:flex;justify-content:center;min-height:44px"></div>' +
                        '<p style="font-size:12.5px;color:var(--muted);margin-top:10px">Akun yang belum terdaftar otomatis tercatat berstatus <strong>Menunggu</strong> setelah login Google.</p>' +
                      '</div>'
                    ) : (
                      '<div style="padding:14px;border-radius:10px;background:var(--amber-bg);color:var(--amber-ink);font-size:13px">' +
                        '<strong>Google Client ID belum dipasang.</strong> Jika ini pemasangan pertama kali, gunakan tab <strong>Akses Darurat</strong> di atas (username <code>darurat</code> + sandi dari Log setup) untuk masuk dan mengisi Client ID di menu Pengaturan.' +
                      '</div>'
                    )
                  )) +
                '</div>' +

                '<form id="p-request" class="hidden grid" style="gap:12px">' +
                  '<div class="hp-trap" aria-hidden="true"><label>Website<input type="text" name="website_hp" tabindex="-1" autocomplete="off"></label></div>' +
                  '<div class="form-group"><label class="form-label">Nama Lengkap *</label><input class="form-control" name="nama" required placeholder="Contoh: Budi Santoso"></div>' +
                  '<div class="form-group"><label class="form-label">Alamat Email Google *</label><input type="email" class="form-control" name="email" required placeholder="nama@gmail.com"></div>' +
                  '<div class="form-group"><label class="form-label">Divisi Operasional</label><select class="form-control" name="divisi"><option value="Penerimaan & Stok">Penerimaan &amp; Stok Ikan</option><option value="Monitoring Kondisi">Monitoring Kondisi Ikan</option><option value="Produksi & Cold Storage">Produksi &amp; Pengolahan</option><option value="Panen & Kegiatan">Panen &amp; Kegiatan</option><option value="Konten & Kemitraan">Konten Website &amp; Kemitraan</option></select></div>' +
                  '<div class="form-group"><label class="form-label">Catatan / Alasan Pengajuan *</label><textarea class="form-control" name="catatan" required placeholder="Jelaskan peran operasional Anda..."></textarea></div>' +
                  '<button type="submit" class="btn btn-teal" id="btn-req-submit">Kirim Permintaan Akun ke Master Admin</button>' +
                '</form>' +

                '<form id="p-darurat" class="' + (daruratMode ? '' : 'hidden') + ' grid" style="gap:12px">' +
                  '<p style="font-size:13px;color:var(--muted)">Khusus penyiapan awal sebelum Google Client ID dipasang atau akses darurat Master Admin.</p>' +
                  '<div class="form-group"><label class="form-label">Username Darurat</label><input class="form-control" name="username" value="darurat" required></div>' +
                  '<div class="form-group"><label class="form-label">Kata Sandi Darurat</label><input type="password" class="form-control" name="password" required placeholder="Salin dari Log setupAppEnvironment()"></div>' +
                  '<button type="submit" class="btn btn-primary" id="btn-darurat-submit">Masuk Akses Darurat</button>' +
                '</form>' +

                '<div id="auth-status-box" class="hidden" style="margin-top:16px;padding:12px 14px;border-radius:10px;font-size:13.5px"></div>' +
              '</div>' +
            '</div>' +
          '</section>';

        var box = ctx.el.querySelector('#auth-status-box');
        function showStatus(msg, cls) {
          box.className = 'badge ' + (cls || 'badge-blue');
          box.style.display = 'block';
          box.style.whiteSpace = 'normal';
          box.style.padding = '12px 14px';
          box.textContent = msg;
        }

        function afterLoginSuccess(res) {
          K.Data.hapusSemua();
          K.Sesi.simpanToken(res.data.token);
          var boot = res.sesudah && res.sesudah[0];
          if (boot && (boot.ok || boot.success)) {
            K.Sesi.terapkanBoot(boot.data);
            K.UI.toast('Selamat datang, ' + (boot.data.me.nama || 'Admin'), 'ok');
            w.location.hash = '#/dashboard';
          } else {
            K.T('auth.boot', {}).then(function (b) {
              K.Sesi.terapkanBoot(b);
              w.location.hash = '#/dashboard';
            });
          }
        }

        // Tab Switching
        var tabs = { signin: 't-signin', request: 't-request', darurat: 't-darurat' };
        var panels = { signin: 'p-signin', request: 'p-request', darurat: 'p-darurat' };
        Object.keys(tabs).forEach(function (k) {
          ctx.el.querySelector('#' + tabs[k]).onclick = function () {
            Object.keys(tabs).forEach(function (x) {
              ctx.el.querySelector('#' + tabs[x]).classList.toggle('active', x === k);
              ctx.el.querySelector('#' + panels[x]).classList.toggle('hidden', x !== k);
            });
            box.classList.add('hidden');
          };
        });

        // Demo Login buttons
        if (demoMode) {
          ctx.el.querySelector('#btn-demo-master').onclick = function () {
            K.T('auth.demoLogin', { role: 'Master Admin' }, { lengkap: true, sesudah: [['auth.boot', {}], ['dash.summary', {}]] }).then(afterLoginSuccess);
          };
          ctx.el.querySelector('#btn-demo-member').onclick = function () {
            K.T('auth.demoLogin', { role: 'Admin Anggota' }, { lengkap: true, sesudah: [['auth.boot', {}], ['dash.summary', {}]] }).then(afterLoginSuccess);
          };
        }

        // Google Identity Services Render
        if (!demoMode && cid && w.google && w.google.accounts && w.google.accounts.id) {
          w.google.accounts.id.initialize({
            client_id: cid,
            callback: function (resp) {
              showStatus('Memverifikasi akun Google Anda...', 'badge-blue');
              K.T('auth.googleLogin', { idToken: resp.credential }, {
                lengkap: true,
                sesudah: [['auth.boot', {}], ['dash.summary', {}]]
              }).then(function (res) {
                if (res.data && res.data.status === 'Aktif' && res.data.token) {
                  afterLoginSuccess(res);
                } else {
                  showStatus(res.message || (res.data && res.data.status) || 'Akun berstatus Menunggu persetujuan Master Admin.', 'badge-amber');
                }
              }).catch(function (err) {
                showStatus(err.message || 'Gagal masuk dengan Google.', 'badge-red');
              });
            }
          });
          w.google.accounts.id.renderButton(ctx.el.querySelector('#gsi-btn-wrap'), {
            theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', width: 280
          });
        }

        // Request Account Submit
        ctx.el.querySelector('#p-request').addEventListener('submit', function (e) {
          e.preventDefault();
          var btn = ctx.el.querySelector('#btn-req-submit');
          btn.disabled = true;
          var fd = new FormData(e.target);
          K.T('auth.requestAccount', {
            nama: fd.get('nama'), email: fd.get('email'), divisi: fd.get('divisi'),
            catatan: fd.get('catatan'), website_hp: fd.get('website_hp'), _openedAt: openedAt, _fp: fp
          }, { lengkap: true }).then(function (res) {
            e.target.reset();
            openedAt = Date.now();
            showStatus(res.message || 'Permintaan dikirim ke Master Admin.', 'badge-green');
          }).catch(function (err) {
            showStatus(err.message || 'Gagal mengirim permintaan.', 'badge-red');
          }).finally(function () { btn.disabled = false; });
        });

        // Emergency Login Submit
        ctx.el.querySelector('#p-darurat').addEventListener('submit', function (e) {
          e.preventDefault();
          var btn = ctx.el.querySelector('#btn-darurat-submit');
          btn.disabled = true;
          var fd = new FormData(e.target);
          K.T('auth.emergencyLogin', {
            username: fd.get('username'), password: fd.get('password')
          }, { lengkap: true, sesudah: [['auth.boot', {}], ['dash.summary', {}]] }).then(function (res) {
            afterLoginSuccess(res);
          }).catch(function (err) {
            showStatus(err.message || 'Gagal masuk darurat.', 'badge-red');
          }).finally(function () { btn.disabled = false; });
        });
      });
    }
  });
})(window);
