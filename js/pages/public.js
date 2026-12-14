/* public.js — Halaman Website Publik (Beranda, Katalog Ikan & Stok, Kegiatan & Berita, Kemitraan). */
(function (w) {
  'use strict';
  var K = w.KNMP;
  var esc = K.esc;

  function imgTag(url, alt, cls) {
    if (!url) {
      return '<div class="' + (cls || '') + '" style="display:grid;place-items:center;background:linear-gradient(135deg,#E3EFFF,#CCFBF1);color:#0B4F6C">' + w.ico('fish', 36) + '</div>';
    }
    return '<img src="' + esc(url) + '" alt="' + esc(alt) + '" class="' + (cls || '') + '" loading="lazy">';
  }

  function findContent(contents, key, fallbackTitle, fallbackBody) {
    var c = (contents || []).find(function (x) { return x.sectionKey === key; });
    return c || { title: fallbackTitle, body: fallbackBody };
  }

  /* ---------- 1. BERANDA PUBLIK */
  K.Router.daftar('beranda', {
    publik: true,
    judul: 'Beranda',
    muat: function () { return [['public.bootstrap', {}]]; },
    render: function (ctx) {
      return K.Q('public.bootstrap', {}).then(function (data) {
        if (ctx.basi()) return;
        var b = data.branding || {};
        var profil = findContent(data.contents, 'company_profile', 'Menghubungkan Nelayan Lokal dengan Standar Industri Modern', b.COMPANY_TAGLINE || '');
        var visi = findContent(data.contents, 'vision', 'Visi Perusahaan', 'Menjadi pusat pengelolaan dan distribusi hasil laut berkelanjutan terkemuka di Jawa Timur.');
        var misi1 = findContent(data.contents, 'mission_sustainability', 'Misi Keberlanjutan', 'Menerapkan praktik penangkapan ikan ramah lingkungan.');
        var misi2 = findContent(data.contents, 'mission_partnership', 'Misi Kemitraan', 'Membangun transparansi harga dan pasokan bagi mitra industri.');

        var featuredCatalog = (data.catalog || []).slice(0, 4);
        var featuredNews = (data.activities || []).slice(0, 2).concat((data.announcements || []).slice(0, 1)).slice(0, 3);

        ctx.el.innerHTML =
          '<section class="hero-sec">' +
            '<div class="container grid grid-12" style="align-items:center">' +
              '<div class="span-7">' +
                '<span class="badge badge-blue" style="margin-bottom:14px">' + esc(b.HERO_BADGE || 'Perikanan Berkelanjutan Pulau Mandangin') + '</span>' +
                '<h1 class="hero-title">' + esc(b.HERO_TITLE || 'Kualitas Hasil Laut Berkelanjutan untuk Pasar Nasional & Global') + '</h1>' +
                '<p class="hero-lead">' + esc(b.HERO_SUBTITLE || '') + '</p>' +
                '<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px">' +
                  '<a href="#/katalog" class="btn btn-primary">Lihat Katalog Ikan ' + w.ico('arrowR', 16) + '</a>' +
                  '<a href="#/kemitraan" class="btn btn-outline">Ajukan Kemitraan</a>' +
                '</div>' +
              '</div>' +
              '<div class="span-5">' +
                '<div class="card" style="background:linear-gradient(155deg,#00374E 0%,#0B4F6C 60%,#0D9488 100%);color:#fff;padding:28px;border:0">' +
                  '<div style="display:flex;align-items:center;gap:12px;margin-bottom:18px">' +
                    '<div style="width:48px;height:48px;border-radius:12px;background:rgba(255,255,255,0.14);display:grid;place-items:center">' + w.ico('sailing', 24) + '</div>' +
                    '<div><div style="font-weight:700;font-size:16px">Sentra Perikanan Mandangin</div><div style="font-size:12.5px;color:#C5E7FF">Transparansi Mutu &amp; Rantai Dingin</div></div>' +
                  '</div>' +
                  '<div class="grid grid-2" style="gap:12px">' +
                    '<div style="background:rgba(255,255,255,0.1);padding:14px;border-radius:12px"><div class="tnum" style="font-size:22px;font-weight:700">' + (data.species ? data.species.length : 0) + '+</div><div style="font-size:12px;color:#C5E7FF">Komoditas Unggulan</div></div>' +
                    '<div style="background:rgba(255,255,255,0.1);padding:14px;border-radius:12px"><div class="tnum" style="font-size:22px;font-weight:700">' + featuredCatalog.length + '</div><div style="font-size:12px;color:#C5E7FF">Stok Publik Tersedia</div></div>' +
                  '</div>' +
                  '<div style="margin-top:16px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,0.12);font-size:13px">' +
                    '<strong>Standar Rantai Dingin:</strong> ' + esc(b.COLD_CHAIN_NOTE || 'Suhu -18°C hingga 0°C terjaga') +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="sec-pad">' +
            '<div class="container grid grid-12" style="align-items:start">' +
              '<div class="span-5" style="display:grid;gap:12px">' +
                '<span style="font-size:12px;font-weight:700;color:var(--primary);letter-spacing:.08em;text-transform:uppercase">Tentang Kami</span>' +
                '<h2 style="font-size:28px">' + esc(profil.title) + '</h2>' +
                '<p style="color:var(--muted);font-size:15px">' + esc(profil.body) + '</p>' +
              '</div>' +
              '<div class="span-7 grid grid-2" style="gap:16px">' +
                '<div class="card" style="grid-column:1 / -1;background:var(--primary);color:#fff;border:0">' +
                  '<h3 style="color:#fff;margin-bottom:8px">' + esc(visi.title) + '</h3>' +
                  '<p style="color:#E0F2FE;font-size:15px">' + esc(visi.body) + '</p>' +
                '</div>' +
                '<div class="card"><h4 style="color:var(--primary);margin-bottom:6px">' + esc(misi1.title) + '</h4><p style="color:var(--muted)">' + esc(misi1.body) + '</p></div>' +
                '<div class="card"><h4 style="color:var(--primary);margin-bottom:6px">' + esc(misi2.title) + '</h4><p style="color:var(--muted)">' + esc(misi2.body) + '</p></div>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="sec-pad sec-alt">' +
            '<div class="container">' +
              '<div class="page-head">' +
                '<div><h2 style="font-size:28px">Katalog Ikan &amp; Stok Pilihan</h2><p class="page-sub">Komoditas laut hasil sortir mutu yang disetujui untuk informasi publik.</p></div>' +
                '<a href="#/katalog" class="btn btn-outline">Lihat Semua Katalog ' + w.ico('arrowR', 16) + '</a>' +
              '</div>' +
              '<div class="grid grid-4">' +
                (featuredCatalog.length ? featuredCatalog.map(function (item) {
                  return '<article class="card" style="padding:0;overflow:hidden;display:flex;flex-direction:column">' +
                    imgTag(item.photoUrl, item.namaIkan, 'w-full') +
                    '<div style="padding:16px;display:flex;flex-direction:column;gap:8px;flex:1">' +
                      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span class="badge badge-green">Tersedia</span><span style="font-size:12px;color:var(--muted)">' + esc(item.penanganan || item.kategori) + '</span></div>' +
                      '<h4>' + esc(item.namaIkan) + '</h4>' +
                      '<p style="font-size:12.5px;color:var(--muted);flex:1">' + esc(item.deskripsi).slice(0, 90) + '</p>' +
                      '<div style="padding-top:10px;border-top:1px solid var(--border);display:flex;justify-content:space-between;font-size:13px"><span style="color:var(--muted)">Estimasi Stok</span><strong class="tnum">' + K.fmtNum(item.berat) + ' ' + esc(item.satuan) + '</strong></div>' +
                    '</div>' +
                  '</article>';
                }).join('') : '<div class="card" style="grid-column:1 / -1;text-align:center;color:var(--muted)">Belum ada data katalog yang dipublikasikan.</div>') +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="sec-pad">' +
            '<div class="container">' +
              '<div class="page-head">' +
                '<div><h2 style="font-size:28px">Kegiatan Perusahaan &amp; Berita Terbaru</h2><p class="page-sub">Dokumentasi operasional dan informasi resmi terbaru.</p></div>' +
                '<a href="#/kegiatan" class="btn btn-outline">Semua Kegiatan &amp; Berita ' + w.ico('arrowR', 16) + '</a>' +
              '</div>' +
              '<div class="grid grid-3">' +
                (featuredNews.length ? featuredNews.map(function (n) {
                  return '<article class="card" style="display:flex;flex-direction:column;gap:10px">' +
                    '<div style="display:flex;justify-content:space-between;align-items:center"><span class="badge badge-blue">' + esc(n.kategori || 'Info') + '</span><span style="font-size:12px;color:var(--muted)">' + K.fmtDate(n.tanggal) + '</span></div>' +
                    '<h4>' + esc(n.judul) + '</h4>' +
                    '<p style="color:var(--muted);font-size:13.5px;flex:1">' + esc(n.deskripsi || n.isi || '').slice(0, 120) + '...</p>' +
                    '<a href="#/kegiatan" style="color:var(--primary);font-weight:600;font-size:13px">Baca Selengkapnya →</a>' +
                  '</article>';
                }).join('') : '<div class="card" style="grid-column:1 / -1;color:var(--muted)">Belum ada kegiatan atau pengumuman dipublikasikan.</div>') +
              '</div>' +
            '</div>' +
          '</section>';

        var cards = ctx.el.querySelectorAll('article .w-full, article > div:first-child');
        cards.forEach(function (el) { if (el.tagName === 'IMG' || el.style.display === 'grid') el.style.height = '170px'; });
      });
    }
  });

  /* ---------- 2. KATALOG IKAN & STOK PUBLIK */
  K.Router.daftar('katalog', {
    publik: true,
    judul: 'Katalog Ikan & Stok',
    muat: function () { return [['public.bootstrap', {}]]; },
    render: function (ctx) {
      return K.Q('public.bootstrap', {}).then(function (data) {
        if (ctx.basi()) return;
        var st = ctx.state;
        st.q = st.q || '';
        st.kat = st.kat || 'ALL';

        var items = data.catalog || [];
        var cats = ['ALL'];
        items.forEach(function (it) {
          var c = it.penanganan || it.kategori;
          if (c && cats.indexOf(c) === -1) cats.push(c);
        });

        ctx.el.innerHTML =
          '<section class="sec-pad" style="padding-top:32px">' +
            '<div class="container grid" style="gap:20px">' +
              '<div class="page-head">' +
                '<div><span class="badge badge-green" style="margin-bottom:8px">Data Terverifikasi Publik</span><h1 class="page-title">Katalog Ikan &amp; Informasi Stok</h1><p class="page-sub">Ketersediaan komoditas perikanan Pulau Mandangin yang disetujui untuk ditampilkan ke publik.</p></div>' +
                '<div class="card card-sm"><div class="kpi-lbl">Komoditas Publik</div><div class="kpi-val tnum">' + items.length + ' Item</div></div>' +
              '</div>' +
              '<div class="card card-sm" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between">' +
                '<input type="search" id="cat-search" class="form-control" style="max-width:340px" placeholder="Cari spesies atau deskripsi..." value="' + esc(st.q) + '">' +
                '<div style="display:flex;flex-wrap:wrap;gap:6px" id="cat-chips">' +
                  cats.map(function (c) {
                    return '<button type="button" class="tab-btn ' + (st.kat === c ? 'active' : '') + '" data-kat="' + esc(c) + '">' + (c === 'ALL' ? 'Semua Jenis' : esc(c)) + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
              '<div class="grid grid-4" id="cat-grid"></div>' +
            '</div>' +
          '</section>';

        function paintGrid() {
          var q = (st.q || '').toLowerCase();
          var filtered = items.filter(function (it) {
            var c = it.penanganan || it.kategori;
            var okKat = st.kat === 'ALL' || c === st.kat;
            var okQ = !q || (it.namaIkan + ' ' + it.namaIlmiah + ' ' + it.deskripsi).toLowerCase().indexOf(q) > -1;
            return okKat && okQ;
          });
          var grid = ctx.el.querySelector('#cat-grid');
          if (!filtered.length) {
            grid.innerHTML = '<div class="card" style="grid-column:1 / -1;text-align:center;padding:36px"><p style="color:var(--muted)">Komoditas tidak ditemukan untuk filter saat ini.</p></div>';
            return;
          }
          grid.innerHTML = filtered.map(function (it) {
            return '<article class="card" style="padding:0;overflow:hidden;display:flex;flex-direction:column">' +
              '<div style="height:170px;overflow:hidden">' + imgTag(it.photoUrl, it.namaIkan, 'w-full') + '</div>' +
              '<div style="padding:16px;display:flex;flex-direction:column;gap:8px;flex:1">' +
                '<div style="display:flex;justify-content:space-between;align-items:center"><span class="badge badge-blue">' + esc(it.penanganan || it.kategori) + '</span><span class="badge badge-green">' + esc(it.kondisi) + '</span></div>' +
                '<h4>' + esc(it.namaIkan) + '</h4>' +
                (it.namaIlmiah ? '<div style="font-size:12px;font-style:italic;color:var(--muted)">' + esc(it.namaIlmiah) + '</div>' : '') +
                '<p style="font-size:13px;color:var(--muted);flex:1">' + esc(it.deskripsi) + '</p>' +
                '<div style="padding-top:10px;border-top:1px solid var(--border);display:flex;justify-content:space-between;font-size:13px"><span>Stok Tersedia</span><strong class="tnum">' + K.fmtNum(it.berat) + ' ' + esc(it.satuan) + '</strong></div>' +
              '</div>' +
            '</article>';
          }).join('');
          grid.querySelectorAll('img').forEach(function (im) { im.style.height = '170px'; im.style.width = '100%'; im.style.objectFit = 'cover'; });
        }

        paintGrid();
        ctx.el.querySelector('#cat-search').addEventListener('input', function (e) { st.q = e.target.value; paintGrid(); });
        ctx.el.querySelector('#cat-chips').addEventListener('click', function (e) {
          var b = e.target.closest('button[data-kat]');
          if (!b) return;
          st.kat = b.getAttribute('data-kat');
          ctx.el.querySelectorAll('#cat-chips .tab-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
          paintGrid();
        });
      });
    }
  });

  /* ---------- 3. KEGIATAN & BERITA PUBLIK */
  K.Router.daftar('kegiatan', {
    publik: true,
    judul: 'Kegiatan & Berita',
    muat: function () { return [['public.bootstrap', {}]]; },
    render: function (ctx) {
      return K.Q('public.bootstrap', {}).then(function (data) {
        if (ctx.basi()) return;
        var acts = data.activities || [];
        var anns = data.announcements || [];
        ctx.el.innerHTML =
          '<section class="sec-pad" style="padding-top:32px">' +
            '<div class="container grid" style="gap:28px">' +
              '<div><h1 class="page-title">Kegiatan Perusahaan &amp; Pengumuman</h1><p class="page-sub">Dokumentasi aktivitas pemberdayaan nelayan, operasional, dan kabar resmi perusahaan.</p></div>' +
              '<div class="grid grid-3">' +
                (acts.length ? acts.map(function (a) {
                  return '<article class="card" style="padding:0;overflow:hidden;display:flex;flex-direction:column">' +
                    '<div style="height:175px;overflow:hidden">' + imgTag(a.photoUrl, a.judul, 'w-full') + '</div>' +
                    '<div style="padding:18px;display:grid;gap:8px">' +
                      '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span class="badge badge-blue">' + esc(a.kategori || 'Kegiatan') + '</span><span>' + K.fmtDate(a.tanggal) + '</span></div>' +
                      '<h4>' + esc(a.judul) + '</h4>' +
                      '<div style="font-size:12.5px;color:var(--primary)">' + esc(a.lokasi || '') + '</div>' +
                      '<p style="font-size:13.5px;color:var(--muted)">' + esc(a.deskripsi) + '</p>' +
                    '</div>' +
                  '</article>';
                }).join('') : '<div class="card">Belum ada dokumentasi kegiatan dipublikasikan.</div>') +
              '</div>' +
              '<div><h2 style="font-size:22px;margin-bottom:14px">Berita &amp; Pengumuman Resmi</h2>' +
                '<div class="grid grid-2">' +
                  (anns.length ? anns.map(function (n) {
                    return '<div class="card"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><span class="badge badge-violet">' + esc(n.kategori || 'Pengumuman') + '</span><span style="font-size:12px;color:var(--muted)">' + K.fmtDate(n.tanggal) + '</span></div><h4>' + esc(n.judul) + '</h4><p style="color:var(--muted);margin-top:8px">' + esc(n.isi) + '</p></div>';
                  }).join('') : '<div class="card">Belum ada pengumuman terbaru.</div>') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</section>';
        ctx.el.querySelectorAll('article img').forEach(function (im) { im.style.height = '175px'; im.style.width = '100%'; im.style.objectFit = 'cover'; });
      });
    }
  });

  /* ---------- 4. KEMITRAAN PUBLIK (ANTI-SPAM 3 LAPIS) */
  K.Router.daftar('kemitraan', {
    publik: true,
    judul: 'Kemitraan',
    muat: function () { return [['public.bootstrap', {}]]; },
    render: function (ctx) {
      return K.Q('public.bootstrap', {}).then(function (data) {
        if (ctx.basi()) return;
        var b = data.branding || {};
        var openedAt = Date.now();
        var fp = (localStorage.getItem('knmp_fp') || (function () { var x = 'fp_' + Math.random().toString(36).slice(2, 12); try { localStorage.setItem('knmp_fp', x); } catch (e) { } return x; })());

        ctx.el.innerHTML =
          '<section class="sec-pad" style="padding-top:32px">' +
            '<div class="container grid grid-12" style="align-items:start">' +
              '<div class="span-5 grid" style="gap:16px">' +
                '<span class="badge badge-blue" style="justify-self:start">Program Kemitraan Terbuka</span>' +
                '<h1 class="page-title">Bangun Rantai Pasok Perikanan yang Berkelanjutan Bersama Kami</h1>' +
                '<p style="color:var(--muted)">' + esc(b.PARTNERSHIP_INFO || '') + '</p>' +
                '<div class="card"><h4 style="margin-bottom:8px">Keunggulan Kemitraan</h4><ul style="margin:0;padding-left:18px;color:var(--muted);display:grid;gap:6px"><li>Suplai konsisten &amp; terukur langsung dari Pulau Mandangin</li><li>Standar mutu rantai dingin 0°C hingga -20°C</li><li>Kontribusi langsung pada kesejahteraan nelayan mitra</li></ul></div>' +
                '<div class="card"><h4 style="margin-bottom:8px">Kontak Resmi Kemitraan</h4><div style="font-size:13.5px;color:var(--muted);display:grid;gap:6px"><div>Email: <strong>' + esc(b.COMPANY_EMAIL || '-') + '</strong></div><div>Telepon/WA: <strong>' + esc(b.COMPANY_PHONE || '-') + '</strong></div><div>Alamat: ' + esc(b.COMPANY_ADDRESS || '-') + '</div></div></div>' +
              '</div>' +
              '<div class="span-7">' +
                '<div class="card">' +
                  '<h2 style="font-size:22px;margin-bottom:6px">Formulir Pengajuan Kemitraan</h2>' +
                  '<p class="page-sub" style="margin-bottom:18px">Lengkapi data usaha Anda. Tim kami akan meninjau permohonan dalam 1–2 hari kerja.</p>' +
                  '<form id="partner-form" class="grid" style="gap:14px">' +
                    '<div class="hp-trap" aria-hidden="true"><label>Website Perusahaan<input type="text" name="website_hp" tabindex="-1" autocomplete="off"></label></div>' +
                    '<div class="grid grid-2">' +
                      '<div class="form-group"><label class="form-label">Nama Pemohon *</label><input class="form-control" name="namaPemohon" required placeholder="Contoh: Budi Santoso"></div>' +
                      '<div class="form-group"><label class="form-label">Nama Perusahaan / Usaha *</label><input class="form-control" name="perusahaan" required placeholder="Contoh: PT Samudera Nusantara"></div>' +
                    '</div>' +
                    '<div class="grid grid-2">' +
                      '<div class="form-group"><label class="form-label">Email *</label><input type="email" class="form-control" name="email" required placeholder="nama@perusahaan.co.id"></div>' +
                      '<div class="form-group"><label class="form-label">Nomor Kontak / WhatsApp *</label><input class="form-control" name="kontak" required placeholder="0812xxxxxxxx"></div>' +
                    '</div>' +
                    '<div class="form-group"><label class="form-label">Jenis Kerja Sama *</label><select class="form-control" name="jenisKerjaSama" required><option value="">Pilih jenis kerja sama</option><option value="Distributor">Distributor Hasil Laut</option><option value="Mitra Bisnis">Mitra Industri / Horeca</option><option value="Eksportir">Eksportir Komoditas</option><option value="Investor">Investasi Armada &amp; Cold Chain</option><option value="Lainnya">Lainnya</option></select></div>' +
                    '<div class="form-group"><label class="form-label">Pesan / Rencana Kerja Sama *</label><textarea class="form-control" name="pesan" required placeholder="Jelaskan kebutuhan komoditas, estimasi volume, dan jadwal pengiriman..."></textarea></div>' +
                    '<div class="form-group"><label class="form-label">Dokumen Pendukung (Opsional — PDF/Foto maks 3MB)</label><input type="file" id="partner-doc" class="form-control" accept="image/*,application/pdf"></div>' +
                    '<div id="partner-msg" class="hidden"></div>' +
                    '<button type="submit" class="btn btn-primary" id="partner-submit">Kirim Permohonan Kemitraan ' + w.ico('arrowR', 16) + '</button>' +
                  '</form>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</section>';

        var form = ctx.el.querySelector('#partner-form');
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var btn = ctx.el.querySelector('#partner-submit');
          var msgEl = ctx.el.querySelector('#partner-msg');
          btn.disabled = true;
          btn.textContent = 'Mengirim...';
          var fd = new FormData(form);
          var fileInput = ctx.el.querySelector('#partner-doc');
          var file = fileInput.files && fileInput.files[0];

          Promise.resolve(file ? K.UI.compressImage(file) : null).then(function (docFile) {
            return K.T('public.partnershipSubmit', {
              namaPemohon: fd.get('namaPemohon'),
              perusahaan: fd.get('perusahaan'),
              email: fd.get('email'),
              kontak: fd.get('kontak'),
              jenisKerjaSama: fd.get('jenisKerjaSama'),
              pesan: fd.get('pesan'),
              website_hp: fd.get('website_hp'),
              dokumenFile: docFile,
              _openedAt: openedAt,
              _fp: fp
            }, { lengkap: true });
          }).then(function (res) {
            form.reset();
            openedAt = Date.now();
            msgEl.className = 'badge badge-green';
            msgEl.style.padding = '12px 14px';
            msgEl.style.borderRadius = '10px';
            msgEl.textContent = res.message || 'Permohonan berhasil dikirim!';
            K.UI.toast(msgEl.textContent, 'ok');
          }).catch(function (err) {
            msgEl.className = 'badge badge-red';
            msgEl.style.padding = '12px 14px';
            msgEl.style.borderRadius = '10px';
            msgEl.textContent = err.message || 'Gagal mengirim permohonan.';
            K.UI.toast(msgEl.textContent, 'err');
          }).finally(function () {
            btn.disabled = false;
            btn.innerHTML = 'Kirim Permohonan Kemitraan ' + w.ico('arrowR', 16);
          });
        });
      });
    }
  });
})(window);
