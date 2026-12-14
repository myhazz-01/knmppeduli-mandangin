/* laporan.js — Laporan & Ekspor (Filter Periode, Pratinjau Siap Cetak/PDF, & Ekspor Excel). */
(function (w) {
  'use strict';
  var K = w.KNMP;
  var esc = K.esc;

  K.Router.daftar('laporan', {
    publik: false,
    judul: 'Laporan & Ekspor',
    muat: function () { return [['report.generate', { kategori: 'Data Ikan & Stok' }]]; },
    render: function (ctx) {
      var st = ctx.state;
      st.kategori = st.kategori || 'Data Ikan & Stok';
      st.periode = st.periode || 'Bulanan';
      st.startDate = st.startDate || '';
      st.endDate = st.endDate || '';

      return K.Q('report.generate', {
        kategori: st.kategori, startDate: st.startDate, endDate: st.endDate
      }).then(function (rep) {
        if (ctx.basi()) return;
        var rows = rep.rows || [];
        var sum = rep.summary || {};
        var showVal = rep.showValueRp !== false;
        var compName = (K.Sesi.boot && K.Sesi.boot.branding && K.Sesi.boot.branding.COMPANY_NAME) || 'KNMPPEDULI-MANDANGIN';

        var cats = ['Data Ikan & Stok', 'Kondisi Ikan', 'Produksi', 'Panen', 'Kegiatan', 'Kemitraan', 'Log Aktivitas'];

        ctx.el.innerHTML =
          '<div class="page-head no-print">' +
            '<div><h1 class="page-title">Laporan &amp; Ekspor</h1><p class="page-sub">Susun laporan operasional berdasarkan kategori dan periode, lalu cetak PDF atau ekspor ke Excel.</p></div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn btn-outline" id="rep-print">' + w.ico('print', 16) + ' Cetak / PDF</button>' +
              '<button type="button" class="btn btn-teal" id="rep-excel">' + w.ico('download', 16) + ' Ekspor Excel</button>' +
            '</div>' +
          '</div>' +

          '<div class="card card-sm no-print" style="margin-bottom:18px;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">' +
            '<div class="form-group"><label class="form-label">Kategori Laporan</label><select class="form-control" id="rep-kat">' + cats.map(function (c) { return '<option value="' + esc(c) + '"' + (st.kategori === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></div>' +
            '<div class="form-group"><label class="form-label">Preset Periode</label><select class="form-control" id="rep-per">' + ['Semua', 'Harian', 'Mingguan', 'Bulanan', 'Tahunan'].map(function (p) { return '<option value="' + p + '"' + (st.periode === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div>' +
            '<div class="form-group"><label class="form-label">Tanggal Mulai</label><input type="date" class="form-control" id="rep-s" value="' + esc(st.startDate) + '"></div>' +
            '<div class="form-group"><label class="form-label">Tanggal Selesai</label><input type="date" class="form-control" id="rep-e" value="' + esc(st.endDate) + '"></div>' +
          '</div>' +

          '<div class="card" id="rep-sheet">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--border);margin-bottom:16px">' +
              '<div><div style="font-size:11px;font-weight:700;color:var(--primary);text-transform:uppercase;letter-spacing:.06em">Dokumen Resmi Operasional</div><h2 style="font-size:22px;margin-top:2px">Laporan ' + esc(rep.kategori) + '</h2><div style="font-size:13px;color:var(--muted)">' + esc(compName) + '</div></div>' +
              '<div style="text-align:right;font-size:12.5px;color:var(--muted)"><div>Periode: <strong>' + esc(st.startDate || 'Awal') + ' s/d ' + esc(st.endDate || 'Sekarang') + '</strong></div><div>Dicetak: ' + new Date().toLocaleString('id-ID') + '</div></div>' +
            '</div>' +
            '<div class="grid grid-3" style="margin-bottom:18px">' +
              '<div class="card card-sm" style="background:var(--surface-low)"><div class="kpi-lbl">Total Data</div><div class="kpi-val tnum">' + K.fmtNum(sum.totalBaris || rows.length) + ' Baris</div></div>' +
              '<div class="card card-sm" style="background:var(--surface-low)"><div class="kpi-lbl">Total Volume Tercatat</div><div class="kpi-val tnum">' + K.fmtNum(sum.totalVolumeKg || 0, 1) + ' kg</div></div>' +
              (showVal && sum.totalNilaiRp !== null ? '<div class="card card-sm" style="background:var(--surface-low)"><div class="kpi-lbl">Total Estimasi Nilai</div><div class="kpi-val tnum">' + K.fmtRp(sum.totalNilaiRp) + '</div></div>' : '<div class="card card-sm" style="background:var(--surface-low)"><div class="kpi-lbl">Status Laporan</div><div class="kpi-val" style="font-size:18px;color:var(--emerald)">Terverifikasi</div></div>') +
            '</div>' +
            '<div id="rep-table-wrap"></div>' +
          '</div>';

        var cols = [];
        if (rows.length) {
          cols = Object.keys(rows[0]).filter(function (k) {
            if (!showVal && (k === 'nilaiRp' || k === 'nilaiEstimasi' || k === 'hargaSatuan')) return false;
            return k !== 'id' && k !== 'photoFileId' && k !== 'dokumentasiFileId' && k !== 'beforeValue' && k !== 'afterValue';
          });
        }
        var wrap = ctx.el.querySelector('#rep-table-wrap');
        if (!rows.length) {
          wrap.innerHTML = '<div style="padding:28px;text-align:center;color:var(--muted)">Tidak ada data untuk kategori &amp; periode yang dipilih.</div>';
        } else {
          wrap.innerHTML = '<div class="table-wrap"><table class="data-table"><thead><tr>' +
            cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') +
            '</tr></thead><tbody>' +
            rows.map(function (r) {
              return '<tr>' + cols.map(function (c) {
                var v = r[c];
                if (c === 'nilaiRp' || c === 'nilaiEstimasi') v = v ? K.fmtRp(v) : '-';
                return '<td class="tnum">' + esc(v === undefined || v === null ? '-' : v) + '</td>';
              }).join('') + '</tr>';
            }).join('') +
            '</tbody></table></div>';
        }

        function reload() {
          st.kategori = ctx.el.querySelector('#rep-kat').value;
          st.startDate = ctx.el.querySelector('#rep-s').value;
          st.endDate = ctx.el.querySelector('#rep-e').value;
          K.Router.muatUlang();
        }
        ctx.el.querySelector('#rep-kat').onchange = reload;
        ctx.el.querySelector('#rep-s').onchange = reload;
        ctx.el.querySelector('#rep-e').onchange = reload;
        ctx.el.querySelector('#rep-per').onchange = function (e) {
          st.periode = e.target.value;
          var now = new Date();
          var today = now.toISOString().slice(0, 10);
          if (st.periode === 'Harian') { st.startDate = today; st.endDate = today; }
          else if (st.periode === 'Mingguan') { st.startDate = new Date(now - 7 * 86400000).toISOString().slice(0, 10); st.endDate = today; }
          else if (st.periode === 'Bulanan') { st.startDate = today.slice(0, 8) + '01'; st.endDate = today; }
          else if (st.periode === 'Tahunan') { st.startDate = today.slice(0, 5) + '01-01'; st.endDate = today; }
          else { st.startDate = ''; st.endDate = ''; }
          K.Router.muatUlang();
        };
        ctx.el.querySelector('#rep-print').onclick = function () { w.print(); };
        ctx.el.querySelector('#rep-excel').onclick = function () {
          if (!rows.length) return K.UI.toast('Tidak ada baris untuk diekspor.', 'warn');
          var dataRows = rows.map(function (r) { return cols.map(function (c) { return r[c] !== undefined && r[c] !== null ? r[c] : ''; }); });
          K.UI.exportExcelHtml('laporan-' + st.kategori.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.xls', 'Laporan ' + st.kategori + ' — ' + compName, cols, dataRows);
        };
      });
    }
  });
})(window);
