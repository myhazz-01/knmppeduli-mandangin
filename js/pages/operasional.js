/* operasional.js — Modul Operasional: Data Ikan & Stok, Monitoring Kondisi Ikan, Produksi, Panen, Kegiatan Perusahaan (+ Cetak/PDF). */
(function (w) {
  'use strict';
  var K = w.KNMP;
  var esc = K.esc;

  function makeMap(arr, k1) {
    var m = {};
    (arr || []).forEach(function (x) {
      if (x.id) m[x.id] = x;
      if (k1 && x[k1]) m[x[k1]] = x;
    });
    return m;
  }

  function pubBadge(s) {
    if (s === 'Published') return '<span class="badge badge-green">Published</span>';
    if (s === 'Menunggu Persetujuan') return '<span class="badge badge-amber">Menunggu Persetujuan</span>';
    return '<span class="badge badge-blue">Draft</span>';
  }

  function condBadge(s) {
    var low = String(s || '').toLowerCase();
    if (low.indexOf('kritis') > -1 || low.indexOf('mati') > -1) return '<span class="badge badge-red">' + esc(s) + '</span>';
    if (low.indexOf('perhatian') > -1 || low.indexOf('pantau') > -1) return '<span class="badge badge-amber">' + esc(s) + '</span>';
    return '<span class="badge badge-green">' + esc(s) + '</span>';
  }

  function thumbHtml(fileId, isPub) {
    if (!fileId) return '<div class="thumb-img" style="display:grid;place-items:center;color:var(--muted)">' + w.ico('fish', 18) + '</div>';
    return '<img class="thumb-img" data-drive-id="' + esc(fileId) + '" data-public="' + (isPub ? '1' : '0') + '" alt="Foto">';
  }

  /* ---------- 1. DATA IKAN & STOK */
  K.Router.daftar('ikan', {
    publik: false,
    judul: 'Data Ikan & Stok',
    muat: function () { return [['fish.list', {}], ['master.all', {}]]; },
    render: function (ctx) {
      return Promise.all([K.Q('fish.list', {}), K.Q('master.all', {})]).then(function (res) {
        if (ctx.basi()) return;
        var rows = res[0] || [];
        var m = res[1] || {};
        var spMap = makeMap(m.species, 'speciesId');
        var uMap = makeMap(m.units, 'unitId');
        var lMap = makeMap(m.locations, 'locationId');
        var cMap = makeMap(m.conditions, 'conditionId');
        var hMap = makeMap(m.handlings, 'handlingId');
        var showVal = K.Sesi.showValueRp();
        var st = ctx.state;
        st.q = st.q || ''; st.sp = st.sp || ''; st.loc = st.loc || ''; st.cond = st.cond || '';

        var totEkor = 0, totBerat = 0, totVal = 0;
        rows.forEach(function (r) { totEkor += Number(r.jumlah || 0); totBerat += Number(r.berat || 0); totVal += Number(r.nilaiEstimasi || 0); });

        ctx.el.innerHTML =
          '<div class="page-head">' +
            '<div><h1 class="page-title">Data Ikan &amp; Stok</h1><p class="page-sub">Kelola pencatatan penerimaan ikan, berat, satuan, lokasi, kondisi, jenis penanganan, dan status publikasi.</p></div>' +
            '<div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn btn-outline" id="btn-fish-print">' + w.ico('print', 16) + ' Cetak / PDF</button>' +
              '<button type="button" class="btn btn-outline" id="btn-fish-exp">' + w.ico('download', 16) + ' Ekspor Excel</button>' +
              '<button type="button" class="btn btn-primary" id="btn-fish-add">' + w.ico('plus', 16) + ' Tambah Data Ikan</button>' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-4" style="margin-bottom:18px">' +
            '<div class="card card-sm kpi-card"><div><div class="kpi-lbl">Total Batch</div><div class="kpi-val tnum">' + rows.length + '</div></div><div class="kpi-ico">' + w.ico('inventory', 20) + '</div></div>' +
            '<div class="card card-sm kpi-card teal"><div><div class="kpi-lbl">Total Jumlah</div><div class="kpi-val tnum">' + K.fmtNum(totEkor) + ' Ekor</div></div><div class="kpi-ico">' + w.ico('fish', 20) + '</div></div>' +
            '<div class="card card-sm kpi-card emerald"><div><div class="kpi-lbl">Total Berat</div><div class="kpi-val tnum">' + K.fmtNum(totBerat) + '</div></div><div class="kpi-ico">' + w.ico('assessment', 20) + '</div></div>' +
            (showVal ? '<div class="card card-sm kpi-card violet"><div><div class="kpi-lbl">Estimasi Nilai</div><div class="kpi-val tnum" style="font-size:20px">' + K.fmtRp(totVal) + '</div></div><div class="kpi-ico">' + w.ico('handshake', 20) + '</div></div>' : '') +
          '</div>' +
          '<div class="card card-sm no-print" style="margin-bottom:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">' +
            '<input type="search" id="f-q" class="form-control" placeholder="Cari spesies, lokasi, catatan..." value="' + esc(st.q) + '">' +
            '<select id="f-sp" class="form-control"><option value="">Semua Spesies</option>' + (m.species || []).filter(function (x) { return x.active !== 'false'; }).map(function (s) { return '<option value="' + esc(s.speciesId) + '"' + (st.sp === s.speciesId ? ' selected' : '') + '>' + esc(s.nama) + '</option>'; }).join('') + '</select>' +
            '<select id="f-loc" class="form-control"><option value="">Semua Lokasi</option>' + (m.locations || []).filter(function (x) { return x.active !== 'false'; }).map(function (l) { return '<option value="' + esc(l.locationId) + '"' + (st.loc === l.locationId ? ' selected' : '') + '>' + esc(l.namaLokasi) + '</option>'; }).join('') + '</select>' +
            '<select id="f-cond" class="form-control"><option value="">Semua Kondisi</option>' + (m.conditions || []).filter(function (x) { return x.active !== 'false'; }).map(function (c) { return '<option value="' + esc(c.conditionId) + '"' + (st.cond === c.conditionId ? ' selected' : '') + '>' + esc(c.namaKondisi) + '</option>'; }).join('') + '</select>' +
          '</div>' +
          '<div id="fish-list-mount"></div>';

        function paint() {
          var q = (st.q || '').toLowerCase();
          var list = rows.filter(function (r) {
            if (st.sp && r.speciesId !== st.sp) return false;
            if (st.loc && r.lokasiId !== st.loc) return false;
            if (st.cond && r.kondisiId !== st.cond) return false;
            if (q && (r.namaIkan + ' ' + r.catatan + ' ' + r.fishId).toLowerCase().indexOf(q) === -1) return false;
            return true;
          });
          var mount = ctx.el.querySelector('#fish-list-mount');
          if (!list.length) {
            mount.innerHTML = '<div class="card" style="text-align:center;padding:36px;color:var(--muted)">Belum ada data ikan yang sesuai filter.</div>';
            return;
          }
          var trs = list.map(function (r) {
            var sp = spMap[r.speciesId] || {};
            var u = uMap[r.unitId] || {};
            var l = lMap[r.lokasiId] || {};
            var c = cMap[r.kondisiId] || {};
            var h = hMap[r.handlingTypeId] || {};
            return '<tr>' +
              '<td>' + thumbHtml(r.photoFileId, r.publicationStatus === 'Published') + '</td>' +
              '<td><strong>' + esc(r.namaIkan || sp.nama) + '</strong><div style="font-size:12px;color:var(--muted)">' + esc(r.fishId) + (h.namaPenanganan ? ' · ' + esc(h.namaPenanganan) : '') + '</div></td>' +
              '<td class="tnum">' + K.fmtDate(r.tanggalCatat) + '</td>' +
              '<td class="tnum" style="text-align:right">' + K.fmtNum(r.jumlah) + '</td>' +
              '<td class="tnum" style="text-align:right"><strong>' + K.fmtNum(r.berat) + '</strong> ' + esc(u.simbol || 'kg') + '</td>' +
              (showVal ? '<td class="tnum" style="text-align:right">' + (r.nilaiEstimasi ? K.fmtRp(r.nilaiEstimasi) : '-') + '</td>' : '') +
              '<td>' + esc(l.namaLokasi || r.lokasiId || '-') + '</td>' +
              '<td>' + condBadge(c.namaKondisi || r.kondisiId || '-') + '</td>' +
              '<td>' + pubBadge(r.publicationStatus) + '</td>' +
              '<td class="no-print" style="text-align:right;white-space:nowrap"><button type="button" class="btn btn-outline btn-sm btn-edit" data-id="' + esc(r.id) + '">' + w.ico('edit', 14) + ' Edit</button></td>' +
            '</tr>';
          }).join('');

          var cards = list.map(function (r) {
            var u = uMap[r.unitId] || {};
            var l = lMap[r.lokasiId] || {};
            var c = cMap[r.kondisiId] || {};
            return '<div class="card card-sm" style="display:grid;gap:8px">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px">' +
                '<div style="display:flex;align-items:center;gap:10px">' + thumbHtml(r.photoFileId, r.publicationStatus === 'Published') + '<div><strong>' + esc(r.namaIkan) + '</strong><div style="font-size:12px;color:var(--muted)">' + esc(r.fishId) + ' · ' + K.fmtDate(r.tanggalCatat) + '</div></div></div>' +
                pubBadge(r.publicationStatus) +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;font-size:13px"><span>' + K.fmtNum(r.jumlah) + ' ekor · <strong>' + K.fmtNum(r.berat) + ' ' + esc(u.simbol || 'kg') + '</strong></span><span>' + esc(l.namaLokasi || '-') + '</span></div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center">' + condBadge(c.namaKondisi || '-') + '<button type="button" class="btn btn-outline btn-sm btn-edit no-print" data-id="' + esc(r.id) + '">Edit</button></div>' +
            '</div>';
          }).join('');

          mount.innerHTML =
            '<div class="table-wrap desktop-table"><table class="data-table"><thead><tr><th>Foto</th><th>Spesies &amp; Penanganan</th><th>Tanggal</th><th style="text-align:right">Jumlah</th><th style="text-align:right">Berat</th>' + (showVal ? '<th style="text-align:right">Nilai (Rp)</th>' : '') + '<th>Lokasi</th><th>Kondisi</th><th>Publikasi</th><th class="no-print" style="text-align:right">Aksi</th></tr></thead><tbody>' + trs + '</tbody></table></div>' +
            '<div class="mobile-cards">' + cards + '</div>';
          K.UI.hydrateDriveImages(mount);
        }

        function openForm(item) {
          var isEdit = !!item;
          var x = item || { tanggalCatat: new Date().toISOString().slice(0, 10), publicationStatus: 'Draft' };
          var body =
            '<form id="fish-form" class="grid" style="gap:12px">' +
              '<div class="grid grid-2">' +
                '<div class="form-group"><label class="form-label">Spesies Ikan *</label><select class="form-control" name="speciesId" id="ff-sp" required><option value="">Pilih Spesies</option>' + (m.species || []).filter(function (s) { return s.active !== 'false'; }).map(function (s) { return '<option value="' + esc(s.speciesId) + '" data-harga="' + esc(s.hargaReferensi || 0) + '"' + (x.speciesId === s.speciesId ? ' selected' : '') + '>' + esc(s.nama) + '</option>'; }).join('') + '</select></div>' +
                '<div class="form-group"><label class="form-label">Tanggal Catat *</label><input type="date" class="form-control" name="tanggalCatat" value="' + esc(String(x.tanggalCatat || '').slice(0, 10)) + '" required></div>' +
              '</div>' +
              '<div class="grid grid-3">' +
                '<div class="form-group"><label class="form-label">Jumlah (ekor)</label><input type="number" step="any" class="form-control" name="jumlah" value="' + esc(x.jumlah || 0) + '"></div>' +
                '<div class="form-group"><label class="form-label">Berat *</label><input type="number" step="any" class="form-control" name="berat" id="ff-berat" value="' + esc(x.berat || '') + '" required></div>' +
                '<div class="form-group"><label class="form-label">Satuan *</label><select class="form-control" name="unitId" required>' + (m.units || []).filter(function (u) { return u.active !== 'false'; }).map(function (u) { return '<option value="' + esc(u.unitId) + '"' + (x.unitId === u.unitId ? ' selected' : '') + '>' + esc(u.namaSatuan) + ' (' + esc(u.simbol) + ')</option>'; }).join('') + '</select></div>' +
              '</div>' +
              '<div class="grid grid-3">' +
                '<div class="form-group"><label class="form-label">Lokasi *</label><select class="form-control" name="lokasiId" required>' + (m.locations || []).filter(function (l) { return l.active !== 'false'; }).map(function (l) { return '<option value="' + esc(l.locationId) + '"' + (x.lokasiId === l.locationId ? ' selected' : '') + '>' + esc(l.namaLokasi) + '</option>'; }).join('') + '</select></div>' +
                '<div class="form-group"><label class="form-label">Kondisi Ikan *</label><select class="form-control" name="kondisiId" required>' + (m.conditions || []).filter(function (c) { return c.active !== 'false'; }).map(function (c) { return '<option value="' + esc(c.conditionId) + '"' + (x.kondisiId === c.conditionId ? ' selected' : '') + '>' + esc(c.namaKondisi) + '</option>'; }).join('') + '</select></div>' +
                '<div class="form-group"><label class="form-label">Jenis Penanganan</label><select class="form-control" name="handlingTypeId"><option value="">Pilih Penanganan</option>' + (m.handlings || []).filter(function (h) { return h.active !== 'false'; }).map(function (h) { return '<option value="' + esc(h.handlingId) + '"' + (x.handlingTypeId === h.handlingId ? ' selected' : '') + '>' + esc(h.namaPenanganan) + '</option>'; }).join('') + '</select></div>' +
              '</div>' +
              (showVal ? (
                '<div class="grid grid-2">' +
                  '<div class="form-group"><label class="form-label">Harga Satuan (Rp - Opsional)</label><input type="number" class="form-control" name="hargaSatuan" id="ff-harga" value="' + esc(x.hargaSatuan || '') + '" placeholder="Otomatis dari referensi spesies jika kosong"></div>' +
                  '<div class="form-group"><label class="form-label">Nilai Estimasi (Rp - Opsional)</label><input type="number" class="form-control" name="nilaiEstimasi" id="ff-nilai" value="' + esc(x.nilaiEstimasi || '') + '" placeholder="Dihitung otomatis"></div>' +
                '</div>'
              ) : '') +
              '<div class="grid grid-2">' +
                '<div class="form-group"><label class="form-label">Status Publikasi Website</label><select class="form-control" name="publicationStatus"><option value="Draft"' + (x.publicationStatus === 'Draft' ? ' selected' : '') + '>Draft (Internal Saja)</option><option value="Menunggu Persetujuan"' + (x.publicationStatus === 'Menunggu Persetujuan' ? ' selected' : '') + '>Menunggu Persetujuan</option>' + (K.Sesi.canPublish() ? '<option value="Published"' + (x.publicationStatus === 'Published' ? ' selected' : '') + '>Published (Tampil di Website)</option>' : '') + '</select></div>' +
                '<div class="form-group"><label class="form-label">Foto Ikan (Opsional)</label><input type="file" id="ff-photo" class="form-control" accept="image/*"></div>' +
              '</div>' +
              '<div class="form-group"><label class="form-label">Catatan</label><textarea class="form-control" name="catatan" placeholder="Suhu, grade, atau catatan pengiriman...">' + esc(x.catatan || '') + '</textarea></div>' +
            '</form>';
          var foot = '<button type="button" class="btn btn-outline" id="ff-cancel">Batal</button><button type="submit" form="fish-form" class="btn btn-primary" id="ff-save">Simpan Data</button>';
          var dlg = K.UI.modal(isEdit ? 'Edit Data Ikan' : 'Tambah Data Ikan & Stok', body, foot);
          dlg.body.closest('.modal-box').querySelector('#ff-cancel').onclick = dlg.close;

          var spSel = dlg.body.querySelector('#ff-sp');
          var hEl = dlg.body.querySelector('#ff-harga');
          var bEl = dlg.body.querySelector('#ff-berat');
          var nEl = dlg.body.querySelector('#ff-nilai');
          if (spSel && hEl) {
            spSel.addEventListener('change', function () {
              var opt = spSel.options[spSel.selectedIndex];
              if (opt && opt.dataset.harga && !hEl.value) hEl.value = opt.dataset.harga;
              if (nEl && bEl && hEl.value) nEl.value = Math.round(Number(bEl.value || 0) * Number(hEl.value || 0));
            });
          }

          dlg.body.querySelector('#fish-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = dlg.body.closest('.modal-box').querySelector('#ff-save');
            btn.disabled = true; btn.textContent = 'Menyimpan...';
            var fd = new FormData(e.target);
            var fIn = dlg.body.querySelector('#ff-photo');
            var file = fIn.files && fIn.files[0];
            Promise.resolve(file ? K.UI.compressImage(file) : null).then(function (photoFile) {
              return K.T('fish.save', {
                id: isEdit ? x.id : '',
                speciesId: fd.get('speciesId'),
                tanggalCatat: fd.get('tanggalCatat'),
                jumlah: fd.get('jumlah'),
                berat: fd.get('berat'),
                unitId: fd.get('unitId'),
                lokasiId: fd.get('lokasiId'),
                kondisiId: fd.get('kondisiId'),
                handlingTypeId: fd.get('handlingTypeId'),
                hargaSatuan: fd.get('hargaSatuan') || '',
                nilaiEstimasi: fd.get('nilaiEstimasi') || '',
                publicationStatus: fd.get('publicationStatus'),
                catatan: fd.get('catatan'),
                photoFile: photoFile
              }, { sesudah: [['fish.list', {}], ['dash.summary', {}]] });
            }).then(function () {
              dlg.close();
              K.UI.toast(isEdit ? 'Data ikan diperbarui.' : 'Data ikan ditambahkan.', 'ok');
              K.Router.muatUlang();
            }).catch(function (err) {
              K.UI.toast(err.message, 'err');
              btn.disabled = false; btn.textContent = 'Simpan Data';
            });
          });
        }

        paint();
        ctx.el.querySelector('#f-q').addEventListener('input', function (e) { st.q = e.target.value; paint(); });
        ctx.el.querySelector('#f-sp').addEventListener('change', function (e) { st.sp = e.target.value; paint(); });
        ctx.el.querySelector('#f-loc').addEventListener('change', function (e) { st.loc = e.target.value; paint(); });
        ctx.el.querySelector('#f-cond').addEventListener('change', function (e) { st.cond = e.target.value; paint(); });
        ctx.el.querySelector('#btn-fish-print').onclick = function () { w.print(); };
        ctx.el.querySelector('#btn-fish-add').onclick = function () { openForm(null); };
        ctx.el.querySelector('#btn-fish-exp').onclick = function () {
          var headers = ['ID', 'Spesies', 'Tanggal', 'Jumlah', 'Berat', 'Satuan', 'Lokasi', 'Kondisi', 'Publikasi'];
          if (showVal) headers.push('Nilai (Rp)');
          var dataRows = rows.map(function (r) {
            var u = uMap[r.unitId] || {}, l = lMap[r.lokasiId] || {}, c = cMap[r.kondisiId] || {};
            var arr = [r.fishId, r.namaIkan, r.tanggalCatat, r.jumlah, r.berat, u.simbol || 'kg', l.namaLokasi || r.lokasiId, c.namaKondisi || r.kondisiId, r.publicationStatus];
            if (showVal) arr.push(r.nilaiEstimasi || 0);
            return arr;
          });
          K.UI.exportExcelHtml('data-ikan-stok.xls', 'Data Ikan & Stok — KNMPPEDULI-MANDANGIN', headers, dataRows);
        };
        ctx.el.addEventListener('click', function (e) {
          var btn = e.target.closest('.btn-edit');
          if (!btn) return;
          var item = rows.find(function (r) { return r.id === btn.getAttribute('data-id'); });
          if (item) openForm(item);
        });
      });
    }
  });

  /* ---------- 2. MONITORING KONDISI IKAN */
  K.Router.daftar('kondisi', {
    publik: false,
    judul: 'Monitoring Kondisi Ikan',
    muat: function () { return [['condition.list', {}], ['master.all', {}]]; },
    render: function (ctx) {
      return Promise.all([K.Q('condition.list', {}), K.Q('master.all', {})]).then(function (res) {
        if (ctx.basi()) return;
        var rows = res[0] || [], m = res[1] || {};
        var lMap = makeMap(m.locations, 'locationId');
        var st = ctx.state; st.filter = st.filter || 'ALL';

        var counts = { ALL: rows.length, Baik: 0, 'Perlu Dipantau': 0, Kritis: 0, Selesai: 0 };
        rows.forEach(function (r) { if (counts[r.statusKondisi] !== undefined) counts[r.statusKondisi]++; });

        ctx.el.innerHTML =
          '<div class="page-head"><div><h1 class="page-title">Monitoring Kondisi Ikan</h1><p class="page-sub">Observasi mutu, kesehatan ikan hidup, suhu penyimpanan, dan tindak lanjut.</p></div>' +
          '<div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-outline" id="btn-cnd-print">' + w.ico('print', 16) + ' Cetak / PDF</button><button type="button" class="btn btn-primary" id="btn-cnd-add">' + w.ico('plus', 16) + ' Catat Kondisi</button></div></div>' +
          '<div class="tabs no-print" style="margin-bottom:16px" id="cnd-tabs">' +
            ['ALL', 'Baik', 'Perlu Dipantau', 'Kritis', 'Selesai'].map(function (k) {
              return '<button type="button" class="tab-btn ' + (st.filter === k ? 'active' : '') + '" data-f="' + k + '">' + (k === 'ALL' ? 'Semua' : k) + ' (' + (counts[k] || 0) + ')</button>';
            }).join('') +
          '</div><div id="cnd-mount"></div>';

        function paint() {
          var list = rows.filter(function (r) { return st.filter === 'ALL' || r.statusKondisi === st.filter; });
          var mount = ctx.el.querySelector('#cnd-mount');
          if (!list.length) { mount.innerHTML = '<div class="card" style="text-align:center;color:var(--muted)">Belum ada catatan kondisi.</div>'; return; }
          mount.innerHTML = '<div class="table-wrap desktop-table"><table class="data-table"><thead><tr><th>Foto</th><th>Spesies</th><th>Status</th><th>Tanggal</th><th>Lokasi</th><th>Deskripsi &amp; Tindak Lanjut</th><th class="no-print" style="text-align:right">Aksi</th></tr></thead><tbody>' +
            list.map(function (r) {
              var l = lMap[r.lokasiId] || {};
              return '<tr><td>' + thumbHtml(r.dokumentasiFileId, false) + '</td><td><strong>' + esc(r.namaIkan) + '</strong><div style="font-size:12px;color:var(--muted)">' + esc(r.conditionRecordId) + '</div></td><td>' + condBadge(r.statusKondisi) + '</td><td class="tnum">' + K.fmtDate(r.tanggalObservasi) + '</td><td>' + esc(l.namaLokasi || r.lokasiId || '-') + '</td><td><div>' + esc(r.deskripsi) + '</div><div style="font-size:12px;color:var(--primary)">Tindak lanjut: ' + esc(r.tindakLanjut || '-') + '</div></td><td class="no-print" style="text-align:right"><button type="button" class="btn btn-outline btn-sm btn-cedit" data-id="' + esc(r.id) + '">Edit</button></td></tr>';
            }).join('') + '</tbody></table></div>' +
            '<div class="mobile-cards">' + list.map(function (r) {
              return '<div class="card card-sm" style="display:grid;gap:6px"><div style="display:flex;justify-content:space-between"><strong>' + esc(r.namaIkan) + '</strong>' + condBadge(r.statusKondisi) + '</div><div style="font-size:12px;color:var(--muted)">' + K.fmtDate(r.tanggalObservasi) + ' · ' + esc((lMap[r.lokasiId] && lMap[r.lokasiId].namaLokasi) || '-') + '</div><p>' + esc(r.deskripsi) + '</p><button type="button" class="btn btn-outline btn-sm btn-cedit no-print" data-id="' + esc(r.id) + '">Edit</button></div>';
            }).join('') + '</div>';
          K.UI.hydrateDriveImages(mount);
        }

        function openForm(item) {
          var x = item || { tanggalObservasi: new Date().toISOString().slice(0, 10), statusKondisi: 'Baik' };
          var body = '<form id="cnd-form" class="grid" style="gap:12px">' +
            '<div class="grid grid-2">' +
              '<div class="form-group"><label class="form-label">Spesies Ikan *</label><select class="form-control" name="speciesId" required>' + (m.species || []).map(function (s) { return '<option value="' + esc(s.speciesId) + '"' + (x.speciesId === s.speciesId ? ' selected' : '') + '>' + esc(s.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="form-group"><label class="form-label">Status Kondisi *</label><select class="form-control" name="statusKondisi">' + ['Baik', 'Perlu Dipantau', 'Kritis', 'Selesai'].map(function (s) { return '<option value="' + s + '"' + (x.statusKondisi === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
            '</div>' +
            '<div class="grid grid-2">' +
              '<div class="form-group"><label class="form-label">Tanggal Observasi</label><input type="date" class="form-control" name="tanggalObservasi" value="' + esc(String(x.tanggalObservasi || '').slice(0, 10)) + '"></div>' +
              '<div class="form-group"><label class="form-label">Lokasi</label><select class="form-control" name="lokasiId">' + (m.locations || []).map(function (l) { return '<option value="' + esc(l.locationId) + '"' + (x.lokasiId === l.locationId ? ' selected' : '') + '>' + esc(l.namaLokasi) + '</option>'; }).join('') + '</select></div>' +
            '</div>' +
            '<div class="form-group"><label class="form-label">Deskripsi Kondisi *</label><textarea class="form-control" name="deskripsi" required>' + esc(x.deskripsi || '') + '</textarea></div>' +
            '<div class="form-group"><label class="form-label">Tindak Lanjut</label><input class="form-control" name="tindakLanjut" value="' + esc(x.tindakLanjut || '') + '"></div>' +
            '<div class="form-group"><label class="form-label">Foto Pendukung</label><input type="file" id="cf-photo" class="form-control" accept="image/*"></div>' +
          '</form>';
          var dlg = K.UI.modal(item ? 'Edit Catatan Kondisi' : 'Catat Kondisi Ikan Baru', body, '<button type="button" class="btn btn-outline" id="cf-cancel">Batal</button><button type="submit" form="cnd-form" class="btn btn-primary" id="cf-save">Simpan</button>');
          dlg.body.closest('.modal-box').querySelector('#cf-cancel').onclick = dlg.close;
          dlg.body.querySelector('#cnd-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var f = dlg.body.querySelector('#cf-photo').files[0];
            Promise.resolve(f ? K.UI.compressImage(f) : null).then(function (photoFile) {
              return K.T('condition.save', { id: item ? x.id : '', speciesId: fd.get('speciesId'), statusKondisi: fd.get('statusKondisi'), tanggalObservasi: fd.get('tanggalObservasi'), lokasiId: fd.get('lokasiId'), deskripsi: fd.get('deskripsi'), tindakLanjut: fd.get('tindakLanjut'), photoFile: photoFile }, { sesudah: [['condition.list', {}], ['dash.summary', {}]] });
            }).then(function () { dlg.close(); K.UI.toast('Catatan kondisi disimpan.', 'ok'); K.Router.muatUlang(); })
              .catch(function (err) { K.UI.toast(err.message, 'err'); });
          });
        }

        paint();
        ctx.el.querySelector('#cnd-tabs').addEventListener('click', function (e) {
          var b = e.target.closest('button[data-f]'); if (!b) return;
          st.filter = b.getAttribute('data-f');
          ctx.el.querySelectorAll('#cnd-tabs .tab-btn').forEach(function (t) { t.classList.toggle('active', t === b); });
          paint();
        });
        ctx.el.querySelector('#btn-cnd-print').onclick = function () { w.print(); };
        ctx.el.querySelector('#btn-cnd-add').onclick = function () { openForm(null); };
        ctx.el.addEventListener('click', function (e) {
          var b = e.target.closest('.btn-cedit'); if (!b) return;
          openForm(rows.find(function (r) { return r.id === b.getAttribute('data-id'); }));
        });
      });
    }
  });

  /* ---------- 3. PRODUKSI & PENGOLAHAN */
  K.Router.daftar('produksi', {
    publik: false,
    judul: 'Produksi & Pengolahan',
    muat: function () { return [['production.list', {}], ['master.all', {}]]; },
    render: function (ctx) {
      return Promise.all([K.Q('production.list', {}), K.Q('master.all', {})]).then(function (res) {
        if (ctx.basi()) return;
        var rows = res[0] || [], m = res[1] || {};
        var spMap = makeMap(m.species, 'speciesId'), lMap = makeMap(m.locations, 'locationId');
        var showVal = K.Sesi.showValueRp();

        ctx.el.innerHTML =
          '<div class="page-head"><div><h1 class="page-title">Produksi &amp; Pengolahan</h1><p class="page-sub">Catat bahan baku, hasil produk jadi, penanggung jawab, dan dokumentasi pengolahan.</p></div>' +
          '<div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-outline" id="btn-prd-print">' + w.ico('print', 16) + ' Cetak / PDF</button><button type="button" class="btn btn-primary" id="btn-prd-add">' + w.ico('plus', 16) + ' Tambah Produksi</button></div></div>' +
          '<div class="table-wrap desktop-table"><table class="data-table"><thead><tr><th>Foto</th><th>Tanggal</th><th>Spesies &amp; Proses</th><th style="text-align:right">Bahan Baku</th><th style="text-align:right">Produk Jadi</th>' + (showVal ? '<th style="text-align:right">Nilai (Rp)</th>' : '') + '<th>Penanggung Jawab</th><th class="no-print" style="text-align:right">Aksi</th></tr></thead><tbody>' +
            (rows.length ? rows.map(function (r) {
              var sp = spMap[r.speciesId] || {};
              return '<tr><td>' + thumbHtml(r.dokumentasiFileId, false) + '</td><td class="tnum">' + K.fmtDate(r.tanggal) + '</td><td><strong>' + esc(sp.nama || '-') + '</strong><div style="font-size:12px;color:var(--teal);font-weight:600">' + esc(r.jenisProduk) + '</div></td><td class="tnum" style="text-align:right">' + K.fmtNum(r.bahanBaku) + ' kg</td><td class="tnum" style="text-align:right"><strong>' + K.fmtNum(r.produkJadi || r.berat) + ' kg</strong></td>' + (showVal ? '<td class="tnum" style="text-align:right">' + (r.nilaiEstimasi ? K.fmtRp(r.nilaiEstimasi) : '-') + '</td>' : '') + '<td>' + esc(r.penanggungJawab) + '</td><td class="no-print" style="text-align:right"><button type="button" class="btn btn-outline btn-sm btn-pedit" data-id="' + esc(r.id) + '">Edit</button></td></tr>';
            }).join('') : '<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:24px">Belum ada data produksi.</td></tr>') +
          '</tbody></table></div>' +
          '<div class="mobile-cards">' + rows.map(function (r) {
            return '<div class="card card-sm" style="display:grid;gap:6px"><div style="display:flex;justify-content:space-between"><strong>' + esc(r.jenisProduk) + '</strong><span class="tnum">' + K.fmtDate(r.tanggal) + '</span></div><div>Bahan Baku: ' + K.fmtNum(r.bahanBaku) + ' kg → Jadi: <strong>' + K.fmtNum(r.produkJadi) + ' kg</strong></div><div style="font-size:12px;color:var(--muted)">PJ: ' + esc(r.penanggungJawab) + '</div><button type="button" class="btn btn-outline btn-sm btn-pedit no-print" data-id="' + esc(r.id) + '">Edit</button></div>';
          }).join('') + '</div>';

        function openForm(item) {
          var x = item || { tanggal: new Date().toISOString().slice(0, 10), penanggungJawab: (K.Sesi.boot && K.Sesi.boot.me.nama) || '' };
          var body = '<form id="prd-form" class="grid" style="gap:12px">' +
            '<div class="grid grid-2">' +
              '<div class="form-group"><label class="form-label">Tanggal Produksi *</label><input type="date" class="form-control" name="tanggal" value="' + esc(String(x.tanggal || '').slice(0, 10)) + '" required></div>' +
              '<div class="form-group"><label class="form-label">Spesies Ikan *</label><select class="form-control" name="speciesId" required>' + (m.species || []).map(function (s) { return '<option value="' + esc(s.speciesId) + '"' + (x.speciesId === s.speciesId ? ' selected' : '') + '>' + esc(s.nama) + '</option>'; }).join('') + '</select></div>' +
            '</div>' +
            '<div class="grid grid-2">' +
              '<div class="form-group"><label class="form-label">Jenis Pengolahan *</label><input class="form-control" name="jenisProduk" value="' + esc(x.jenisProduk || '') + '" required placeholder="Mis: Fillet & Vakum / Loin Beku"></div>' +
              '<div class="form-group"><label class="form-label">Lokasi Proses</label><select class="form-control" name="lokasiId">' + (m.locations || []).map(function (l) { return '<option value="' + esc(l.locationId) + '"' + (x.lokasiId === l.locationId ? ' selected' : '') + '>' + esc(l.namaLokasi) + '</option>'; }).join('') + '</select></div>' +
            '</div>' +
            '<div class="grid grid-3">' +
              '<div class="form-group"><label class="form-label">Bahan Baku (kg)</label><input type="number" step="any" class="form-control" name="bahanBaku" value="' + esc(x.bahanBaku || '') + '"></div>' +
              '<div class="form-group"><label class="form-label">Produk Jadi (kg) *</label><input type="number" step="any" class="form-control" name="produkJadi" value="' + esc(x.produkJadi || '') + '" required></div>' +
              '<div class="form-group"><label class="form-label">Penanggung Jawab</label><input class="form-control" name="penanggungJawab" value="' + esc(x.penanggungJawab || '') + '"></div>' +
            '</div>' +
            (showVal ? '<div class="grid grid-2"><div class="form-group"><label class="form-label">Harga Satuan (Rp - Opsional)</label><input type="number" class="form-control" name="hargaSatuan" value="' + esc(x.hargaSatuan || '') + '"></div><div class="form-group"><label class="form-label">Nilai Estimasi (Rp - Opsional)</label><input type="number" class="form-control" name="nilaiEstimasi" value="' + esc(x.nilaiEstimasi || '') + '"></div></div>' : '') +
            '<div class="form-group"><label class="form-label">Dokumentasi Foto</label><input type="file" id="pf-photo" class="form-control" accept="image/*"></div>' +
            '<div class="form-group"><label class="form-label">Catatan</label><textarea class="form-control" name="catatan">' + esc(x.catatan || '') + '</textarea></div>' +
          '</form>';
          var dlg = K.UI.modal(item ? 'Edit Data Produksi' : 'Tambah Aktivitas Produksi', body, '<button type="button" class="btn btn-outline" id="pf-cancel">Batal</button><button type="submit" form="prd-form" class="btn btn-primary">Simpan</button>');
          dlg.body.closest('.modal-box').querySelector('#pf-cancel').onclick = dlg.close;
          dlg.body.querySelector('#prd-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var f = dlg.body.querySelector('#pf-photo').files[0];
            Promise.resolve(f ? K.UI.compressImage(f) : null).then(function (photoFile) {
              return K.T('production.save', { id: item ? x.id : '', tanggal: fd.get('tanggal'), speciesId: fd.get('speciesId'), jenisProduk: fd.get('jenisProduk'), lokasiId: fd.get('lokasiId'), bahanBaku: fd.get('bahanBaku'), produkJadi: fd.get('produkJadi'), penanggungJawab: fd.get('penanggungJawab'), hargaSatuan: fd.get('hargaSatuan') || '', nilaiEstimasi: fd.get('nilaiEstimasi') || '', catatan: fd.get('catatan'), photoFile: photoFile }, { sesudah: [['production.list', {}], ['dash.summary', {}]] });
            }).then(function () { dlg.close(); K.UI.toast('Produksi disimpan.', 'ok'); K.Router.muatUlang(); })
              .catch(function (err) { K.UI.toast(err.message, 'err'); });
          });
        }
        ctx.el.querySelector('#btn-prd-print').onclick = function () { w.print(); };
        ctx.el.querySelector('#btn-prd-add').onclick = function () { openForm(null); };
        ctx.el.addEventListener('click', function (e) {
          var b = e.target.closest('.btn-pedit'); if (!b) return;
          openForm(rows.find(function (r) { return r.id === b.getAttribute('data-id'); }));
        });
      });
    }
  });

  /* ---------- 4. MANAJEMEN PANEN */
  K.Router.daftar('panen', {
    publik: false,
    judul: 'Manajemen Panen',
    muat: function () { return [['harvest.list', {}], ['master.all', {}]]; },
    render: function (ctx) {
      return Promise.all([K.Q('harvest.list', {}), K.Q('master.all', {})]).then(function (res) {
        if (ctx.basi()) return;
        var rows = res[0] || [], m = res[1] || {};
        var spMap = makeMap(m.species, 'speciesId'), uMap = makeMap(m.units, 'unitId'), lMap = makeMap(m.locations, 'locationId');
        var showVal = K.Sesi.showValueRp();

        ctx.el.innerHTML =
          '<div class="page-head"><div><h1 class="page-title">Manajemen Panen</h1><p class="page-sub">Pencatatan hasil panen/pendaratan per tanggal, lokasi, spesies, berat, dan penanggung jawab.</p></div>' +
          '<div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-outline" id="btn-hrv-print">' + w.ico('print', 16) + ' Cetak / PDF</button><button type="button" class="btn btn-primary" id="btn-hrv-add">' + w.ico('plus', 16) + ' Catat Panen</button></div></div>' +
          '<div class="table-wrap desktop-table"><table class="data-table"><thead><tr><th>Foto</th><th>Tanggal</th><th>Spesies</th><th>Lokasi</th><th style="text-align:right">Jumlah</th><th style="text-align:right">Berat</th>' + (showVal ? '<th style="text-align:right">Nilai (Rp)</th>' : '') + '<th>Penanggung Jawab</th><th class="no-print" style="text-align:right">Aksi</th></tr></thead><tbody>' +
            (rows.length ? rows.map(function (r) {
              var sp = spMap[r.speciesId] || {}, u = uMap[r.unitId] || {}, l = lMap[r.lokasiId] || {};
              return '<tr><td>' + thumbHtml(r.dokumentasiFileId, false) + '</td><td class="tnum">' + K.fmtDate(r.tanggal) + '</td><td><strong>' + esc(sp.nama || r.speciesId) + '</strong></td><td>' + esc(l.namaLokasi || r.lokasiId || '-') + '</td><td class="tnum" style="text-align:right">' + K.fmtNum(r.jumlah) + '</td><td class="tnum" style="text-align:right"><strong>' + K.fmtNum(r.berat) + ' ' + esc(u.simbol || 'kg') + '</strong></td>' + (showVal ? '<td class="tnum" style="text-align:right">' + (r.nilaiEstimasi ? K.fmtRp(r.nilaiEstimasi) : '-') + '</td>' : '') + '<td>' + esc(r.penanggungJawab) + '</td><td class="no-print" style="text-align:right"><button type="button" class="btn btn-outline btn-sm btn-hedit" data-id="' + esc(r.id) + '">Edit</button></td></tr>';
            }).join('') : '<tr><td colspan="9" style="text-align:center;color:var(--muted);padding:24px">Belum ada catatan panen.</td></tr>') +
          '</tbody></table></div>' +
          '<div class="mobile-cards">' + rows.map(function (r) {
            return '<div class="card card-sm" style="display:grid;gap:6px"><div style="display:flex;justify-content:space-between"><strong>' + esc((spMap[r.speciesId] && spMap[r.speciesId].nama) || r.speciesId) + '</strong><span class="tnum">' + K.fmtDate(r.tanggal) + '</span></div><div>' + K.fmtNum(r.berat) + ' kg · ' + esc((lMap[r.lokasiId] && lMap[r.lokasiId].namaLokasi) || '-') + '</div><button type="button" class="btn btn-outline btn-sm btn-hedit no-print" data-id="' + esc(r.id) + '">Edit</button></div>';
          }).join('') + '</div>';

        function openForm(item) {
          var x = item || { tanggal: new Date().toISOString().slice(0, 10), penanggungJawab: (K.Sesi.boot && K.Sesi.boot.me.nama) || '' };
          var body = '<form id="hrv-form" class="grid" style="gap:12px">' +
            '<div class="grid grid-2">' +
              '<div class="form-group"><label class="form-label">Tanggal Panen *</label><input type="date" class="form-control" name="tanggal" value="' + esc(String(x.tanggal || '').slice(0, 10)) + '" required></div>' +
              '<div class="form-group"><label class="form-label">Spesies Ikan *</label><select class="form-control" name="speciesId" required>' + (m.species || []).map(function (s) { return '<option value="' + esc(s.speciesId) + '"' + (x.speciesId === s.speciesId ? ' selected' : '') + '>' + esc(s.nama) + '</option>'; }).join('') + '</select></div>' +
            '</div>' +
            '<div class="grid grid-3">' +
              '<div class="form-group"><label class="form-label">Jumlah (ekor)</label><input type="number" step="any" class="form-control" name="jumlah" value="' + esc(x.jumlah || 0) + '"></div>' +
              '<div class="form-group"><label class="form-label">Berat Total *</label><input type="number" step="any" class="form-control" name="berat" value="' + esc(x.berat || '') + '" required></div>' +
              '<div class="form-group"><label class="form-label">Satuan</label><select class="form-control" name="unitId">' + (m.units || []).map(function (u) { return '<option value="' + esc(u.unitId) + '"' + (x.unitId === u.unitId ? ' selected' : '') + '>' + esc(u.namaSatuan) + '</option>'; }).join('') + '</select></div>' +
            '</div>' +
            '<div class="grid grid-2">' +
              '<div class="form-group"><label class="form-label">Lokasi</label><select class="form-control" name="lokasiId">' + (m.locations || []).map(function (l) { return '<option value="' + esc(l.locationId) + '"' + (x.lokasiId === l.locationId ? ' selected' : '') + '>' + esc(l.namaLokasi) + '</option>'; }).join('') + '</select></div>' +
              '<div class="form-group"><label class="form-label">Penanggung Jawab</label><input class="form-control" name="penanggungJawab" value="' + esc(x.penanggungJawab || '') + '"></div>' +
            '</div>' +
            (showVal ? '<div class="grid grid-2"><div class="form-group"><label class="form-label">Harga Satuan (Rp - Opsional)</label><input type="number" class="form-control" name="hargaSatuan" value="' + esc(x.hargaSatuan || '') + '"></div><div class="form-group"><label class="form-label">Nilai Estimasi (Rp - Opsional)</label><input type="number" class="form-control" name="nilaiEstimasi" value="' + esc(x.nilaiEstimasi || '') + '"></div></div>' : '') +
            '<div class="form-group"><label class="form-label">Foto Dokumentasi</label><input type="file" id="hf-photo" class="form-control" accept="image/*"></div>' +
            '<div class="form-group"><label class="form-label">Catatan</label><textarea class="form-control" name="catatan">' + esc(x.catatan || '') + '</textarea></div>' +
          '</form>';
          var dlg = K.UI.modal(item ? 'Edit Catatan Panen' : 'Catat Hasil Panen Baru', body, '<button type="button" class="btn btn-outline" id="hf-cancel">Batal</button><button type="submit" form="hrv-form" class="btn btn-primary">Simpan</button>');
          dlg.body.closest('.modal-box').querySelector('#hf-cancel').onclick = dlg.close;
          dlg.body.querySelector('#hrv-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var f = dlg.body.querySelector('#hf-photo').files[0];
            Promise.resolve(f ? K.UI.compressImage(f) : null).then(function (photoFile) {
              return K.T('harvest.save', { id: item ? x.id : '', tanggal: fd.get('tanggal'), speciesId: fd.get('speciesId'), jumlah: fd.get('jumlah'), berat: fd.get('berat'), unitId: fd.get('unitId'), lokasiId: fd.get('lokasiId'), penanggungJawab: fd.get('penanggungJawab'), hargaSatuan: fd.get('hargaSatuan') || '', nilaiEstimasi: fd.get('nilaiEstimasi') || '', catatan: fd.get('catatan'), photoFile: photoFile }, { sesudah: [['harvest.list', {}], ['dash.summary', {}]] });
            }).then(function () { dlg.close(); K.UI.toast('Panen dicatat.', 'ok'); K.Router.muatUlang(); })
              .catch(function (err) { K.UI.toast(err.message, 'err'); });
          });
        }
        ctx.el.querySelector('#btn-hrv-print').onclick = function () { w.print(); };
        ctx.el.querySelector('#btn-hrv-add').onclick = function () { openForm(null); };
        ctx.el.addEventListener('click', function (e) {
          var b = e.target.closest('.btn-hedit'); if (!b) return;
          openForm(rows.find(function (r) { return r.id === b.getAttribute('data-id'); }));
        });
      });
    }
  });

  /* ---------- 5. KEGIATAN PERUSAHAAN (Terhubung ke Website Publik bila Published) */
  K.Router.daftar('kegiatan-internal', {
    publik: false,
    judul: 'Kegiatan Perusahaan',
    muat: function () { return [['activity.list', {}]]; },
    render: function (ctx) {
      return K.Q('activity.list', {}).then(function (rows) {
        if (ctx.basi()) return;
        rows = rows || [];
        ctx.el.innerHTML =
          '<div class="page-head"><div><h1 class="page-title">Kegiatan Perusahaan</h1><p class="page-sub">Dokumentasi kegiatan lapangan &amp; operasional. Item berstatus <strong>Published</strong> tampil otomatis di Website Publik.</p></div>' +
          '<div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-outline" id="btn-act-print">' + w.ico('print', 16) + ' Cetak / PDF</button><button type="button" class="btn btn-primary" id="btn-act-add">' + w.ico('plus', 16) + ' Tambah Kegiatan</button></div></div>' +
          '<div class="grid grid-3">' +
            (rows.length ? rows.map(function (a) {
              return '<article class="card" style="display:flex;flex-direction:column;gap:10px">' +
                '<div style="display:flex;justify-content:space-between;align-items:center">' + pubBadge(a.publicationStatus) + '<span style="font-size:12px;color:var(--muted)">' + K.fmtDate(a.tanggal) + '</span></div>' +
                (a.photoFileId ? '<div style="height:140px;overflow:hidden;border-radius:10px"><img data-drive-id="' + esc(a.photoFileId) + '" data-public="' + (a.publicationStatus === 'Published' ? '1' : '0') + '" style="width:100%;height:140px;object-fit:cover"></div>' : '') +
                '<h4>' + esc(a.judul) + '</h4>' +
                '<div style="font-size:12px;color:var(--primary)">' + esc(a.lokasi || '-') + ' · ' + esc(a.kategori || 'Kegiatan') + '</div>' +
                '<p style="font-size:13px;color:var(--muted);flex:1">' + esc(a.deskripsi) + '</p>' +
                '<button type="button" class="btn btn-outline btn-sm btn-aedit no-print" data-id="' + esc(a.id) + '">Edit &amp; Atur Publikasi</button>' +
              '</article>';
            }).join('') : '<div class="card" style="grid-column:1 / -1;text-align:center;color:var(--muted)">Belum ada kegiatan tercatat.</div>') +
          '</div>';

        function openForm(item) {
          var x = item || { tanggal: new Date().toISOString().slice(0, 10), kategori: 'Kegiatan', publicationStatus: 'Draft' };
          var body = '<form id="act-form" class="grid" style="gap:12px">' +
            '<div class="form-group"><label class="form-label">Judul Kegiatan *</label><input class="form-control" name="judul" value="' + esc(x.judul || '') + '" required></div>' +
            '<div class="grid grid-3">' +
              '<div class="form-group"><label class="form-label">Kategori</label><select class="form-control" name="kategori"><option value="Kegiatan"' + (x.kategori === 'Kegiatan' ? ' selected' : '') + '>Kegiatan</option><option value="Operasional"' + (x.kategori === 'Operasional' ? ' selected' : '') + '>Operasional</option><option value="Pelatihan"' + (x.kategori === 'Pelatihan' ? ' selected' : '') + '>Pelatihan</option></select></div>' +
              '<div class="form-group"><label class="form-label">Tanggal</label><input type="date" class="form-control" name="tanggal" value="' + esc(String(x.tanggal || '').slice(0, 10)) + '"></div>' +
              '<div class="form-group"><label class="form-label">Lokasi</label><input class="form-control" name="lokasi" value="' + esc(x.lokasi || '') + '"></div>' +
            '</div>' +
            '<div class="grid grid-2">' +
              '<div class="form-group"><label class="form-label">Status Publikasi</label><select class="form-control" name="publicationStatus"><option value="Draft"' + (x.publicationStatus === 'Draft' ? ' selected' : '') + '>Draft</option><option value="Menunggu Persetujuan"' + (x.publicationStatus === 'Menunggu Persetujuan' ? ' selected' : '') + '>Menunggu Persetujuan</option>' + (K.Sesi.canPublish() ? '<option value="Published"' + (x.publicationStatus === 'Published' ? ' selected' : '') + '>Published (Tampil di Website)</option>' : '') + '</select></div>' +
              '<div class="form-group"><label class="form-label">Foto Dokumentasi</label><input type="file" id="af-photo" class="form-control" accept="image/*"></div>' +
            '</div>' +
            '<div class="form-group"><label class="form-label">Deskripsi *</label><textarea class="form-control" name="deskripsi" required>' + esc(x.deskripsi || '') + '</textarea></div>' +
          '</form>';
          var dlg = K.UI.modal(item ? 'Edit Kegiatan' : 'Tambah Kegiatan Perusahaan', body, '<button type="button" class="btn btn-outline" id="af-cancel">Batal</button><button type="submit" form="act-form" class="btn btn-primary">Simpan</button>');
          dlg.body.closest('.modal-box').querySelector('#af-cancel').onclick = dlg.close;
          dlg.body.querySelector('#act-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var f = dlg.body.querySelector('#af-photo').files[0];
            Promise.resolve(f ? K.UI.compressImage(f) : null).then(function (photoFile) {
              return K.T('activity.save', { id: item ? x.id : '', judul: fd.get('judul'), kategori: fd.get('kategori'), tanggal: fd.get('tanggal'), lokasi: fd.get('lokasi'), publicationStatus: fd.get('publicationStatus'), deskripsi: fd.get('deskripsi'), photoFile: photoFile }, { sesudah: [['activity.list', {}], ['content.list', {}]] });
            }).then(function () { dlg.close(); K.UI.toast('Kegiatan disimpan.', 'ok'); K.Router.muatUlang(); })
              .catch(function (err) { K.UI.toast(err.message, 'err'); });
          });
        }
        ctx.el.querySelector('#btn-act-print').onclick = function () { w.print(); };
        ctx.el.querySelector('#btn-act-add').onclick = function () { openForm(null); };
        ctx.el.addEventListener('click', function (e) {
          var b = e.target.closest('.btn-aedit'); if (!b) return;
          openForm(rows.find(function (r) { return r.id === b.getAttribute('data-id'); }));
        });
      });
    }
  });
})(window);
