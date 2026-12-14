/* publikasi.js — Manajemen Kemitraan (Internal) & Manajemen Konten Website (Terintegrasi). */
(function (w) {
  'use strict';
  var K = w.KNMP;
  var esc = K.esc;

  function partnerBadge(s) {
    if (s === 'Disetujui') return '<span class="badge badge-green">Disetujui</span>';
    if (s === 'Ditolak') return '<span class="badge badge-red">Ditolak</span>';
    if (s === 'Sedang Ditinjau') return '<span class="badge badge-amber">Sedang Ditinjau</span>';
    return '<span class="badge badge-blue">Baru</span>';
  }

  /* ---------- 1. MANAJEMEN KEMITRAAN */
  K.Router.daftar('kemitraan-internal', {
    publik: false,
    judul: 'Manajemen Kemitraan',
    muat: function () { return [['partnership.list', {}]]; },
    render: function (ctx) {
      return K.Q('partnership.list', {}).then(function (rows) {
        if (ctx.basi()) return;
        rows = rows || [];
        var st = ctx.state; st.filter = st.filter || 'Semua'; st.q = st.q || '';

        var cBaru = rows.filter(function (x) { return x.status === 'Baru'; }).length;
        var cTinjau = rows.filter(function (x) { return x.status === 'Sedang Ditinjau'; }).length;
        var cSetuju = rows.filter(function (x) { return x.status === 'Disetujui'; }).length;

        ctx.el.innerHTML =
          '<div class="page-head"><div><h1 class="page-title">Manajemen Kemitraan</h1><p class="page-sub">Tinjau permohonan kemitraan dari website publik, dokumen pendukung, dan status tindak lanjut.</p></div>' +
          '<button type="button" class="btn btn-primary" id="btn-pt-add">' + w.ico('plus', 16) + ' Tambah Mitra Manual</button></div>' +
          '<div class="grid grid-4" style="margin-bottom:16px">' +
            '<div class="card card-sm kpi-card violet"><div><div class="kpi-lbl">Total Permohonan</div><div class="kpi-val tnum">' + rows.length + '</div></div></div>' +
            '<div class="card card-sm kpi-card"><div><div class="kpi-lbl">Baru</div><div class="kpi-val tnum">' + cBaru + '</div></div></div>' +
            '<div class="card card-sm kpi-card amber"><div><div class="kpi-lbl">Sedang Ditinjau</div><div class="kpi-val tnum">' + cTinjau + '</div></div></div>' +
            '<div class="card card-sm kpi-card emerald"><div><div class="kpi-lbl">Disetujui</div><div class="kpi-val tnum">' + cSetuju + '</div></div></div>' +
          '</div>' +
          '<div class="card card-sm" style="margin-bottom:16px;display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center">' +
            '<input type="search" id="pt-q" class="form-control" style="max-width:300px" placeholder="Cari perusahaan, pemohon, kontak..." value="' + esc(st.q) + '">' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px" id="pt-tabs">' +
              ['Semua', 'Baru', 'Sedang Ditinjau', 'Disetujui', 'Ditolak'].map(function (f) {
                return '<button type="button" class="tab-btn ' + (st.filter === f ? 'active' : '') + '" data-f="' + f + '">' + f + '</button>';
              }).join('') +
            '</div>' +
          '</div><div id="pt-mount"></div>';

        function paint() {
          var q = (st.q || '').toLowerCase();
          var list = rows.filter(function (r) {
            if (st.filter !== 'Semua' && r.status !== st.filter) return false;
            if (q && (r.perusahaan + ' ' + r.namaPemohon + ' ' + r.kontak + ' ' + r.jenisKerjaSama).toLowerCase().indexOf(q) === -1) return false;
            return true;
          });
          var mount = ctx.el.querySelector('#pt-mount');
          if (!list.length) { mount.innerHTML = '<div class="card" style="text-align:center;color:var(--muted)">Tidak ada permohonan kemitraan ditemukan.</div>'; return; }
          mount.innerHTML = '<div class="table-wrap desktop-table"><table class="data-table"><thead><tr><th>Pemohon / Perusahaan</th><th>Kontak</th><th>Jenis Kerja Sama</th><th>Tanggal</th><th>Status</th><th>Catatan Admin</th><th style="text-align:right">Tinjauan</th></tr></thead><tbody>' +
            list.map(function (r) {
              return '<tr><td><strong>' + esc(r.perusahaan || r.namaPemohon) + '</strong><div style="font-size:12px;color:var(--muted)">' + esc(r.namaPemohon) + '</div></td><td><div>' + esc(r.kontak) + '</div><div style="font-size:12px;color:var(--muted)">' + esc(r.email) + '</div></td><td>' + esc(r.jenisKerjaSama) + '</td><td class="tnum">' + K.fmtDate(r.submittedAt) + '</td><td>' + partnerBadge(r.status) + '</td><td style="max-width:200px">' + esc(r.catatanAdmin || '-') + '</td><td style="text-align:right"><button type="button" class="btn btn-outline btn-sm btn-pt-edit" data-id="' + esc(r.id) + '">Tinjau</button></td></tr>';
            }).join('') + '</tbody></table></div>' +
            '<div class="mobile-cards">' + list.map(function (r) {
              return '<div class="card card-sm" style="display:grid;gap:6px"><div style="display:flex;justify-content:space-between"><strong>' + esc(r.perusahaan) + '</strong>' + partnerBadge(r.status) + '</div><div style="font-size:12.5px;color:var(--muted)">' + esc(r.namaPemohon) + ' · ' + esc(r.kontak) + '</div><p>' + esc(r.pesan) + '</p><button type="button" class="btn btn-outline btn-sm btn-pt-edit" data-id="' + esc(r.id) + '">Tinjau Permohonan</button></div>';
            }).join('') + '</div>';
        }

        function openReview(item) {
          var isNew = !item;
          var x = item || { status: 'Baru', jenisKerjaSama: 'Distributor' };
          var body = '<form id="pt-form" class="grid" style="gap:12px">' +
            (isNew ? (
              '<div class="grid grid-2"><div class="form-group"><label class="form-label">Nama Pemohon *</label><input class="form-control" name="namaPemohon" required></div><div class="form-group"><label class="form-label">Perusahaan *</label><input class="form-control" name="perusahaan" required></div></div>' +
              '<div class="grid grid-2"><div class="form-group"><label class="form-label">Email *</label><input type="email" class="form-control" name="email" required></div><div class="form-group"><label class="form-label">Kontak / WA *</label><input class="form-control" name="kontak" required></div></div>' +
              '<div class="form-group"><label class="form-label">Jenis Kerja Sama</label><select class="form-control" name="jenisKerjaSama"><option value="Distributor">Distributor</option><option value="Mitra Bisnis">Mitra Bisnis</option><option value="Eksportir">Eksportir</option><option value="Investor">Investor</option></select></div>' +
              '<div class="form-group"><label class="form-label">Pesan / Rencana</label><textarea class="form-control" name="pesan"></textarea></div>'
            ) : (
              '<div style="background:var(--surface-low);padding:12px;border-radius:10px;display:grid;gap:4px"><strong>' + esc(x.perusahaan) + ' (' + esc(x.namaPemohon) + ')</strong><div style="font-size:13px;color:var(--muted)">' + esc(x.email) + ' · ' + esc(x.kontak) + ' · ' + esc(x.jenisKerjaSama) + '</div><p style="margin-top:6px">' + esc(x.pesan) + '</p></div>'
            )) +
            '<div class="form-group"><label class="form-label">Status Tindak Lanjut</label><select class="form-control" name="status">' +
              ['Baru', 'Sedang Ditinjau', 'Disetujui', 'Ditolak'].map(function (s) { return '<option value="' + s + '"' + (x.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
            '</select></div>' +
            '<div class="form-group"><label class="form-label">Catatan Tindak Lanjut Internal</label><textarea class="form-control" name="catatanAdmin" placeholder="Catatan evaluasi tim...">' + esc(x.catatanAdmin || '') + '</textarea></div>' +
          '</form>';
          var dlg = K.UI.modal(isNew ? 'Tambah Mitra' : 'Detail & Tinjauan Kemitraan', body, '<button type="button" class="btn btn-outline" id="pt-cancel">Tutup</button><button type="submit" form="pt-form" class="btn btn-primary">Simpan</button>');
          dlg.body.closest('.modal-box').querySelector('#pt-cancel').onclick = dlg.close;
          dlg.body.querySelector('#pt-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            K.T('partnership.save', {
              id: isNew ? '' : x.id,
              namaPemohon: fd.get('namaPemohon'), perusahaan: fd.get('perusahaan'),
              email: fd.get('email'), kontak: fd.get('kontak'),
              jenisKerjaSama: fd.get('jenisKerjaSama'), pesan: fd.get('pesan'),
              status: fd.get('status'), catatanAdmin: fd.get('catatanAdmin')
            }, { sesudah: [['partnership.list', {}], ['dash.summary', {}]] }).then(function () {
              dlg.close(); K.UI.toast('Data kemitraan disimpan.', 'ok'); K.Router.muatUlang();
            }).catch(function (err) { K.UI.toast(err.message, 'err'); });
          });
        }

        paint();
        ctx.el.querySelector('#pt-q').addEventListener('input', function (e) { st.q = e.target.value; paint(); });
        ctx.el.querySelector('#pt-tabs').addEventListener('click', function (e) {
          var b = e.target.closest('button[data-f]'); if (!b) return;
          st.filter = b.getAttribute('data-f');
          ctx.el.querySelectorAll('#pt-tabs .tab-btn').forEach(function (t) { t.classList.toggle('active', t === b); });
          paint();
        });
        ctx.el.querySelector('#btn-pt-add').onclick = function () { openReview(null); };
        ctx.el.addEventListener('click', function (e) {
          var b = e.target.closest('.btn-pt-edit'); if (!b) return;
          openReview(rows.find(function (r) { return r.id === b.getAttribute('data-id'); }));
        });
      });
    }
  });

  /* ---------- 2. MANAJEMEN KONTEN WEBSITE */
  K.Router.daftar('konten', {
    publik: false,
    judul: 'Manajemen Konten Website',
    muat: function () { return [['content.list', {}], ['fish.list', {}]]; },
    render: function (ctx) {
      return Promise.all([K.Q('content.list', {}), K.Q('fish.list', {})]).then(function (res) {
        if (ctx.basi()) return;
        var d = res[0] || {}, fish = res[1] || [];
        var st = ctx.state; st.tab = st.tab || 'WebsiteContent';

        ctx.el.innerHTML =
          '<div class="page-head"><div><h1 class="page-title">Manajemen Konten Website</h1><p class="page-sub">Kelola profil, visi misi, berita/pengumuman, foto kegiatan, serta visibilitas katalog publik.</p></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap"><a href="#/beranda" target="_blank" class="btn btn-outline">' + w.ico('eye', 16) + ' Pratinjau Website</a><button type="button" class="btn btn-primary" id="btn-cnt-add">' + w.ico('plus', 16) + ' Tambah Konten / Berita</button></div></div>' +
          '<div class="tabs" style="margin-bottom:16px" id="cnt-tabs">' +
            '<button type="button" class="tab-btn ' + (st.tab === 'WebsiteContent' ? 'active' : '') + '" data-t="WebsiteContent">Profil &amp; Visi Misi (' + (d.contents || []).length + ')</button>' +
            '<button type="button" class="tab-btn ' + (st.tab === 'Announcements' ? 'active' : '') + '" data-t="Announcements">Berita &amp; Pengumuman (' + (d.announcements || []).length + ')</button>' +
            '<button type="button" class="tab-btn ' + (st.tab === 'Activities' ? 'active' : '') + '" data-t="Activities">Foto Kegiatan (' + (d.activities || []).length + ')</button>' +
            '<button type="button" class="tab-btn ' + (st.tab === 'Katalog' ? 'active' : '') + '" data-t="Katalog">Katalog Ikan Publik (' + fish.length + ')</button>' +
          '</div><div id="cnt-mount"></div>';

        function badge(s) {
          if (s === 'Published') return '<span class="badge badge-green">Published</span>';
          if (s === 'Menunggu Persetujuan') return '<span class="badge badge-amber">Menunggu Persetujuan</span>';
          return '<span class="badge badge-blue">Draft</span>';
        }

        function paint() {
          var mount = ctx.el.querySelector('#cnt-mount');
          if (st.tab === 'Katalog') {
            mount.innerHTML = '<div class="table-wrap"><table class="data-table"><thead><tr><th>Ikan</th><th>Stok</th><th>Status Publikasi</th><th style="text-align:right">Ubah Status</th></tr></thead><tbody>' +
              fish.map(function (f) {
                return '<tr><td><strong>' + esc(f.namaIkan) + '</strong><div style="font-size:12px;color:var(--muted)">' + esc(f.fishId) + '</div></td><td class="tnum">' + K.fmtNum(f.berat) + '</td><td>' + badge(f.publicationStatus) + '</td><td style="text-align:right">' +
                  (K.Sesi.canPublish() ? '<select class="form-control sel-pub-fish" data-id="' + esc(f.id) + '" style="width:auto;display:inline-block;min-height:34px;padding:4px 8px">' + ['Draft', 'Menunggu Persetujuan', 'Published'].map(function (s) { return '<option value="' + s + '"' + (f.publicationStatus === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' : '<span style="font-size:12px;color:var(--muted)">Khusus Publish Master Admin</span>') +
                '</td></tr>';
              }).join('') + '</tbody></table></div>';
            return;
          }
          if (st.tab === 'Activities') {
            var acts = d.activities || [];
            mount.innerHTML = '<div class="card card-sm" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center"><span>Kegiatan dikelola dari satu sumber data dengan modul Kegiatan Perusahaan.</span><a href="#/kegiatan-internal" class="btn btn-outline btn-sm">Buka Modul Kegiatan →</a></div>' +
              '<div class="table-wrap"><table class="data-table"><thead><tr><th>Judul Kegiatan</th><th>Tanggal</th><th>Status</th></tr></thead><tbody>' +
              acts.map(function (a) { return '<tr><td><strong>' + esc(a.judul) + '</strong><div style="font-size:12px;color:var(--muted)">' + esc(a.lokasi) + '</div></td><td class="tnum">' + K.fmtDate(a.tanggal) + '</td><td>' + badge(a.publicationStatus) + '</td></tr>'; }).join('') +
              '</tbody></table></div>';
            return;
          }
          var list = st.tab === 'Announcements' ? (d.announcements || []) : (d.contents || []);
          mount.innerHTML = '<div class="table-wrap"><table class="data-table"><thead><tr><th>Judul</th><th>Kategori</th><th>Status</th><th>Diperbarui</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
            list.map(function (c) {
              return '<tr><td><strong>' + esc(c.title || c.judul) + '</strong><div style="font-size:12px;color:var(--muted)">' + esc((c.body || c.isi || '').slice(0, 80)) + '</div></td><td>' + esc(c.kategori || '-') + '</td><td>' + badge(c.status) + '</td><td class="tnum">' + K.fmtDate(c.updatedAt) + '</td><td style="text-align:right"><button type="button" class="btn btn-outline btn-sm btn-cedit" data-id="' + esc(c.id) + '" data-type="' + st.tab + '">Edit</button></td></tr>';
            }).join('') + '</tbody></table></div>';
        }

        function openForm(item, type) {
          var isAnn = type === 'Announcements';
          var x = item || { status: 'Draft', kategori: isAnn ? 'Berita & Pengumuman' : 'Hero & Profil', tanggal: new Date().toISOString().slice(0, 10) };
          var body = '<form id="cnt-form" class="grid" style="gap:12px">' +
            '<div class="grid grid-2">' +
              '<div class="form-group"><label class="form-label">Tipe Konten</label><select class="form-control" name="contentType"' + (item ? ' disabled' : '') + '><option value="WebsiteContent"' + (!isAnn ? ' selected' : '') + '>Profil / Visi Misi / Halaman</option><option value="Announcements"' + (isAnn ? ' selected' : '') + '>Berita &amp; Pengumuman</option></select></div>' +
              '<div class="form-group"><label class="form-label">Kategori</label><input class="form-control" name="kategori" value="' + esc(x.kategori || '') + '"></div>' +
            '</div>' +
            '<div class="form-group"><label class="form-label">Judul *</label><input class="form-control" name="title" value="' + esc(x.title || x.judul || '') + '" required></div>' +
            '<div class="grid grid-2">' +
              '<div class="form-group"><label class="form-label">Status Publikasi</label><select class="form-control" name="status"><option value="Draft"' + (x.status === 'Draft' ? ' selected' : '') + '>Draft</option><option value="Menunggu Persetujuan"' + (x.status === 'Menunggu Persetujuan' ? ' selected' : '') + '>Menunggu Persetujuan</option>' + (K.Sesi.canPublish() ? '<option value="Published"' + (x.status === 'Published' ? ' selected' : '') + '>Published</option>' : '') + '</select></div>' +
              '<div class="form-group"><label class="form-label">Media / Foto (Opsional)</label><input type="file" id="cnt-photo" class="form-control" accept="image/*"></div>' +
            '</div>' +
            '<div class="form-group"><label class="form-label">Isi Konten *</label><textarea class="form-control" name="body" required>' + esc(x.body || x.isi || '') + '</textarea></div>' +
          '</form>';
          var dlg = K.UI.modal(item ? 'Edit Konten Website' : 'Tambah Konten / Berita', body, '<button type="button" class="btn btn-outline" id="cnt-cancel">Batal</button><button type="submit" form="cnt-form" class="btn btn-primary">Simpan</button>');
          dlg.body.closest('.modal-box').querySelector('#cnt-cancel').onclick = dlg.close;
          dlg.body.querySelector('#cnt-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var f = dlg.body.querySelector('#cnt-photo').files[0];
            Promise.resolve(f ? K.UI.compressImage(f) : null).then(function (photoFile) {
              return K.T('content.save', {
                id: item ? x.id : '', contentType: item ? type : fd.get('contentType'),
                sectionKey: x.sectionKey || '', kategori: fd.get('kategori'),
                title: fd.get('title'), body: fd.get('body'), status: fd.get('status'), photoFile: photoFile
              }, { sesudah: [['content.list', {}], ['public.bootstrap', {}]] });
            }).then(function () { dlg.close(); K.UI.toast('Konten disimpan.', 'ok'); K.Router.muatUlang(); })
              .catch(function (err) { K.UI.toast(err.message, 'err'); });
          });
        }

        paint();
        ctx.el.querySelector('#cnt-tabs').addEventListener('click', function (e) {
          var b = e.target.closest('button[data-t]'); if (!b) return;
          st.tab = b.getAttribute('data-t');
          ctx.el.querySelectorAll('#cnt-tabs .tab-btn').forEach(function (t) { t.classList.toggle('active', t === b); });
          paint();
        });
        ctx.el.querySelector('#btn-cnt-add').onclick = function () { openForm(null, st.tab === 'Announcements' ? 'Announcements' : 'WebsiteContent'); };
        ctx.el.addEventListener('change', function (e) {
          var sel = e.target.closest('.sel-pub-fish'); if (!sel) return;
          K.T('fish.setStatus', { id: sel.getAttribute('data-id'), publicationStatus: sel.value }, { sesudah: [['fish.list', {}], ['public.bootstrap', {}]] })
            .then(function () { K.UI.toast('Status publikasi & izin Drive diperbarui.', 'ok'); K.Router.muatUlang(); })
            .catch(function (err) { K.UI.toast(err.message, 'err'); });
        });
        ctx.el.addEventListener('click', function (e) {
          var b = e.target.closest('.btn-cedit'); if (!b) return;
          var tp = b.getAttribute('data-type');
          var arr = tp === 'Announcements' ? d.announcements : d.contents;
          openForm(arr.find(function (x) { return x.id === b.getAttribute('data-id'); }), tp);
        });
      });
    }
  });
})(window);
