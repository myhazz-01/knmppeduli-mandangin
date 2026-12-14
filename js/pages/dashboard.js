/* dashboard.js — Dashboard Operasional Internal (KPI, Grafik SVG Tren & Kondisi, Aktivitas Terbaru, Notifikasi, Alert Sync Drive, & Cetak/PDF). */
(function (w) {
  'use strict';
  var K = w.KNMP;
  var esc = K.esc;

  function renderBarChartSvg(trend) {
    if (!trend || !trend.length) {
      return '<div style="padding:36px;text-align:center;color:var(--muted)">Belum ada data tren pada rentang tanggal ini.</div>';
    }
    var maxV = 10;
    trend.forEach(function (t) {
      maxV = Math.max(maxV, Number(t.stokKg || 0), Number(t.produksiKg || 0), Number(t.panenKg || 0));
    });
    var wSvg = 560, hSvg = 180, padB = 26, padT = 12, barArea = hSvg - padB - padT;
    var step = wSvg / Math.max(1, trend.length);
    var bars = trend.map(function (t, i) {
      var x0 = i * step + step * 0.2;
      var bw = Math.max(10, Math.min(22, step * 0.22));
      var hS = Math.round((Number(t.stokKg || 0) / maxV) * barArea);
      var hP = Math.round((Number(t.produksiKg || 0) / maxV) * barArea);
      var hH = Math.round((Number(t.panenKg || 0) / maxV) * barArea);
      var lbl = String(t.tanggal || '').slice(5);
      return (
        '<rect x="' + x0 + '" y="' + (padT + barArea - hS) + '" width="' + bw + '" height="' + hS + '" rx="4" fill="#0B4F6C"><title>Stok: ' + K.fmtNum(t.stokKg) + ' kg</title></rect>' +
        '<rect x="' + (x0 + bw + 4) + '" y="' + (padT + barArea - hP) + '" width="' + bw + '" height="' + hP + '" rx="4" fill="#0D9488"><title>Produksi: ' + K.fmtNum(t.produksiKg) + ' kg</title></rect>' +
        '<rect x="' + (x0 + (bw + 4) * 2) + '" y="' + (padT + barArea - hH) + '" width="' + bw + '" height="' + hH + '" rx="4" fill="#38BDF8"><title>Panen: ' + K.fmtNum(t.panenKg) + ' kg</title></rect>' +
        '<text x="' + (x0 + bw * 1.3) + '" y="' + (hSvg - 6) + '" font-size="11" fill="#526477" text-anchor="middle">' + esc(lbl) + '</text>'
      );
    }).join('');

    return '<svg viewBox="0 0 ' + wSvg + ' ' + hSvg + '" style="width:100%;height:auto;display:block">' +
      '<line x1="0" y1="' + (padT + barArea) + '" x2="' + wSvg + '" y2="' + (padT + barArea) + '" stroke="#D8E2EE" stroke-width="1"/>' +
      bars + '</svg>';
  }

  function renderDonutSvg(bd) {
    var a = Number(bd.sehat || 0), b = Number(bd.perhatian || 0), c = Number(bd.kritis || 0);
    var tot = a + b + c || 1;
    var pctOk = Math.round((a / tot) * 100);
    var circ = 2 * Math.PI * 46;
    var s1 = (a / tot) * circ;
    var s2 = (b / tot) * circ;
    var s3 = (c / tot) * circ;
    return {
      pctOk: pctOk,
      svg: '<svg viewBox="0 0 120 120" style="width:130px;height:130px;flex-shrink:0">' +
        '<circle cx="60" cy="60" r="46" fill="none" stroke="#E3EFFF" stroke-width="16"/>' +
        '<circle cx="60" cy="60" r="46" fill="none" stroke="#16A34A" stroke-width="16" stroke-dasharray="' + s1 + ' ' + circ + '" transform="rotate(-90 60 60)"/>' +
        '<circle cx="60" cy="60" r="46" fill="none" stroke="#F59E0B" stroke-width="16" stroke-dasharray="' + s2 + ' ' + circ + '" stroke-dashoffset="-' + s1 + '" transform="rotate(-90 60 60)"/>' +
        '<circle cx="60" cy="60" r="46" fill="none" stroke="#DC2626" stroke-width="16" stroke-dasharray="' + s3 + ' ' + circ + '" stroke-dashoffset="-' + (s1 + s2) + '" transform="rotate(-90 60 60)"/>' +
        '<text x="60" y="57" text-anchor="middle" font-size="18" font-weight="700" fill="#172B4D">' + pctOk + '%</text>' +
        '<text x="60" y="72" text-anchor="middle" font-size="10" fill="#526477">Layak/Segar</text>' +
      '</svg>',
      rows: [
        { lbl: 'Segar / Baik', val: a, color: '#16A34A' },
        { lbl: 'Perlu Perhatian', val: b, color: '#F59E0B' },
        { lbl: 'Kritis / Masalah', val: c, color: '#DC2626' }
      ]
    };
  }

  K.Router.daftar('dashboard', {
    publik: false,
    judul: 'Dashboard Operasional',
    muat: function () { return [['dash.summary', {}]]; },
    render: function (ctx) {
      var st = ctx.state;
      return K.Q('dash.summary', { startDate: st.startDate || '', endDate: st.endDate || '' }).then(function (d) {
        if (ctx.basi()) return;
        var k = d.kpis || {};
        var donut = renderDonutSvg(d.condBreakdown || {});
        var showVal = K.Sesi.showValueRp();
        var compName = (K.Sesi.boot && K.Sesi.boot.branding && K.Sesi.boot.branding.COMPANY_NAME) || 'KNMPPEDULI-MANDANGIN';

        ctx.el.innerHTML =
          '<div class="page-head">' +
            '<div><h1 class="page-title">Dashboard Operasional</h1><p class="page-sub">' + esc(compName) + ' · Periode: ' + esc(st.startDate || 'Awal') + ' s/d ' + esc(st.endDate || 'Sekarang') + '</p></div>' +
            '<div class="no-print" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
              '<input type="date" id="d-start" class="form-control" style="width:auto" value="' + esc(st.startDate || '') + '">' +
              '<span style="color:var(--muted)">s/d</span>' +
              '<input type="date" id="d-end" class="form-control" style="width:auto" value="' + esc(st.endDate || '') + '">' +
              '<button type="button" class="btn btn-outline btn-sm" id="d-refresh">' + w.ico('refresh', 15) + ' Segarkan</button>' +
              '<button type="button" class="btn btn-primary btn-sm" id="d-print">' + w.ico('print', 15) + ' Cetak / PDF</button>' +
            '</div>' +
          '</div>' +

          (d.syncFailItems && d.syncFailItems.length ? (
            '<div class="card no-print" style="background:var(--red-bg);border-color:#FECACA;margin-bottom:18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
              '<div><strong style="color:var(--red-ink)">Peringatan Sinkronisasi Drive (' + d.syncFailItems.length + ' berkas GAGAL)</strong><div style="font-size:13px;color:var(--red-ink)">Terdapat berkas foto yang izin akses Drive-nya gagal disinkronkan saat perubahan status publikasi.</div></div>' +
              '<button type="button" class="btn btn-danger btn-sm" id="btn-retry-sync">Sinkronkan Ulang Sekarang</button>' +
            '</div>'
          ) : '') +

          '<div class="grid grid-6" style="margin-bottom:20px">' +
            '<a href="#/ikan" class="card card-sm kpi-card"><div><div class="kpi-lbl">Total Stok Ikan</div><div class="kpi-val tnum">' + K.fmtNum(k.totalEkor) + ' Ekor</div><div class="kpi-sub">' + k.totalRecordsIkan + ' batch tercatat</div></div><div class="kpi-ico">' + w.ico('inventory', 20) + '</div></a>' +
            '<a href="#/ikan" class="card card-sm kpi-card teal"><div><div class="kpi-lbl">Total Berat Stok</div><div class="kpi-val tnum">' + K.fmtNum(k.totalBeratKg, 1) + ' kg</div><div class="kpi-sub">' + (showVal ? K.fmtRp(k.totalNilaiEstimasi) : k.totalSpesiesAktif + ' spesies aktif') + '</div></div><div class="kpi-ico" style="color:var(--teal);background:var(--teal-soft)">' + w.ico('fish', 20) + '</div></a>' +
            '<a href="#/produksi" class="card card-sm kpi-card emerald"><div><div class="kpi-lbl">Volume Produksi</div><div class="kpi-val tnum">' + K.fmtNum(k.totalProduksiKg, 1) + ' kg</div><div class="kpi-sub">' + k.totalProduksiCount + ' aktivitas proses</div></div><div class="kpi-ico" style="color:var(--emerald);background:var(--emerald-bg)">' + w.ico('factory', 20) + '</div></a>' +
            '<a href="#/panen" class="card card-sm kpi-card"><div><div class="kpi-lbl">Catatan Panen</div><div class="kpi-val tnum">' + K.fmtNum(k.totalPanenKg, 1) + ' kg</div><div class="kpi-sub">' + k.totalPanenCount + ' catatan panen</div></div><div class="kpi-ico">' + w.ico('harvest', 20) + '</div></a>' +
            '<a href="#/kondisi" class="card card-sm kpi-card amber"><div><div class="kpi-lbl">Peringatan Kondisi</div><div class="kpi-val tnum">' + k.peringatanKondisi + '</div><div class="kpi-sub">Perlu dipantau / kritis</div></div><div class="kpi-ico" style="color:var(--amber-ink);background:var(--amber-bg)">' + w.ico('health', 20) + '</div></a>' +
            '<a href="#/kemitraan-internal" class="card card-sm kpi-card violet"><div><div class="kpi-lbl">Kemitraan Baru</div><div class="kpi-val tnum">' + k.permohonanKemitraan + '</div><div class="kpi-sub">Menunggu tindak lanjut</div></div><div class="kpi-ico" style="color:#5B21B6;background:var(--violet-bg)">' + w.ico('handshake', 20) + '</div></a>' +
          '</div>' +

          '<div class="grid grid-12" style="margin-bottom:20px">' +
            '<div class="card span-8">' +
              '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:14px">' +
                '<div><h3>Tren Stok, Produksi &amp; Panen (kg)</h3><p class="page-sub">Agregasi harian dari data tersimpan</p></div>' +
                '<div style="display:flex;gap:12px;font-size:12px"><span><strong style="color:#0B4F6C">■</strong> Stok</span><span><strong style="color:#0D9488">■</strong> Produksi</span><span><strong style="color:#38BDF8">■</strong> Panen</span></div>' +
              '</div>' +
              renderBarChartSvg(d.trend) +
            '</div>' +
            '<div class="card span-4" style="display:flex;flex-direction:column;justify-content:space-between">' +
              '<div><h3>Distribusi Kondisi Ikan</h3><p class="page-sub">Berdasarkan bobot stok tercatat</p></div>' +
              '<div style="display:flex;align-items:center;gap:16px;margin:14px 0;flex-wrap:wrap">' +
                donut.svg +
                '<div style="flex:1;display:grid;gap:8px">' +
                  donut.rows.map(function (r) {
                    return '<div style="display:flex;justify-content:space-between;font-size:13px"><span style="display:flex;align-items:center;gap:6px"><span style="width:10px;height:10px;border-radius:99px;background:' + r.color + '"></span>' + r.lbl + '</span><strong class="tnum">' + K.fmtNum(r.val) + ' kg</strong></div>';
                  }).join('') +
                '</div>' +
              '</div>' +
              '<div style="border-top:1px solid var(--border);padding-top:10px;font-size:12px;color:var(--muted)">Ringkasan Satuan: ' +
                ((d.unitSummary || []).map(function (u) { return K.fmtNum(u.berat) + ' ' + esc(u.simbol); }).join(' · ') || '-') +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="grid grid-12">' +
            '<div class="card span-7">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h3>Aktivitas Operasional Terbaru</h3><a href="#/audit" class="no-print" style="font-size:12.5px;color:var(--primary);font-weight:600">Lihat Semua →</a></div>' +
              '<div style="display:grid;gap:10px">' +
                ((d.recentLogs && d.recentLogs.length) ? d.recentLogs.map(function (l) {
                  return '<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border:1px solid var(--border);border-radius:10px">' +
                    '<div><div style="font-weight:600;font-size:13.5px">' + esc(l.action) + ' <span style="color:var(--muted);font-weight:400">(' + esc(l.module) + ')</span></div><div style="font-size:12px;color:var(--muted)">Oleh ' + esc(l.userName) + ' · ID ' + esc(l.recordId) + '</div></div>' +
                    '<div style="font-size:11.5px;color:var(--muted);white-space:nowrap">' + K.fmtDate(l.timestamp) + '</div>' +
                  '</div>';
                }).join('') : '<p style="color:var(--muted)">Belum ada aktivitas tercatat.</p>') +
              '</div>' +
            '</div>' +
            '<div class="card span-5">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h3>Notifikasi Penting</h3><a href="#/notifikasi" class="no-print" style="font-size:12.5px;color:var(--primary);font-weight:600">Buka Pusat Notifikasi →</a></div>' +
              '<div style="display:grid;gap:10px">' +
                ((d.notifs && d.notifs.length) ? d.notifs.map(function (n) {
                  var cls = n.severity === 'critical' ? 'badge-red' : n.severity === 'warning' ? 'badge-amber' : 'badge-blue';
                  return '<div style="padding:10px 12px;border:1px solid var(--border);border-radius:10px">' +
                    '<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px"><strong style="font-size:13px">' + esc(n.judul) + '</strong><span class="badge ' + cls + '">' + esc(n.severity || 'info') + '</span></div>' +
                    '<div style="font-size:12.5px;color:var(--muted)">' + esc(n.isi) + '</div>' +
                  '</div>';
                }).join('') : '<p style="color:var(--muted)">Tidak ada notifikasi baru.</p>') +
              '</div>' +
            '</div>' +
          '</div>';

        function applyDate() {
          st.startDate = ctx.el.querySelector('#d-start').value;
          st.endDate = ctx.el.querySelector('#d-end').value;
          K.Router.muatUlang();
        }
        ctx.el.querySelector('#d-start').onchange = applyDate;
        ctx.el.querySelector('#d-end').onchange = applyDate;
        ctx.el.querySelector('#d-refresh').onclick = function () {
          K.Q('dash.summary', { startDate: st.startDate || '', endDate: st.endDate || '', _fresh: true }, { paksa: true }).then(function () { K.Router.muatUlang(); });
        };
        ctx.el.querySelector('#d-print').onclick = function () {
          w.print();
        };
        var retryBtn = ctx.el.querySelector('#btn-retry-sync');
        if (retryBtn) {
          retryBtn.onclick = function () {
            retryBtn.disabled = true;
            K.T('file.retrySync', {}, { sesudah: [['dash.summary', {}]] }).then(function (r) {
              K.UI.toast('Sinkronisasi ulang: ' + (r.okCount || 0) + ' berhasil', 'ok');
              K.Router.muatUlang();
            }).catch(function (e) { K.UI.toast(e.message, 'err'); retryBtn.disabled = false; });
          };
        }
      });
    }
  });
})(window);
