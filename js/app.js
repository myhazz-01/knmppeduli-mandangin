/* app.js — Kerangka Shell (Website Publik + Sidebar Internal Deep Navy + Mobile Bottom Nav + Boot 0-Menunggu). */
(function (w) {
  'use strict';
  var K = w.KNMP;
  var esc = K.esc;
  var lastIsInternal = null;

  var Shell = {
    renderFrame: function (routeId, def) {
      var isPub = !!def.publik;
      var body = document.body;
      body.classList.toggle('is-internal', !isPub);
      var root = document.getElementById('app-shell');
      if (!root) return;

      var demoBanner = K.isDemoMode()
        ? '<div class="sys-banner"><span><strong>Mode Pratinjau Demo:</strong> Mengoperasikan data simulasi lokal karena <code>GAS_API_URL</code> di <code>js/config.js</code> belum diisi.</span></div>'
        : '';

      if (isPub) {
        lastIsInternal = false;
        var pubBrand = (K.Sesi.boot && K.Sesi.boot.branding) || {};
        var brandName = pubBrand.COMPANY_NAME || 'KNMPPEDULI-MANDANGIN';
        root.innerHTML = demoBanner +
          '<header class="pub-header">' +
            '<div class="container pub-nav-inner">' +
              '<a href="#/beranda" class="brand-link">' +
                '<div class="brand-mark">' + w.ico('sailing', 20) + '</div>' +
                '<span class="brand-title">' + esc(brandName) + '</span>' +
              '</a>' +
              '<nav class="pub-links">' +
                '<a href="#/beranda" class="' + (routeId === 'beranda' ? 'active' : '') + '">Beranda</a>' +
                '<a href="#/katalog" class="' + (routeId === 'katalog' ? 'active' : '') + '">Katalog Ikan &amp; Stok</a>' +
                '<a href="#/kegiatan" class="' + (routeId === 'kegiatan' ? 'active' : '') + '">Kegiatan &amp; Berita</a>' +
                '<a href="#/kemitraan" class="' + (routeId === 'kemitraan' ? 'active' : '') + '">Kemitraan</a>' +
              '</nav>' +
              '<div class="pub-actions">' +
                '<a href="#/' + (K.API.token ? 'dashboard' : 'login') + '" class="btn btn-primary btn-sm">' + w.ico('lock', 15) + ' <span>' + (K.API.token ? 'Buka Dashboard' : 'Portal Internal') + '</span></a>' +
                '<button type="button" class="mobile-toggle" id="pub-mob-btn" aria-label="Menu">' + w.ico('menu', 20) + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="pub-drawer" id="pub-drawer">' +
              '<a href="#/beranda" class="' + (routeId === 'beranda' ? 'active' : '') + '">Beranda</a>' +
              '<a href="#/katalog" class="' + (routeId === 'katalog' ? 'active' : '') + '">Katalog Ikan &amp; Stok</a>' +
              '<a href="#/kegiatan" class="' + (routeId === 'kegiatan' ? 'active' : '') + '">Kegiatan &amp; Berita</a>' +
              '<a href="#/kemitraan" class="' + (routeId === 'kemitraan' ? 'active' : '') + '">Kemitraan</a>' +
            '</div>' +
          '</header>' +
          '<main id="page-mount" class="page-body" style="max-width:100%;padding:0"></main>' +
          '<footer class="pub-footer">' +
            '<div class="container" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:18px;align-items:center">' +
              '<div><strong style="color:#fff;font-size:16px">' + esc(brandName) + '</strong><div style="font-size:13px;color:#8AC0E1;margin-top:4px">Pengelolaan &amp; Rantai Pasok Perikanan Pulau Mandangin</div></div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:18px;font-size:13px"><a href="#/beranda">Beranda</a><a href="#/katalog">Katalog Ikan</a><a href="#/kegiatan">Kegiatan</a><a href="#/kemitraan">Kemitraan</a><a href="#/login">Portal Internal</a></div>' +
            '</div>' +
          '</footer>';

        var mBtn = document.getElementById('pub-mob-btn');
        var drawer = document.getElementById('pub-drawer');
        if (mBtn && drawer) {
          mBtn.onclick = function () { drawer.classList.toggle('open'); };
          drawer.onclick = function (e) { if (e.target.tagName === 'A') drawer.classList.remove('open'); };
        }
        return;
      }

      // Internal Shell (gambar ulang hanya jika berpindah dari publik atau menu berubah)
      var boot = K.Sesi.boot || { me: { nama: 'Admin', role: 'Admin Anggota' }, menu: [], branding: {}, badges: {} };
      var me = boot.me || {};
      var b = boot.branding || {};
      var groups = { utama: 'Utama', operasional: 'Operasional', publikasi: 'Kemitraan & Publik', analisis: 'Analisis', sistem: 'Sistem', admin: 'Master Admin' };
      var groupedHtml = '';
      Object.keys(groups).forEach(function (gKey) {
        var items = (boot.menu || []).filter(function (m) { return m.group === gKey; });
        if (!items.length) return;
        groupedHtml += '<div class="sb-group-lbl">' + groups[gKey] + '</div><div class="sb-nav">' +
          items.map(function (m) {
            var act = m.id === routeId ? 'active' : '';
            var bdg = m.badge > 0 ? '<span class="sb-badge">' + m.badge + '</span>' : '';
            return '<a href="#/' + m.id + '" class="sb-link ' + act + '">' + w.ico(m.icon, 18) + '<span>' + esc(m.label) + '</span>' + bdg + '</a>';
          }).join('') + '</div>';
      });

      if (lastIsInternal !== true || !document.getElementById('page-mount')) {
        lastIsInternal = true;
        root.innerHTML =
          '<div class="sb-backdrop" id="sb-backdrop"></div>' +
          '<div class="app-shell">' +
            '<aside class="sidebar" id="app-sidebar">' +
              '<div>' +
                '<div class="sb-brand">' +
                  '<div class="brand-mark">' + w.ico('sailing', 20) + '</div>' +
                  '<div style="min-width:0"><div class="sb-brand-name">' + esc(b.COMPANY_NAME || 'KNMPPEDULI-MANDANGIN') + '</div><div class="sb-brand-sub">Portal Operasional</div></div>' +
                '</div>' +
                '<div id="sb-menu-wrap">' + groupedHtml + '</div>' +
              '</div>' +
              '<div class="sb-footer">' +
                '<div class="sb-user-box">' +
                  '<div class="avatar-circle">' + esc((me.nama || 'A').slice(0, 2).toUpperCase()) + '</div>' +
                  '<div style="min-width:0"><div style="font-size:13px;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(me.nama) + '</div><div style="font-size:11px;color:#8AC0E1">' + esc(me.role) + '</div></div>' +
                '</div>' +
                '<a href="#/beranda" class="sb-link">' + w.ico('web', 17) + '<span>Lihat Website Publik</span></a>' +
                '<button type="button" class="sb-link" id="btn-logout" style="width:100%;border:0;background:transparent;cursor:pointer;text-align:left">' + w.ico('logout', 17) + '<span>Keluar</span></button>' +
              '</div>' +
            '</aside>' +
            '<div class="main-col">' +
              demoBanner +
              '<header class="topbar">' +
                '<div class="topbar-left">' +
                  '<button type="button" class="btn btn-outline btn-sm" id="sb-open-btn" style="display:none">' + w.ico('menu', 18) + '</button>' +
                  '<strong id="tb-title" style="font-size:15px">' + esc(def.judul || 'Dashboard') + '</strong>' +
                '</div>' +
                '<div class="topbar-right">' +
                  '<a href="#/notifikasi" class="btn btn-ghost btn-sm" title="Notifikasi">' + w.ico('notifications', 18) + (boot.badges && boot.badges.notifUnread ? '<span class="badge badge-amber">' + boot.badges.notifUnread + '</span>' : '') + '</a>' +
                  '<span class="badge badge-blue">' + esc(me.role || 'Admin') + '</span>' +
                '</div>' +
              '</header>' +
              '<main id="page-mount" class="page-body"></main>' +
            '</div>' +
          '</div>' +
          '<nav class="mobile-bottom-nav" aria-label="Menu Cepat Mobile">' +
            '<a href="#/dashboard" class="mb-item ' + (routeId === 'dashboard' ? 'active' : '') + '">' + w.ico('dashboard', 18) + '<span>Dashboard</span></a>' +
            '<a href="#/ikan" class="mb-item ' + (routeId === 'ikan' ? 'active' : '') + '">' + w.ico('inventory', 18) + '<span>Stok</span></a>' +
            '<a href="#/produksi" class="mb-item ' + (routeId === 'produksi' ? 'active' : '') + '">' + w.ico('factory', 18) + '<span>Produksi</span></a>' +
            '<a href="#/panen" class="mb-item ' + (routeId === 'panen' ? 'active' : '') + '">' + w.ico('harvest', 18) + '<span>Panen</span></a>' +
            '<button type="button" class="mb-item" id="mb-menu-btn">' + w.ico('menu', 18) + '<span>Menu</span></button>' +
          '</nav>';

        var sb = document.getElementById('app-sidebar');
        var bd = document.getElementById('sb-backdrop');
        var openBtn = document.getElementById('sb-open-btn');
        var mbBtn = document.getElementById('mb-menu-btn');
        if (w.innerWidth < 1024 && openBtn) openBtn.style.display = 'inline-flex';
        w.addEventListener('resize', function () {
          if (openBtn) openBtn.style.display = w.innerWidth < 1024 ? 'inline-flex' : 'none';
        });
        function toggleSb(forceClose) {
          if (forceClose) { sb.classList.remove('open'); bd.classList.remove('open'); }
          else { sb.classList.toggle('open'); bd.classList.toggle('open'); }
        }
        if (openBtn) openBtn.onclick = function () { toggleSb(false); };
        if (mbBtn) mbBtn.onclick = function () { toggleSb(false); };
        if (bd) bd.onclick = function () { toggleSb(true); };
        sb.addEventListener('click', function (e) {
          if (e.target.closest('a.sb-link') && w.innerWidth < 1024) toggleSb(true);
        });
        document.getElementById('btn-logout').onclick = function () {
          K.T('auth.logout', {}).catch(function () { }).finally(function () {
            K.Sesi.hapus();
            w.location.hash = '#/login';
          });
        };
      } else {
        // Update active state & header title without rebuilding entire sidebar
        var sbWrap = document.getElementById('sb-menu-wrap');
        if (sbWrap) sbWrap.innerHTML = groupedHtml;
        var tbTitle = document.getElementById('tb-title');
        if (tbTitle) tbTitle.textContent = def.judul || 'Dashboard';
        document.querySelectorAll('.mobile-bottom-nav .mb-item').forEach(function (a) {
          var href = a.getAttribute('href') || '';
          a.classList.toggle('active', href === '#/' + routeId);
        });
      }
    }
  };
  w.Shell = Shell;

  /* ---------- Bootstrap Aplikasi (0-Wait F5 Restore + Prefetch + Keep-Warm) */
  function startApp() {
    if ('serviceWorker' in navigator && !K.isDemoMode()) {
      navigator.serviceWorker.register('./sw.js').catch(function () { });
    }
    K.API.hangatkan('public');

    var tok = K.Sesi.tokenTersimpan();
    var bootLama = K.Sesi.bootTersimpan();
    if (tok) K.API.token = tok;

    if (tok && bootLama) {
      K.Sesi.terapkanBoot(bootLama);
      K.Data.pulihkanSesi();
      K.Router.tampilkan();
      // Segarkan boot di latar tanpa menahan layar
      K.API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
        if (K.hashData(b) !== K.hashData(bootLama)) {
          K.Sesi.terapkanBoot(b);
          Shell.renderFrame(K.Router.curId, K.Halaman[K.Router.curId] || {});
        }
        prefetchRoleMenus(b);
      }).catch(function (er) {
        if (er && er.code === 'AUTH_REQUIRED') K.Sesi.berakhir(er.message);
      });
    } else if (tok) {
      K.API.panggil('auth.boot', {}, {}).then(function (b) {
        K.Sesi.terapkanBoot(b);
        K.Router.tampilkan();
        prefetchRoleMenus(b);
      }).catch(function () {
        K.Sesi.hapus();
        K.Router.tampilkan();
      });
    } else {
      K.Router.tampilkan();
    }

    w.addEventListener('hashchange', function () { K.Router.tampilkan(); });
  }

  function prefetchRoleMenus(boot) {
    if (!boot || !boot.menu) return;
    var list = boot.menu.slice(0, 5).reduce(function (acc, m) {
      var h = K.Halaman[m.id];
      return (h && h.muat) ? acc.concat(h.muat({})) : acc;
    }, []);
    K.Data.prefetch(list, false);
  }

  document.addEventListener('DOMContentLoaded', startApp);
})(window);
