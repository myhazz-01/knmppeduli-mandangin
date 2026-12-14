/* demo.js — Adaptor Demo / Pratinjau Lokal identik dengan kontrak backend GAS (aktif hanya jika GAS_API_URL belum diisi). */
(function (w) {
  'use strict';
  var KEY = 'knmp_demo_db_v1';

  function initDb() {
    var today = new Date().toISOString().slice(0, 10);
    var yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    var d2 = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
    return {
      branding: {
        COMPANY_NAME: 'KNMPPEDULI-MANDANGIN',
        COMPANY_TAGLINE: 'Kualitas Hasil Laut Berkelanjutan untuk Pasar Nasional & Global',
        COMPANY_ADDRESS: 'Dermaga Perikanan Pulau Mandangin, Kec. Sampang, Kab. Sampang, Jawa Timur',
        COMPANY_EMAIL: 'kontak@knmppeduli-mandangin.id',
        COMPANY_PHONE: '+62 812-3456-7890',
        COMPANY_WHATSAPP: '6281234567890',
        SOCIAL_INSTAGRAM: 'https://instagram.com/knmppedulimandangin',
        SOCIAL_FACEBOOK: 'https://facebook.com/knmppedulimandangin',
        SOCIAL_WEBSITE: 'https://knmppeduli-mandangin.vercel.app',
        HERO_BADGE: 'Perikanan Berkelanjutan Pulau Mandangin',
        HERO_TITLE: 'Kualitas Hasil Laut Berkelanjutan untuk Pasar Nasional & Global',
        HERO_SUBTITLE: 'KNMPPEDULI-MANDANGIN mengelola rantai pasok hasil laut segar dan beku secara transparan, higienis, dan terukur langsung dari nelayan Pulau Mandangin menuju mitra bisnis Anda.',
        COLD_CHAIN_NOTE: 'Suhu -18°C hingga 0°C terjaga dari kapal ke gudang',
        PARTNERSHIP_INFO: 'Kirimkan profil usaha, komoditas yang dibutuhkan, dan estimasi volume pengiriman untuk kerja sama pasokan berkelanjutan.',
        SHOW_VALUE_RP: 'true',
        MEMBER_CAN_PUBLISH: 'true',
        MEMBER_CAN_VIEW_AUDIT: 'true',
        REAPPLY_DAYS: '7',
        SESSION_HOURS: '12',
        RATE_LIMIT_MAX: '5',
        RATE_LIMIT_WINDOW_SEC: '600'
      },
      users: [
        { id: 'USR-MASTER-01', userId: 'USR-MASTER-01', nama: 'Roni Dwi Riski', email: 'ronidwiriski99@gmail.com', googleEmail: 'ronidwiriski99@gmail.com', role: 'Master Admin', status: 'Aktif', divisi: 'Manajemen Utama', catatan: 'Master Admin Awal', createdAt: d2 + 'T08:00:00Z', lastLoginAt: today + 'T07:30:00Z' },
        { id: 'USR-02', userId: 'USR-02', nama: 'Ahmad Fauzi', email: 'ahmad.fauzi@gmail.com', googleEmail: 'ahmad.fauzi@gmail.com', role: 'Admin Anggota', status: 'Aktif', divisi: 'Penerimaan & Stok', catatan: 'Koordinator Dermaga Timur', createdAt: d2 + 'T09:00:00Z', lastLoginAt: yesterday + 'T16:10:00Z' },
        { id: 'USR-03', userId: 'USR-03', nama: 'Siti Nurhaliza', email: 'siti.nurhaliza@gmail.com', googleEmail: 'siti.nurhaliza@gmail.com', role: 'Admin Anggota', status: 'Menunggu', divisi: 'Produksi & Cold Storage', catatan: 'Koordinator verifikasi mutu dan laporan mingguan.', createdAt: today + 'T08:15:00Z', lastLoginAt: '' }
      ],
      requests: [
        { id: 'REQ-01', requestId: 'REQ-01', nama: 'Siti Nurhaliza', email: 'siti.nurhaliza@gmail.com', divisi: 'Produksi & Cold Storage', catatan: 'Koordinator verifikasi mutu dan laporan mingguan.', status: 'Menunggu', requestedAt: today + 'T08:15:00Z' }
      ],
      species: [
        { id: 'SPC-TUNA', speciesId: 'SPC-TUNA', nama: 'Tuna Sirip Kuning', namaIlmiah: 'Thunnus albacares', kategori: 'Pelagis Besar', deskripsi: 'Grade A hasil tangkapan laut dalam sekitar Perairan Mandangin, berat rata-rata 15–35 kg/ekor.', hargaReferensi: 68000, active: 'true' },
        { id: 'SPC-KAKAP', speciesId: 'SPC-KAKAP', nama: 'Kakap Merah', namaIlmiah: 'Lutjanus campechanus', kategori: 'Demersal', deskripsi: 'Kakap merah segar sortir harian, daging tebal dan bersih, cocok untuk industri Horeca dan ekspor.', hargaReferensi: 82000, active: 'true' },
        { id: 'SPC-KERAPU', speciesId: 'SPC-KERAPU', nama: 'Kerapu Sunu', namaIlmiah: 'Plectropomus leopardus', kategori: 'Ikan Karang', deskripsi: 'Kerapu pilihan mutu ekspor dalam penanganan hidup maupun beku higienis.', hargaReferensi: 135000, active: 'true' },
        { id: 'SPC-TONGKOL', speciesId: 'SPC-TONGKOL', nama: 'Tongkol Segar', namaIlmiah: 'Euthynnus affinis', kategori: 'Pelagis Kecil', deskripsi: 'Tangkapan harian nelayan Mandangin dengan penanganan rantai dingin langsung di atas kapal.', hargaReferensi: 34000, active: 'true' },
        { id: 'SPC-CAKALANG', speciesId: 'SPC-CAKALANG', nama: 'Cakalang', namaIlmiah: 'Katsuwonus pelamis', kategori: 'Pelagis Besar', deskripsi: 'Cakalang segar dan beku standar industri pengolahan maupun fillet.', hargaReferensi: 42000, active: 'true' }
      ],
      units: [
        { id: 'UNT-KG', unitId: 'UNT-KG', namaSatuan: 'Kilogram', simbol: 'kg', tipe: 'Standar', faktorKonversi: 1, active: 'true' },
        { id: 'UNT-GR', unitId: 'UNT-GR', namaSatuan: 'Gram', simbol: 'g', tipe: 'Standar', faktorKonversi: 0.001, active: 'true' },
        { id: 'UNT-KRJ', unitId: 'UNT-KRJ', namaSatuan: 'Keranjang', simbol: 'krj', tipe: 'Wadah', faktorKonversi: 25, active: 'true' },
        { id: 'UNT-BOX', unitId: 'UNT-BOX', namaSatuan: 'Box Styrofoam', simbol: 'box', tipe: 'Wadah', faktorKonversi: 30, active: 'true' }
      ],
      locations: [
        { id: 'LOC-CSA1', locationId: 'LOC-CSA1', namaLokasi: 'Cold Storage A1', kategori: 'Cold Storage', deskripsi: 'Ruang pendingin utama suhu -18°C', active: 'true' },
        { id: 'LOC-CSB2', locationId: 'LOC-CSB2', namaLokasi: 'Cold Storage B2', kategori: 'Cold Storage', deskripsi: 'Ruang pendingin ikan segar & fillet', active: 'true' },
        { id: 'LOC-KAR1', locationId: 'LOC-KAR1', namaLokasi: 'Kolam Karantina 1', kategori: 'Budidaya', deskripsi: 'Bak penampungan ikan hidup beroksigen', active: 'true' },
        { id: 'LOC-DRM', locationId: 'LOC-DRM', namaLokasi: 'Dermaga Mandangin', kategori: 'Penerimaan', deskripsi: 'Pos pendaratan & sortir tangkapan harian', active: 'true' }
      ],
      conditions: [
        { id: 'CND-SEGAR', conditionId: 'CND-SEGAR', namaKondisi: 'Segar / Baik', warna: 'emerald', deskripsi: 'Mutu prima Grade A, suhu stabil', active: 'true' },
        { id: 'CND-PANTAU', conditionId: 'CND-PANTAU', namaKondisi: 'Perlu Perhatian', warna: 'amber', deskripsi: 'Perlu pengecekan suhu atau pengolahan segera', active: 'true' },
        { id: 'CND-KRITIS', conditionId: 'CND-KRITIS', namaKondisi: 'Kritis', warna: 'red', deskripsi: 'Risiko penurunan mutu, tangani prioritas', active: 'true' }
      ],
      handlings: [
        { id: 'HND-ES', handlingId: 'HND-ES', namaPenanganan: 'Ikan Segar (Es Curah)', deskripsi: 'Pendinginan cepat 0–2°C', active: 'true' },
        { id: 'HND-BEKU', handlingId: 'HND-BEKU', namaPenanganan: 'Frozen / Beku (-20°C)', deskripsi: 'Pembekuan air blast freezer', active: 'true' },
        { id: 'HND-FILLET', handlingId: 'HND-FILLET', namaPenanganan: 'Fillet & Vakum', deskripsi: 'Kemasan vakum higienis', active: 'true' },
        { id: 'HND-HIDUP', handlingId: 'HND-HIDUP', namaPenanganan: 'Penampungan Hidup', deskripsi: 'Kolam sirkulasi beroksigen', active: 'true' }
      ],
      fish: [
        { id: 'FSH-001', fishId: 'FSH-001', speciesId: 'SPC-TUNA', namaIkan: 'Tuna Sirip Kuning', tanggalCatat: today, jumlah: 64, berat: 1250, unitId: 'UNT-KG', lokasiId: 'LOC-CSA1', kondisiId: 'CND-SEGAR', handlingTypeId: 'HND-BEKU', hargaSatuan: 68000, nilaiEstimasi: 85000000, catatan: 'Grade A • Suhu stabil -18°C siap kirim', photoFileId: '', publicationStatus: 'Published', createdBy: 'Roni Dwi Riski', updatedAt: today },
        { id: 'FSH-002', fishId: 'FSH-002', speciesId: 'SPC-KAKAP', namaIkan: 'Kakap Merah', tanggalCatat: today, jumlah: 260, berat: 640, unitId: 'UNT-KG', lokasiId: 'LOC-CSB2', kondisiId: 'CND-SEGAR', handlingTypeId: 'HND-ES', hargaSatuan: 82000, nilaiEstimasi: 52480000, catatan: 'Sortir segar pagi ini, siap distribusi', photoFileId: '', publicationStatus: 'Published', createdBy: 'Ahmad Fauzi', updatedAt: today },
        { id: 'FSH-003', fishId: 'FSH-003', speciesId: 'SPC-KERAPU', namaIkan: 'Kerapu Sunu', tanggalCatat: yesterday, jumlah: 210, berat: 420, unitId: 'UNT-KG', lokasiId: 'LOC-KAR1', kondisiId: 'CND-PANTAU', handlingTypeId: 'HND-HIDUP', hargaSatuan: 135000, nilaiEstimasi: 56700000, catatan: 'Cek kadar oksigen terlarut sore ini', photoFileId: '', publicationStatus: 'Published', createdBy: 'Ahmad Fauzi', updatedAt: yesterday },
        { id: 'FSH-004', fishId: 'FSH-004', speciesId: 'SPC-TONGKOL', namaIkan: 'Tongkol Segar', tanggalCatat: d2, jumlah: 1850, berat: 1800, unitId: 'UNT-KG', lokasiId: 'LOC-DRM', kondisiId: 'CND-SEGAR', handlingTypeId: 'HND-ES', hargaSatuan: 34000, nilaiEstimasi: 61200000, catatan: 'Hasil pendaratan pagi dermaga timur', photoFileId: '', publicationStatus: 'Published', createdBy: 'Roni Dwi Riski', updatedAt: d2 }
      ],
      conditionRecords: [
        { id: 'CR-01', conditionRecordId: 'CR-01', speciesId: 'SPC-KERAPU', namaIkan: 'Kerapu Sunu', statusKondisi: 'Perlu Dipantau', tanggalObservasi: today, lokasiId: 'LOC-KAR1', deskripsi: 'Oksigen terlarut turun tipis ke 5.2 mg/L', tindakLanjut: 'Nyalakan aerator cadangan dan cek ulang 2 jam lagi', dokumentasiFileId: '', createdBy: 'Ahmad Fauzi', updatedAt: today },
        { id: 'CR-02', conditionRecordId: 'CR-02', speciesId: 'SPC-TUNA', namaIkan: 'Tuna Sirip Kuning', statusKondisi: 'Baik', tanggalObservasi: yesterday, lokasiId: 'LOC-CSA1', deskripsi: 'Suhu ruang stabil -19°C, kualitas es dan kemasan utuh', tindakLanjut: 'Siap muat distribusi minggu ini', dokumentasiFileId: '', createdBy: 'Roni Dwi Riski', updatedAt: yesterday }
      ],
      production: [
        { id: 'PRD-01', productionId: 'PRD-01', tanggal: today, speciesId: 'SPC-CAKALANG', jenisProduk: 'Fillet & Vakum', bahanBaku: 650, produkJadi: 460, jumlah: 230, berat: 460, unitId: 'UNT-KG', lokasiId: 'LOC-CSB2', penanggungJawab: 'Ahmad Fauzi', hargaSatuan: 55000, nilaiEstimasi: 25300000, dokumentasiFileId: '', catatan: 'Rendemen 70.7%, siap kirim Surabaya', createdBy: 'Ahmad Fauzi', updatedAt: today },
        { id: 'PRD-02', productionId: 'PRD-02', tanggal: yesterday, speciesId: 'SPC-TUNA', jenisProduk: 'Loin Beku -20°C', bahanBaku: 920, produkJadi: 710, jumlah: 140, berat: 710, unitId: 'UNT-KG', lokasiId: 'LOC-CSA1', penanggungJawab: 'Roni Dwi Riski', hargaSatuan: 85000, nilaiEstimasi: 60350000, dokumentasiFileId: '', catatan: 'Mutu Grade A ekspor', createdBy: 'Roni Dwi Riski', updatedAt: yesterday }
      ],
      harvest: [
        { id: 'HRV-01', harvestId: 'HRV-01', tanggal: today, lokasiId: 'LOC-DRM', speciesId: 'SPC-TONGKOL', jumlah: 1200, berat: 980, unitId: 'UNT-KG', penanggungJawab: 'Ahmad Fauzi', hargaSatuan: 34000, nilaiEstimasi: 33320000, dokumentasiFileId: '', catatan: 'Pendaratan pagi kelompok nelayan Mandangin Utara', createdBy: 'Ahmad Fauzi', updatedAt: today },
        { id: 'HRV-02', harvestId: 'HRV-02', tanggal: yesterday, lokasiId: 'LOC-KAR1', speciesId: 'SPC-KERAPU', jumlah: 180, berat: 290, unitId: 'UNT-KG', penanggungJawab: 'Roni Dwi Riski', hargaSatuan: 135000, nilaiEstimasi: 39150000, dokumentasiFileId: '', catatan: 'Panen selektif ukuran konsumsi 1.5 kg/ekor', createdBy: 'Roni Dwi Riski', updatedAt: yesterday }
      ],
      activities: [
        { id: 'ACT-001', activityId: 'ACT-001', judul: 'Pelatihan Standar Penanganan Ikan Higienis bagi Nelayan Mitra', kategori: 'Kegiatan', tanggal: today, lokasi: 'Dermaga Pulau Mandangin', deskripsi: 'Sebanyak 45 nelayan Pulau Mandangin mengikuti pelatihan teknik pendinginan cepat dan higienitas di atas kapal untuk menjaga mutu tangkapan.', photoFileId: '', publicationStatus: 'Published', createdBy: 'Roni Dwi Riski', updatedAt: today },
        { id: 'ACT-002', activityId: 'ACT-002', judul: 'Optimalisasi Kapasitas Cold Storage Tahap II Resmi Beroperasi', kategori: 'Operasional', tanggal: yesterday, lokasi: 'Sentra Pendingin Mandangin', deskripsi: 'Penambahan kapasitas penyimpanan beku untuk mendukung kestabilan pasokan bagi mitra industri sepanjang musim.', photoFileId: '', publicationStatus: 'Published', createdBy: 'Roni Dwi Riski', updatedAt: yesterday }
      ],
      announcements: [
        { id: 'ANN-001', announcementId: 'ANN-001', judul: 'Pembukaan Kuota Kemitraan Distribusi Regional Jawa Timur', kategori: 'Pengumuman', isi: 'KNMPPEDULI-MANDANGIN membuka peluang kerja sama suplai ikan segar dan beku bagi distributor, pabrik pengolahan, serta pelaku Horeca melalui formulir Kemitraan resmi.', tanggal: today, photoFileId: '', status: 'Published', publishedAt: today, createdBy: 'Roni Dwi Riski', updatedAt: today }
      ],
      contents: [
        { id: 'CNT-PROFIL', contentId: 'CNT-PROFIL', sectionKey: 'company_profile', kategori: 'Hero & Profil', title: 'Menghubungkan Nelayan Lokal dengan Standar Industri Modern', subtitle: 'Tentang Kami', body: 'KNMPPEDULI-MANDANGIN adalah lembaga operasional dan kemitraan kelautan yang berfokus pada peningkatan kesejahteraan nelayan Pulau Mandangin melalui tata kelola hasil tangkapan yang transparan, pencatatan stok akurat, serta distribusi hasil laut bermutu tinggi.', mediaFileId: '', status: 'Published', updatedBy: 'Roni Dwi Riski', updatedAt: today },
        { id: 'CNT-VISI', contentId: 'CNT-VISI', sectionKey: 'vision', kategori: 'Visi & Misi', title: 'Visi Perusahaan', subtitle: 'Arah Jangka Panjang', body: 'Menjadi pusat pengelolaan dan distribusi hasil laut berkelanjutan terkemuka di Jawa Timur yang memberdayakan masyarakat pesisir Pulau Mandangin dengan standar mutu internasional.', mediaFileId: '', status: 'Published', updatedBy: 'Roni Dwi Riski', updatedAt: today },
        { id: 'CNT-MISI1', contentId: 'CNT-MISI1', sectionKey: 'mission_sustainability', kategori: 'Visi & Misi', title: 'Misi Keberlanjutan', subtitle: 'Ekosistem Laut', body: 'Menerapkan praktik penangkapan ikan ramah lingkungan dan menjaga kelestarian ekosistem laut Mandangin.', mediaFileId: '', status: 'Published', updatedBy: 'Roni Dwi Riski', updatedAt: today },
        { id: 'CNT-MISI2', contentId: 'CNT-MISI2', sectionKey: 'mission_partnership', kategori: 'Visi & Misi', title: 'Misi Kemitraan', subtitle: 'Transparansi Rantai Pasok', body: 'Membangun transparansi harga dan pasokan yang andal bagi mitra industri pengolahan, restoran, dan eksportir.', mediaFileId: '', status: 'Published', updatedBy: 'Roni Dwi Riski', updatedAt: today }
      ],
      partnerships: [
        { id: 'PRT-01', partnershipId: 'PRT-01', namaPemohon: 'Budi Santoso', perusahaan: 'PT Samudera Nusantara Jaya', kontak: '0812-3456-7890', email: 'budi@samuderanusantara.co.id', jenisKerjaSama: 'Distributor', pesan: 'Meminta kuota distribusi ikan tuna 5 ton/bulan untuk area Surabaya.', dokumenFileId: '', status: 'Baru', catatanAdmin: '', submittedAt: today + 'T09:00:00Z', reviewedBy: '', reviewedAt: '' },
        { id: 'PRT-02', partnershipId: 'PRT-02', namaPemohon: 'Dewi Lestari', perusahaan: 'PT Segara Ekspor Indonesia', kontak: '0819-8877-6655', email: 'dewi@segaraekspor.co.id', jenisKerjaSama: 'Mitra Bisnis', pesan: 'Kerja sama ekspor komoditas kakap merah dan kerapu sunu.', dokumenFileId: '', status: 'Disetujui', catatanAdmin: 'Kontrak awal disetujui untuk pengiriman mingguan.', submittedAt: yesterday + 'T11:30:00Z', reviewedBy: 'Roni Dwi Riski', reviewedAt: today + 'T08:00:00Z' }
      ],
      notifications: [
        { id: 'NTF-1', notificationId: 'NTF-1', jenis: 'PERMINTAAN_AKUN', judul: 'Permintaan Akun Baru: Siti Nurhaliza', isi: 'siti.nurhaliza@gmail.com mengajukan akses divisi Produksi & Cold Storage.', penerima: 'Master Admin', severity: 'warning', dibacaOleh: '[]', enabled: 'true', createdAt: today + 'T08:15:00Z' },
        { id: 'NTF-2', notificationId: 'NTF-2', jenis: 'KONDISI_IKAN', judul: 'Kondisi Perlu Dipantau: Kerapu Sunu', isi: 'Oksigen terlarut Kolam Karantina 1 turun tipis ke 5.2 mg/L.', penerima: 'ALL_INTERNAL', severity: 'warning', dibacaOleh: '[]', enabled: 'true', createdAt: today + 'T07:45:00Z' },
        { id: 'NTF-3', notificationId: 'NTF-3', jenis: 'KEMITRAAN_BARU', judul: 'Permohonan Kemitraan: PT Samudera Nusantara Jaya', isi: 'Pengajuan Distributor dari Budi Santoso.', penerima: 'ALL_INTERNAL', severity: 'info', dibacaOleh: '[]', enabled: 'true', createdAt: today + 'T09:00:00Z' }
      ],
      notifSettings: [
        { id: 'NS-1', settingId: 'NS-1', jenisNotifikasi: 'PERMINTAAN_AKUN', label: 'Permintaan Akun Internal Baru', enabled: 'true', recipients: 'ronidwiriski99@gmail.com', channel: 'in_app,email' },
        { id: 'NS-2', settingId: 'NS-2', jenisNotifikasi: 'KEMITRAAN_BARU', label: 'Permohonan Kemitraan Masuk', enabled: 'true', recipients: 'ronidwiriski99@gmail.com', channel: 'in_app' },
        { id: 'NS-3', settingId: 'NS-3', jenisNotifikasi: 'KONDISI_IKAN', label: 'Kondisi Ikan Bermasalah / Kritis', enabled: 'true', recipients: 'ronidwiriski99@gmail.com', channel: 'in_app' },
        { id: 'NS-4', settingId: 'NS-4', jenisNotifikasi: 'SYNC_DRIVE_GAGAL', label: 'Kegagalan Sinkronisasi Foto Drive', enabled: 'true', recipients: 'ronidwiriski99@gmail.com', channel: 'in_app' }
      ],
      audits: [
        { id: 'LOG-1', logId: 'LOG-1', userId: 'USR-MASTER-01', userName: 'Roni Dwi Riski', action: 'CREATE_FISH', module: 'FishRecords', recordId: 'FSH-001', beforeValue: '', afterValue: '{"namaIkan":"Tuna Sirip Kuning","berat":1250,"publicationStatus":"Published"}', timestamp: today + 'T07:35:00Z' },
        { id: 'LOG-2', logId: 'LOG-2', userId: 'USR-02', userName: 'Ahmad Fauzi', action: 'CREATE_PRODUCTION', module: 'ProductionRecords', recordId: 'PRD-01', beforeValue: '', afterValue: '{"jenisProduk":"Fillet & Vakum","produkJadi":460}', timestamp: today + 'T08:40:00Z' }
      ],
      fileRegistry: []
    };
  }

  function load() {
    try {
      var s = sessionStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch (e) { }
    var d = initDb();
    save(d);
    return d;
  }
  function save(db) {
    try { sessionStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { }
  }
  function okRes(data, msg) {
    return { success: true, ok: true, data: data, message: msg || 'OK', ms: 65, v: '1.2.0-demo' };
  }
  function errRes(code, msg) {
    return { success: false, ok: false, message: msg, error: { code: code, message: msg }, ms: 35, v: '1.2.0-demo' };
  }

  function runSingle(action, p, token) {
    var db = load();
    p = p || {};
    var user = null;
    if (token && token.indexOf('DEMO:') === 0) {
      var role = token.split(':')[1];
      user = db.users.find(function (u) { return u.role === role && u.status === 'Aktif'; }) || db.users[0];
    }

    if (action === 'auth.config') {
      return okRes({ appName: 'KNMPPEDULI-MANDANGIN', version: '1.2.0', googleClientId: '', recaptchaSiteKey: '', branding: db.branding });
    }
    if (action === 'public.bootstrap') {
      var spMap = {}; db.species.forEach(function (s) { spMap[s.speciesId] = s; });
      var uMap = {}; db.units.forEach(function (u) { uMap[u.unitId] = u; });
      var cMap = {}; db.conditions.forEach(function (c) { cMap[c.conditionId] = c; });
      var hMap = {}; db.handlings.forEach(function (h) { hMap[h.handlingId] = h; });
      return okRes({
        branding: db.branding,
        catalog: db.fish.filter(function (f) { return f.publicationStatus === 'Published'; }).map(function (f) {
          var sp = spMap[f.speciesId] || {};
          return {
            id: f.fishId, namaIkan: f.namaIkan, namaIlmiah: sp.namaIlmiah || '', kategori: sp.kategori || 'Hasil Laut',
            deskripsi: sp.deskripsi || f.catatan, berat: f.berat, jumlah: f.jumlah,
            satuan: (uMap[f.unitId] && uMap[f.unitId].simbol) || 'kg',
            kondisi: (cMap[f.kondisiId] && cMap[f.kondisiId].namaKondisi) || 'Segar / Baik',
            penanganan: (hMap[f.handlingTypeId] && hMap[f.handlingTypeId].namaPenanganan) || '',
            photoUrl: (f.photoFileId && f.photoFileId.indexOf('data:') === 0) ? f.photoFileId : '', tanggalCatat: f.tanggalCatat
          };
        }),
        activities: db.activities.filter(function (a) { return a.publicationStatus === 'Published'; }).map(function (a) {
          return Object.assign({}, a, { photoUrl: (a.photoFileId && a.photoFileId.indexOf('data:') === 0) ? a.photoFileId : '' });
        }),
        announcements: db.announcements.filter(function (n) { return n.status === 'Published'; }),
        contents: db.contents.filter(function (c) { return c.status === 'Published'; }),
        species: db.species.filter(function (s) { return s.active !== 'false'; })
      });
    }
    if (action === 'public.partnershipSubmit') {
      if (p.website_hp) return okRes({ submitted: true });
      if (!p._openedAt || Date.now() - Number(p._openedAt) < 3000) return errRes('SPAM_DETECTED', 'Pengiriman terlalu cepat. Tunggu beberapa detik.');
      var recId = 'PRT-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      db.partnerships.unshift({
        id: recId, partnershipId: recId, namaPemohon: p.namaPemohon, perusahaan: p.perusahaan || p.namaPemohon,
        kontak: p.kontak, email: p.email, jenisKerjaSama: p.jenisKerjaSama, pesan: p.pesan,
        dokumenFileId: '', status: 'Baru', catatanAdmin: '', submittedAt: new Date().toISOString(), reviewedBy: '', reviewedAt: ''
      });
      save(db);
      return okRes({ partnershipId: recId, submitted: true }, 'Permohonan kemitraan (' + recId + ') berhasil dikirim!');
    }
    if (action === 'auth.demoLogin') {
      var r = p.role === 'Admin Anggota' ? 'Admin Anggota' : 'Master Admin';
      var me = db.users.find(function (u) { return u.role === r && u.status === 'Aktif'; }) || db.users[0];
      return okRes({ status: 'Aktif', token: 'DEMO:' + me.role, me: me });
    }
    if (action === 'auth.requestAccount') {
      if (p.website_hp) return okRes({ status: 'Menunggu' });
      var uid = 'USR-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      db.users.push({ id: uid, userId: uid, nama: p.nama, email: p.email, googleEmail: p.email, role: 'Admin Anggota', status: 'Menunggu', divisi: p.divisi || 'Operasional', catatan: p.catatan || '', createdAt: new Date().toISOString(), lastLoginAt: '' });
      db.requests.unshift({ id: uid, requestId: 'REQ-' + uid, nama: p.nama, email: p.email, divisi: p.divisi || 'Operasional', catatan: p.catatan || '', status: 'Menunggu', requestedAt: new Date().toISOString() });
      save(db);
      return okRes({ status: 'Menunggu' }, 'Permintaan akun berhasil dikirim (Mode Demo).');
    }

    if (!user) return errRes('AUTH_REQUIRED', 'Silakan masuk terlebih dahulu.');

    var isMaster = user.role === 'Master Admin';
    if (action === 'auth.logout') return okRes({ loggedOut: true });
    if (action === 'auth.boot') {
      var activeCount = db.users.filter(function (u) { return u.status === 'Aktif'; }).length;
      var pendingCount = db.users.filter(function (u) { return u.status === 'Menunggu'; }).length;
      var unread = db.notifications.filter(function (n) { return (n.dibacaOleh || '[]').indexOf(user.userId) === -1; }).length;
      var menu = [
        { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', group: 'utama' },
        { id: 'ikan', label: 'Data Ikan & Stok', icon: 'inventory', group: 'operasional' },
        { id: 'kondisi', label: 'Monitoring Kondisi Ikan', icon: 'health', group: 'operasional' },
        { id: 'produksi', label: 'Produksi & Pengolahan', icon: 'factory', group: 'operasional' },
        { id: 'panen', label: 'Manajemen Panen', icon: 'harvest', group: 'operasional' },
        { id: 'kegiatan-internal', label: 'Kegiatan Perusahaan', icon: 'event', group: 'operasional' },
        { id: 'kemitraan-internal', label: 'Manajemen Kemitraan', icon: 'handshake', group: 'publikasi' },
        { id: 'konten', label: 'Manajemen Konten Website', icon: 'web', group: 'publikasi' },
        { id: 'laporan', label: 'Laporan & Ekspor', icon: 'assessment', group: 'analisis' },
        { id: 'notifikasi', label: 'Pusat Notifikasi', icon: 'notifications', group: 'sistem', badge: unread },
        { id: 'audit', label: 'Log Aktivitas & Audit', icon: 'audit', group: 'sistem' }
      ];
      if (isMaster) {
        menu.push({ id: 'pengguna', label: 'Persetujuan Akun & Pengguna', icon: 'users', group: 'admin', badge: pendingCount });
        menu.push({ id: 'pengaturan', label: 'Pengaturan & Master Data', icon: 'settings', group: 'admin' });
      } else {
        menu.push({ id: 'master-data', label: 'Master Data Operasional', icon: 'tune', group: 'sistem' });
      }
      return okRes({
        me: user,
        menu: menu,
        quota: { active: activeCount, max: 7, pending: pendingCount },
        flags: { showValueRp: db.branding.SHOW_VALUE_RP !== 'false', memberCanPublish: db.branding.MEMBER_CAN_PUBLISH !== 'false', memberCanViewAudit: db.branding.MEMBER_CAN_VIEW_AUDIT !== 'false', canPublish: true },
        badges: { notifUnread: unread, pendingUsers: pendingCount, syncFailCount: 0 },
        branding: db.branding
      });
    }
    if (action === 'dash.summary') {
      var totalEkor = 0, totalKg = 0, totalVal = 0, prodKg = 0, harvKg = 0;
      db.fish.forEach(function (f) { totalEkor += Number(f.jumlah || 0); totalKg += Number(f.berat || 0); totalVal += Number(f.nilaiEstimasi || 0); });
      db.production.forEach(function (r) { prodKg += Number(r.produkJadi || 0); });
      db.harvest.forEach(function (r) { harvKg += Number(r.berat || 0); });
      var mapT = {};
      db.fish.forEach(function (f) { var d = f.tanggalCatat; mapT[d] = mapT[d] || { tanggal: d, stokKg: 0, produksiKg: 0, panenKg: 0 }; mapT[d].stokKg += Number(f.berat || 0); });
      db.production.forEach(function (r) { var d = r.tanggal; mapT[d] = mapT[d] || { tanggal: d, stokKg: 0, produksiKg: 0, panenKg: 0 }; mapT[d].produksiKg += Number(r.produkJadi || 0); });
      return okRes({
        kpis: {
          totalRecordsIkan: db.fish.length, totalEkor: totalEkor, totalBeratKg: totalKg, totalNilaiEstimasi: totalVal,
          totalProduksiKg: prodKg, totalProduksiCount: db.production.length, totalPanenKg: harvKg, totalPanenCount: db.harvest.length,
          peringatanKondisi: db.conditionRecords.filter(function (c) { return c.statusKondisi !== 'Baik' && c.statusKondisi !== 'Selesai'; }).length,
          permohonanKemitraan: db.partnerships.filter(function (x) { return x.status === 'Baru' || x.status === 'Sedang Ditinjau'; }).length,
          syncGagal: 0, totalSpesiesAktif: db.species.length
        },
        unitSummary: [{ unit: 'Kilogram', simbol: 'kg', jumlah: totalEkor, berat: totalKg }],
        condBreakdown: { sehat: 3690, perhatian: 420, kritis: 0 },
        trend: Object.keys(mapT).sort().map(function (k) { return mapT[k]; }),
        recentLogs: db.audits.slice(0, 6),
        notifs: db.notifications.slice(0, 5),
        syncFailItems: []
      });
    }
    if (action === 'fish.list') return okRes(db.fish);
    if (action === 'fish.save') {
      var fId = p.id || ('FSH-' + Math.random().toString(36).slice(2, 6).toUpperCase());
      var sp = db.species.find(function (s) { return s.speciesId === p.speciesId; }) || {};
      var row = Object.assign({}, p, {
        id: fId, fishId: fId, namaIkan: p.namaIkan || sp.nama || 'Ikan',
        photoFileId: (p.photoFile && p.photoFile.base64) ? p.photoFile.base64 : (p.photoFileId || ''),
        nilaiEstimasi: Number(p.nilaiEstimasi || ((Number(p.berat || 0) || Number(p.jumlah || 0)) * Number(p.hargaSatuan || sp.hargaReferensi || 0))),
        createdBy: user.nama, updatedAt: new Date().toISOString()
      });
      delete row.photoFile;
      var idx = db.fish.findIndex(function (x) { return x.id === fId; });
      if (idx > -1) db.fish[idx] = Object.assign({}, db.fish[idx], row);
      else db.fish.unshift(row);
      db.audits.unshift({ id: 'LOG-' + Date.now(), logId: 'LOG-' + Date.now().toString().slice(-5), userId: user.userId, userName: user.nama, action: idx > -1 ? 'UPDATE_FISH' : 'CREATE_FISH', module: 'FishRecords', recordId: fId, beforeValue: '', afterValue: JSON.stringify({ namaIkan: row.namaIkan, berat: row.berat }), timestamp: new Date().toISOString() });
      save(db);
      return okRes({ record: row }, 'Data ikan disimpan.');
    }
    if (action === 'fish.setStatus') {
      var f = db.fish.find(function (x) { return x.id === p.id; });
      if (f) { f.publicationStatus = p.publicationStatus; save(db); }
      return okRes({ id: p.id, publicationStatus: p.publicationStatus }, 'Status publikasi diperbarui.');
    }
    if (action === 'condition.list') return okRes(db.conditionRecords);
    if (action === 'condition.save') {
      var cId = p.id || ('CR-' + Math.random().toString(36).slice(2, 6).toUpperCase());
      var spC = db.species.find(function (s) { return s.speciesId === p.speciesId; }) || {};
      var rowC = Object.assign({}, p, { id: cId, conditionRecordId: cId, namaIkan: p.namaIkan || spC.nama || '', dokumentasiFileId: (p.photoFile && p.photoFile.base64) ? p.photoFile.base64 : (p.dokumentasiFileId || ''), createdBy: user.nama, updatedAt: new Date().toISOString() });
      delete rowC.photoFile;
      var iC = db.conditionRecords.findIndex(function (x) { return x.id === cId; });
      if (iC > -1) db.conditionRecords[iC] = Object.assign({}, db.conditionRecords[iC], rowC); else db.conditionRecords.unshift(rowC);
      save(db);
      return okRes({ record: rowC }, 'Catatan kondisi disimpan.');
    }
    if (action === 'production.list') return okRes(db.production);
    if (action === 'production.save') {
      var pId = p.id || ('PRD-' + Math.random().toString(36).slice(2, 6).toUpperCase());
      var rowP = Object.assign({}, p, { id: pId, productionId: pId, berat: Number(p.produkJadi || p.berat || 0), dokumentasiFileId: (p.photoFile && p.photoFile.base64) ? p.photoFile.base64 : '', createdBy: user.nama, updatedAt: new Date().toISOString() });
      delete rowP.photoFile;
      var iP = db.production.findIndex(function (x) { return x.id === pId; });
      if (iP > -1) db.production[iP] = Object.assign({}, db.production[iP], rowP); else db.production.unshift(rowP);
      save(db);
      return okRes({ record: rowP }, 'Data produksi disimpan.');
    }
    if (action === 'harvest.list') return okRes(db.harvest);
    if (action === 'harvest.save') {
      var hId = p.id || ('HRV-' + Math.random().toString(36).slice(2, 6).toUpperCase());
      var rowH = Object.assign({}, p, { id: hId, harvestId: hId, dokumentasiFileId: (p.photoFile && p.photoFile.base64) ? p.photoFile.base64 : '', createdBy: user.nama, updatedAt: new Date().toISOString() });
      delete rowH.photoFile;
      var iH = db.harvest.findIndex(function (x) { return x.id === hId; });
      if (iH > -1) db.harvest[iH] = Object.assign({}, db.harvest[iH], rowH); else db.harvest.unshift(rowH);
      save(db);
      return okRes({ record: rowH }, 'Catatan panen disimpan.');
    }
    if (action === 'activity.list') return okRes(db.activities);
    if (action === 'activity.save') {
      var aId = p.id || ('ACT-' + Math.random().toString(36).slice(2, 6).toUpperCase());
      var rowA = Object.assign({}, p, { id: aId, activityId: aId, photoFileId: (p.photoFile && p.photoFile.base64) ? p.photoFile.base64 : (p.photoFileId || ''), createdBy: user.nama, updatedAt: new Date().toISOString() });
      delete rowA.photoFile;
      var iA = db.activities.findIndex(function (x) { return x.id === aId; });
      if (iA > -1) db.activities[iA] = Object.assign({}, db.activities[iA], rowA); else db.activities.unshift(rowA);
      save(db);
      return okRes({ record: rowA }, 'Kegiatan disimpan.');
    }
    if (action === 'partnership.list') return okRes(db.partnerships);
    if (action === 'partnership.save') {
      var idxPt = db.partnerships.findIndex(function (x) { return x.id === p.id; });
      if (idxPt > -1) {
        db.partnerships[idxPt] = Object.assign({}, db.partnerships[idxPt], { status: p.status, catatanAdmin: p.catatanAdmin || '', reviewedBy: user.nama, reviewedAt: new Date().toISOString() });
      } else {
        var newPt = 'PRT-' + Math.random().toString(36).slice(2, 6).toUpperCase();
        db.partnerships.unshift(Object.assign({}, p, { id: newPt, partnershipId: newPt, submittedAt: new Date().toISOString(), status: p.status || 'Baru' }));
      }
      save(db);
      return okRes({}, 'Data kemitraan diperbarui.');
    }
    if (action === 'content.list') return okRes({ contents: db.contents, announcements: db.announcements, activities: db.activities });
    if (action === 'content.save') {
      var listKey = p.contentType === 'Announcements' ? 'announcements' : 'contents';
      var cid = p.id || ('CNT-' + Math.random().toString(36).slice(2, 6).toUpperCase());
      var rec = Object.assign({}, p, { id: cid, contentId: cid, announcementId: cid, judul: p.title || p.judul, isi: p.body || p.isi, updatedBy: user.nama, updatedAt: new Date().toISOString().slice(0, 10) });
      var ix = db[listKey].findIndex(function (x) { return x.id === cid; });
      if (ix > -1) db[listKey][ix] = Object.assign({}, db[listKey][ix], rec); else db[listKey].unshift(rec);
      save(db);
      return okRes({ record: rec }, 'Konten website disimpan.');
    }
    if (action === 'master.all') return okRes({ species: db.species, units: db.units, locations: db.locations, conditions: db.conditions, handlings: db.handlings });
    if (action === 'master.save') {
      var keyMap = { species: 'species', units: 'units', locations: 'locations', conditions: 'conditions', handlings: 'handlings' };
      var k = keyMap[p.type];
      var arr = db[k];
      if (p.id) {
        var mi = arr.findIndex(function (x) { return x.id === p.id; });
        if (mi > -1) arr[mi] = Object.assign({}, arr[mi], p.data);
      } else {
        var mid = p.type.slice(0, 3).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
        var item = Object.assign({ id: mid, active: 'true' }, p.data);
        item[p.type === 'species' ? 'speciesId' : p.type === 'units' ? 'unitId' : p.type === 'locations' ? 'locationId' : p.type === 'conditions' ? 'conditionId' : 'handlingId'] = mid;
        arr.push(item);
      }
      save(db);
      return okRes({}, 'Master data disimpan.');
    }
    if (action === 'users.list') {
      if (!isMaster) return errRes('FORBIDDEN', 'Khusus Master Admin.');
      return okRes({ quota: { active: db.users.filter(function (u) { return u.status === 'Aktif'; }).length, max: 7 }, users: db.users, requests: db.requests });
    }
    if (action === 'users.approve' || action === 'users.reject' || action === 'users.toggleStatus' || action === 'users.changeRole') {
      if (!isMaster) return errRes('FORBIDDEN', 'Khusus Master Admin.');
      var uTarget = db.users.find(function (u) { return u.id === p.id; });
      if (!uTarget) return errRes('NOT_FOUND', 'Pengguna tidak ditemukan.');
      if (action === 'users.approve') {
        if (db.users.filter(function (u) { return u.status === 'Aktif'; }).length >= 7) return errRes('QUOTA_FULL', 'Kuota maksimal 7 akun aktif penuh!');
        uTarget.status = 'Aktif'; uTarget.role = p.role || 'Admin Anggota';
      } else if (action === 'users.reject') uTarget.status = 'Ditolak';
      else if (action === 'users.toggleStatus') {
        if (p.status === 'Aktif' && db.users.filter(function (u) { return u.status === 'Aktif'; }).length >= 7) return errRes('QUOTA_FULL', 'Kuota maksimal 7 akun aktif penuh!');
        uTarget.status = p.status;
      } else if (action === 'users.changeRole') uTarget.role = p.role;
      save(db);
      return okRes({}, 'Data pengguna diperbarui.');
    }
    if (action === 'notif.list') return okRes({ items: db.notifications.map(function (n) { return Object.assign({}, n, { isRead: (n.dibacaOleh || '[]').indexOf(user.userId) > -1 }); }), settings: db.notifSettings });
    if (action === 'notif.markRead') {
      db.notifications.forEach(function (n) {
        if (!p.id || n.id === p.id) {
          var a = JSON.parse(n.dibacaOleh || '[]');
          if (a.indexOf(user.userId) === -1) a.push(user.userId);
          n.dibacaOleh = JSON.stringify(a);
        }
      });
      save(db);
      return okRes({}, 'Notifikasi ditandai dibaca.');
    }
    if (action === 'audit.list') return okRes(db.audits);
    if (action === 'settings.get') return okRes({ appSettings: db.branding, secrets: { GOOGLE_CLIENT_ID: '', RECAPTCHA_SITE_KEY: '', RECAPTCHA_SECRET_KEY_ADA: false, FONNTE_TOKEN_ADA: false, KEEP_WARM: 'on', SPREADSHEET_ID: 'DEMO_MODE', ROOT_FOLDER_ID: 'DEMO_MODE' } });
    if (action === 'settings.save') {
      Object.assign(db.branding, p.appSettings || {});
      save(db);
      return okRes({}, 'Pengaturan disimpan.');
    }
    if (action === 'report.generate') {
      var cat = p.kategori || 'Data Ikan & Stok';
      var showVal = db.branding.SHOW_VALUE_RP !== 'false';
      var rows = [];
      if (cat === 'Data Ikan & Stok' || cat === 'Ringkasan Perusahaan') {
        rows = db.fish.map(function (r) { return { kode: r.fishId, tanggal: r.tanggalCatat, nama: r.namaIkan, lokasi: r.lokasiId, jumlah: r.jumlah, berat: r.berat, satuan: 'kg', nilaiRp: showVal ? r.nilaiEstimasi : null, status: r.kondisiId, catatan: r.catatan }; });
      } else if (cat === 'Produksi') {
        rows = db.production.map(function (r) { return { kode: r.productionId, tanggal: r.tanggal, nama: r.jenisProduk, proses: r.jenisProduk, bahanBaku: r.bahanBaku, produkJadi: r.produkJadi, penanggungJawab: r.penanggungJawab, nilaiRp: showVal ? r.nilaiEstimasi : null, catatan: r.catatan }; });
      } else if (cat === 'Panen') {
        rows = db.harvest.map(function (r) { return { kode: r.harvestId, tanggal: r.tanggal, nama: r.speciesId, lokasi: r.lokasiId, jumlah: r.jumlah, berat: r.berat, satuan: 'kg', penanggungJawab: r.penanggungJawab, nilaiRp: showVal ? r.nilaiEstimasi : null, catatan: r.catatan }; });
      } else if (cat === 'Kondisi Ikan') rows = db.conditionRecords;
      else if (cat === 'Kegiatan') rows = db.activities;
      else if (cat === 'Kemitraan') rows = db.partnerships;
      else if (cat === 'Log Aktivitas') rows = db.audits;
      return okRes({ kategori: cat, startDate: p.startDate, endDate: p.endDate, showValueRp: showVal, summary: { totalBaris: rows.length, totalVolumeKg: 4110, totalNilaiRp: showVal ? 255380000 : null }, rows: rows });
    }
    return okRes({});
  }

  w.DEMO_SERVER = {
    handle: function (req) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          if (req.action === 'batch') {
            var calls = (req.payload && req.payload.calls) || [];
            resolve(okRes(calls.map(function (c) { return runSingle(c.action, c.payload, req.token); })));
            return;
          }
          var p = Object.assign({}, req.payload || {});
          var sesudah = p._sesudah;
          delete p._sesudah;
          var res = runSingle(req.action, p, req.token);
          if (res.ok && sesudah) {
            var tok = (res.data && res.data.token) || req.token;
            res.sesudah = sesudah.map(function (c) { return runSingle(c[0], c[1], tok); });
          }
          resolve(res);
        }, 55);
      });
    }
  };
})(window);
