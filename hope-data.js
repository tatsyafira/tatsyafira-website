/* =====================================================================
   Hope Circle · data & aturan (tanpa AI, tanpa biaya per anggota)
   Angka bertanda ASUMSI bisa Syafira ubah di SETTINGS.
   Data dicek terakhir: 5 Des 2026. Selalu konfirmasi di situs resmi.
   ===================================================================== */
(function () {
    "use strict";
    var CEFR = ["A1", "A2", "B1", "B2", "C1"];

    var SETTINGS = {
        hoursPerLevel: 120,        // ASUMSI: jam belajar untuk naik satu level CEFR (Inggris)
        germanHoursPerLevel: 180,  // ASUMSI: untuk bahasa Jerman
        testPrepHours: 40,         // ASUMSI: latihan mock sebelum tes resmi
        docsWeeks: 8,              // ASUMSI: minggu untuk esai, rekomendasi, dokumen
        maxCyclesAhead: 4
    };

    /* ---------- Program yang bisa dijadikan target ----------
       group: study (kuliah) / exchange / short / highschool
       targetCefr: 3 = B1, 4 = B2, 5 = C1. deadline: [tahun, bulan 0-11, tanggal]. est = perkiraan. */
    var PROGRAMS = [
        { id: "chevening", name: "Chevening", group: "study", country: "Inggris", degrees: ["S2"], targetCefr: 4, test: "IELTS 6.5", deadline: [2027, 9, 6], est: true, url: "https://www.chevening.org/scholarship/indonesia/",
          docs: ["Paspor", "Skor IELTS/TOEFL", "CV", "4 esai Chevening", "2 surat rekomendasi", "Unconditional offer kampus UK (paling lambat ±Juli)", "±2 tahun pengalaman kerja"] },
        { id: "gates", name: "Gates Cambridge", group: "study", country: "Inggris", degrees: ["S2", "S3"], targetCefr: 5, test: "IELTS 7.0+", deadline: [2027, 0, 6], est: false, url: "https://www.gatescambridge.org/",
          docs: ["Aplikasi kursus Cambridge (centang Gates)", "Esai Gates", "Transkrip", "3 surat rekomendasi", "Skor IELTS"] },
        { id: "clarendon", name: "Clarendon (Oxford)", group: "study", country: "Inggris", degrees: ["S2", "S3"], targetCefr: 5, test: "IELTS 7.0+", deadline: [2027, 0, 8], est: true, url: "https://www.ox.ac.uk/clarendon",
          docs: ["Aplikasi kursus Oxford sebelum deadline Des/Jan", "Statement of purpose", "Transkrip", "3 surat rekomendasi", "Skor IELTS/TOEFL"] },
        { id: "weidenfeld", name: "Weidenfeld-Hoffmann", group: "study", country: "Inggris", degrees: ["S2"], targetCefr: 5, test: "IELTS 7.0+", deadline: [2027, 0, 6], est: true, url: "https://www.ox.ac.uk/weidenfeld",
          docs: ["Aplikasi kursus Oxford yang termasuk daftar", "Esai tambahan Weidenfeld-Hoffmann", "Transkrip", "3 surat rekomendasi", "Bukti pengalaman kepemimpinan"] },
        { id: "jardine", name: "Jardine Foundation", group: "study", country: "Inggris", degrees: ["S2", "S3"], targetCefr: 5, test: "IELTS 7.0+", deadline: [2027, 5, 30], est: true, url: "https://www.jardine-foundation.org/scholarship-schemes",
          docs: ["Nominasi lewat kampus mitra (mis. UGM, ITB)", "Aplikasi Oxford/Cambridge", "Esai", "Surat rekomendasi", "Skor IELTS"] },
        { id: "fulbright", name: "Fulbright Master's", group: "study", country: "Amerika", degrees: ["S2"], targetCefr: 4, test: "TOEFL/IELTS", deadline: [2027, 1, 15], est: false, url: "https://www.aminef.or.id/",
          docs: ["Formulir AMINEF", "Skor TOEFL ITP/iBT, IELTS, atau Duolingo", "Esai tujuan studi", "3 surat rekomendasi", "Transkrip"] },
        { id: "lpdp", name: "LPDP", group: "study", country: "Mana saja", degrees: ["S2", "S3"], targetCefr: 4, test: "IELTS 6.5", deadline: [2027, 6, 31], est: true, url: "https://lpdp.kemenkeu.go.id/",
          docs: ["Skor IELTS/TOEFL", "Esai komitmen & kontribusi", "Surat rekomendasi", "LoA (jika sudah ada)", "Tes bakat skolastik"] },
        { id: "erasmus-mundus", name: "Erasmus Mundus", group: "study", country: "Eropa", degrees: ["S2"], targetCefr: 4, test: "IELTS 6.5", deadline: [2027, 0, 15], est: true, url: "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en",
          docs: ["Motivation letter", "CV Europass", "Transkrip", "2 surat rekomendasi", "Skor IELTS"] },
        { id: "stipendium-hungaricum", name: "Stipendium Hungaricum", group: "study", country: "Eropa", degrees: ["S1", "S2", "S3"], targetCefr: 4, test: "IELTS 6.0", deadline: [2027, 0, 15], est: true, url: "https://stipendiumhungaricum.hu/",
          docs: ["Motivation letter", "Transkrip", "Surat rekomendasi", "Sertifikat kesehatan", "Nominasi dari mitra Indonesia"] },
        { id: "turkiye-burslari", name: "Türkiye Bursları", group: "study", country: "Türkiye", degrees: ["S1", "S2", "S3"], targetCefr: 3, test: "Bahasa Inggris dasar", deadline: [2027, 1, 20], est: true, url: "https://turkiyeburslari.gov.tr/",
          docs: ["Formulir online", "Esai motivasi", "Transkrip", "Surat rekomendasi"] },
        { id: "gks", name: "GKS Korea (S2/S3)", group: "study", country: "Korea", degrees: ["S2", "S3"], targetCefr: 3, test: "TOPIK/IELTS", deadline: [2027, 2, 1], est: true, url: "https://www.studyinkorea.go.kr/",
          docs: ["Formulir NIIED", "Rencana studi", "Surat rekomendasi", "Sertifikat bahasa"] },
        { id: "csc", name: "CSC China", group: "study", country: "China", degrees: ["S1", "S2", "S3"], targetCefr: 3, test: "IELTS/HSK", deadline: [2027, 1, 14], est: false, url: "https://www.campuschina.org/",
          docs: ["Aplikasi online campuschina.org (kode agensi Indonesia 3602)", "Pre-admission letter (jika ada)", "Rencana studi", "2 surat rekomendasi"] },
        { id: "russia-quota", name: "Kuota Pemerintah Rusia", group: "study", country: "Rusia", degrees: ["S1", "S2", "S3"], targetCefr: 3, test: "Bahasa Inggris dasar (ada kelas persiapan bahasa Rusia)", deadline: [2027, 0, 15], est: true, url: "https://education-in-russia.com/",
          docs: ["Aplikasi online", "Ijazah & transkrip", "Paspor", "Sertifikat kesehatan"] },

        { id: "erasmus-exchange", name: "Erasmus+ semester Gugur (kuliah di Türkiye)", group: "exchange", country: "Eropa", degrees: ["exchange"], targetCefr: 4, test: "Tes bahasa kampus / IELTS / TOEFL", deadline: [2027, 2, 5], est: true, url: "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students",
          docs: ["Pantau pengumuman kantor Erasmus kampusmu (biasanya Februari–Maret)", "Daftar lewat portal TURNA (turnaportal.ua.gov.tr)", "Transkrip: IPK min. 2.20 (S1) / 2.50 (S2–S3)", "Ikut ujian bahasa kampus atau pakai skor IELTS/TOEFL", "Pilih kampus mitra jurusanmu", "Learning agreement setelah lolos"] },
        { id: "erasmus-spring", name: "Erasmus+ semester Semi (kuliah di Türkiye)", group: "exchange", country: "Eropa", degrees: ["exchange"], targetCefr: 4, test: "Tes bahasa kampus / IELTS / TOEFL", deadline: [2027, 10, 25], est: true, url: "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students",
          docs: ["Tidak semua kampus buka panggilan semester Semi, cek kantor Erasmus kampusmu", "Biasanya dibuka Oktober–November", "Daftar lewat portal TURNA (turnaportal.ua.gov.tr)", "Transkrip: IPK min. 2.20 (S1) / 2.50 (S2–S3)", "Ujian bahasa kampus atau skor IELTS/TOEFL", "Learning agreement setelah lolos"] },
        { id: "iisma", name: "IISMA", group: "exchange", country: "Luar negeri", degrees: ["exchange"], targetCefr: 4, test: "IELTS/TOEFL", deadline: [2027, 2, 15], est: true, url: "https://iisma.kemdikbud.go.id/",
          docs: ["Cek skema 2027 di situs resmi (skema pendanaan berubah)", "Skor bahasa Inggris", "Esai", "Surat rekomendasi kampus"] },
        { id: "yseali", name: "YSEALI Academic Fellowship", group: "short", country: "Amerika", degrees: ["short"], targetCefr: 4, test: "Wawancara bahasa Inggris", deadline: [2027, 5, 1], est: true, url: "https://id.usembassy.gov/",
          docs: ["Formulir online", "Esai tentang isu yang kamu pedulikan", "Bukti aktivitas sosial/kepemimpinan", "Wawancara bahasa Inggris"] },
        { id: "isfit", name: "ISFiT Trondheim", group: "short", country: "Norwegia", degrees: ["short"], targetCefr: 3, test: "Tanpa IELTS (esai bahasa Inggris)", deadline: [2028, 8, 15], est: true, url: "https://www.isfit.org/",
          docs: ["Esai motivasi dalam bahasa Inggris", "CV singkat", "Bukti status mahasiswa"] },
        { id: "korea-winter", name: "Korea Univ. Winter Campus", group: "short", country: "Korea", degrees: ["short"], targetCefr: 3, test: "Bahasa Inggris dasar", deadline: [2027, 10, 1], est: true, url: "https://iwc.korea.ac.kr/",
          docs: ["Formulir online", "Transkrip", "Biaya program (cari dana kampus/sponsor)"] },
        { id: "yes-flex", name: "KL-YES / FLEX Global (SMA)", group: "highschool", country: "Amerika", degrees: ["highschool"], targetCefr: 3, test: "Tes seleksi bahasa Inggris", deadline: [2027, 8, 15], est: true, url: "https://www.yesprograms.org/countries/indonesia",
          docs: ["Formulir pendaftaran", "Rapor", "Esai", "Izin orang tua", "Tes seleksi bertahap"] }
    ];

    /* ---------- Papan peluang (tampilan Peluang) ---------- */
    var OPPORTUNITIES = [
        ["Gates Cambridge", "Buka", "Inggris", "S2/S3", "S2", "Penuh", "Tutup 8 Des 2026 / 6 Jan 2027 (tergantung kursus)", "https://www.gatescambridge.org/", "gates", [2026, 11, 8]],
        ["Clarendon (Oxford)", "Buka", "Inggris", "S2/S3", "S2", "Penuh", "Ikut deadline kursus Des 2026 / Jan 2027", "https://www.ox.ac.uk/clarendon", "clarendon", [2027, 0, 8]],
        ["Weidenfeld-Hoffmann", "Buka", "Inggris", "S2", "S2", "Penuh + leadership", "Ikut deadline kursus, mis. 6 Jan 2027", "https://www.ox.ac.uk/weidenfeld", "weidenfeld", [2027, 0, 6]],
        ["Erasmus Mundus", "Buka", "Eropa", "S2", "S2", "Penuh", "Per program, kebanyakan sampai Jan 2027", "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en", "erasmus-mundus", [2027, 0, 15]],
        ["Fulbright Master's", "Buka", "Amerika", "S2", "S2", "Penuh", "Tutup 15 Feb 2027", "https://www.aminef.or.id/", "fulbright", [2027, 1, 15]],
        ["CSC China", "Buka", "China", "S1–S3", "S1", "Penuh", "Tutup 14 Feb 2027", "https://www.campuschina.org/", "csc", [2027, 1, 14]],
        ["Kuota Pemerintah Rusia", "Buka", "Rusia", "S1–S3", "S1", "Bebas biaya kuliah", "±15 Jan 2027 (cek kedutaan)", "https://education-in-russia.com/", "russia-quota", [2027, 0, 15]],
        ["Stipendium Hungaricum", "Cek", "Hungaria", "S1–S3", "S1", "Kuliah + tunjangan", "Perkiraan ±15 Jan 2027", "https://stipendiumhungaricum.hu/", "stipendium-hungaricum", [2027, 0, 15]],
        ["LPDP", "Segera", "Mana saja", "S2/S3", "S2", "Penuh", "Tahap 1 perkiraan Jan–Feb 2027", "https://lpdp.kemenkeu.go.id/", "lpdp", [2027, 1, 23]],
        ["Türkiye Bursları", "Segera", "Türkiye", "S1–S3", "S1", "Penuh", "Perkiraan 10 Jan – 20 Feb 2027", "https://turkiyeburslari.gov.tr/", "turkiye-burslari", [2027, 1, 20]],
        ["GKS Korea (S2/S3)", "Segera", "Korea", "S2/S3", "S2", "Penuh", "Biasanya Feb–Mar", "https://www.studyinkorea.go.kr/", "gks", [2027, 2, 1]],
        ["Chevening", "Tutup", "Inggris", "S2", "S2", "Penuh", "Dibuka lagi ±Agu 2027", "https://www.chevening.org/scholarship/indonesia/", "chevening", [2027, 9, 6]],
        ["Jardine Foundation", "Tutup", "Inggris", "S2/S3", "S2", "Penuh", "Lewat UGM/ITB ±Jun–Jul 2027", "https://www.jardine-foundation.org/scholarship-schemes", "jardine", [2027, 5, 30]],
        ["YSEALI Academic Fellowship", "Tutup", "Amerika", "Program 5 minggu", "Pendek", "Penuh", "Berikutnya ±pertengahan 2027", "https://id.usembassy.gov/", "yseali", [2027, 5, 1]],
        ["ISFiT Trondheim", "Tutup", "Norwegia", "Festival 10 hari", "Pendek", "Gratis + bantuan travel", "Festival berikutnya 2029", "https://www.isfit.org/", "isfit", [2028, 8, 15]],
        ["World Youth Festival", "Pantau", "Rusia", "Festival", "Pendek", "Biasanya ditanggung", "Pertemuan 2027–2029, festival besar 2030", "https://wyffest.com/en", null, null],
        ["Korea Univ. Winter Campus", "Tutup", "Korea", "Winter school", "Pendek", "Bayar sendiri", "Berikutnya Sep–Nov 2027", "https://iwc.korea.ac.kr/", "korea-winter", [2027, 10, 1]],
        ["Erasmus+ semester Gugur (mahasiswa di Türkiye)", "Segera", "Eropa", "Exchange 1–2 semester", "Exchange", "Hibah bulanan + travel", "Biasanya buka Feb, tutup ±awal Mar 2027 (tiap kampus beda, lewat TURNA)", "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students", "erasmus-exchange", [2027, 2, 5]],
        ["Erasmus+ semester Semi (mahasiswa di Türkiye)", "Tutup", "Eropa", "Exchange 1 semester", "Exchange", "Hibah bulanan + travel", "Biasanya Okt–Nov (sebagian kampus saja). Berikutnya ±Nov 2027", "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students", "erasmus-spring", [2027, 10, 25]],
        ["IISMA", "Cek", "Luar negeri", "Exchange 1 semester", "Exchange", "Skema berubah", "Belum ada info 2027", "https://iisma.kemdikbud.go.id/", "iisma", null],
        ["Global UGRAD", "Jeda", "Amerika", "Exchange 1 semester", "Exchange", "Penuh", "Diumumkan saat dibuka lagi", "https://www.aminef.or.id/grants-for-indonesians/fulbright-programs/fellowships/global-undergraduate-exchange-program", null, null],
        ["KL-YES / FLEX Global", "Tutup", "Amerika", "Pertukaran SMA", "SMA", "Penuh", "Putaran 2027 tutup ±15 Sep 2026", "https://www.yesprograms.org/countries/indonesia", "yes-flex", [2027, 8, 15]]
    ].map(function (o) {
        return { name: o[0], status: o[1], dest: o[2], kind: o[3], type: o[4], fund: o[5], when: o[6], url: o[7], target: o[8], sort: o[9] };
    });
    var OPP_CHECKED = "5 Des 2026";

    /* ---------- Bidang & portofolio ---------- */
    var PORTFOLIO_WHEN = ["2–3 tahun sebelum", "1–2 tahun sebelum", "1 tahun sebelum", "6 bulan sebelum"];
    var FIELDS = {
        bisnis: { label: "Bisnis & Ekonomi", programs: "MSc Finance, Economics, Management, MBA",
            S1: ["Ikut lomba business case (mis. tingkat nasional)", "Pengurus himpunan atau organisasi kampus", "Magang di startup/UMKM, catat dampaknya dengan angka", "Proyek sosial kecil: literasi keuangan di desamu"],
            S2: ["1–2 tahun kerja di bidang finance/ekonomi", "Riset kecil: tulis analisis data ekonomi daerahmu", "Publikasi artikel opini atau paper konferensi", "Pegang proyek yang bisa diceritakan dengan angka"],
            S3: ["Rumuskan pertanyaan riset dan proposal 3–5 halaman", "Publikasi di jurnal atau konferensi", "Hubungi calon supervisor dengan proposal singkat", "Jadi asisten riset dosen"] },
        teknik: { label: "Teknik & IT", programs: "MSc Computer Science, Data Science, Engineering",
            S1: ["Ikut hackathon atau kompetisi coding", "Bangun 2–3 proyek di GitHub", "Magang teknis", "Ajar coding gratis di komunitas"],
            S2: ["Kerja 1–2 tahun sebagai engineer/analis", "Proyek riset dengan dosen", "Portofolio proyek dengan hasil terukur", "Sertifikasi teknis yang relevan"],
            S3: ["Proposal riset dengan metode jelas", "Paper di konferensi", "Kontak calon supervisor", "Asisten riset lab"] },
        kesehatan: { label: "Kesehatan", programs: "MPH Public Health, Nursing, Global Health",
            S1: ["Relawan kesehatan masyarakat", "Lomba karya tulis kesehatan", "Organisasi kampus bidang kesehatan", "Kampanye edukasi di daerahmu"],
            S2: ["Pengalaman kerja klinis atau program kesehatan", "Riset data kesehatan daerah", "Proyek komunitas dengan hasil terukur", "Pelatihan atau sertifikasi tambahan"],
            S3: ["Proposal riset kesehatan", "Publikasi", "Kontak supervisor", "Kolaborasi dengan dinas/RS"] },
        pendidikan: { label: "Pendidikan", programs: "MA Education, TESOL, Education Policy",
            S1: ["Mengajar sukarela", "Lomba esai pendidikan", "Program literasi di desa", "Organisasi kampus"],
            S2: ["Pengalaman mengajar 1–2 tahun", "Riset kecil di kelasmu", "Bangun program belajar dengan data peserta", "Tulis artikel pendidikan"],
            S3: ["Proposal riset pendidikan", "Publikasi", "Kontak supervisor", "Kolaborasi dengan sekolah"] },
        sosial: { label: "Sosial & Kebijakan", programs: "MPP Public Policy, International Relations, Development",
            S1: ["Model UN atau lomba debat", "Forum pemuda internasional", "Proyek sosial di komunitas", "Magang di NGO/pemerintah"],
            S2: ["Kerja di NGO, pemerintah, atau think tank", "Tulis policy brief", "Pimpin program dampak sosial", "Presentasi di forum internasional"],
            S3: ["Proposal riset kebijakan", "Publikasi", "Kontak supervisor", "Asisten riset"] },
        seni: { label: "Seni & Desain", programs: "MA Design, Media, Creative Industries",
            S1: ["Ikut lomba desain/karya", "Bangun portofolio online", "Pameran atau proyek kolaborasi", "Kerja lepas kecil"],
            S2: ["Pengalaman kerja kreatif", "Portofolio 10–15 karya terbaik", "Proyek dengan klien nyata", "Tulis refleksi proses kreatif"],
            S3: ["Proposal riset berbasis praktik", "Publikasi atau pameran", "Kontak supervisor", "Residensi seni"] }
    };

    /* ---------- Target bahasa (untuk "Naikkan bahasa Inggrisku" & "Kerja di luar negeri") ---------- */
    var LANG_TARGETS = [
        { id: "cefr-B1", label: "Level B1", cefr: 3, lang: "en" },
        { id: "cefr-B2", label: "Level B2", cefr: 4, lang: "en" },
        { id: "cefr-C1", label: "Level C1", cefr: 5, lang: "en" },
        { id: "ielts-6.0", label: "IELTS 6.0", cefr: 4, test: "IELTS", lang: "en" },
        { id: "ielts-6.5", label: "IELTS 6.5", cefr: 4, test: "IELTS", lang: "en" },
        { id: "ielts-7.0", label: "IELTS 7.0", cefr: 5, test: "IELTS", lang: "en" },
        { id: "toefl-80", label: "TOEFL iBT 80", cefr: 4, test: "TOEFL", lang: "en" },
        { id: "toefl-100", label: "TOEFL iBT 100", cefr: 5, test: "TOEFL", lang: "en" },
        { id: "de-B1", label: "Deutsch B1", cefr: 3, lang: "de" },
        { id: "de-B2", label: "Deutsch B2 (mis. perawat)", cefr: 4, lang: "de" }
    ];

    var WEEK = 6048e5;
    function day0(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
    function addWeeks(d, w) { var x = new Date(d); x.setDate(x.getDate() + Math.round(w * 7)); return x; }
    function fmt(d) { return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }); }
    function fmtS(d) { return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }); }
    function fmtM(d) { return d.toLocaleDateString("id-ID", { month: "long", year: "numeric" }); }
    function dl(a) { return new Date(a[0], a[1], a[2]); }

    /* ---------- Rencana kuliah / exchange ---------- */
    function planProgram(p) {
        var s = PROGRAMS.filter(function (x) { return x.id === p.programId; })[0];
        var start = day0(p.today || new Date());
        var lvl = p.cefrIndex + 1;
        var gap = Math.max(0, s.targetCefr - lvl);
        var exam = /IELTS|TOEFL/.test(s.test) && !/Tanpa/.test(s.test);   // perlu tes resmi?
        var langHours = gap * SETTINGS.hoursPerLevel + (exam ? SETTINGS.testPrepHours : 10);
        var langWeeks = Math.ceil(langHours / p.hoursPerWeek);
        var docsW = s.group === "study" ? SETTINGS.docsWeeks : 4;
        var needWeeks = langWeeks + docsW;
        var deadline = dl(s.deadline), weeksLeft = Math.floor((deadline - start) / WEEK), rolled = 0;
        while ((needWeeks > weeksLeft || weeksLeft < 1) && rolled < SETTINGS.maxCyclesAhead) {
            deadline = new Date(deadline.getFullYear() + 1, deadline.getMonth(), deadline.getDate());
            weeksLeft = Math.floor((deadline - start) / WEEK); rolled++;
        }
        for (var k = 0; k < (p.extraYears || 0); k++) { deadline = new Date(deadline.getFullYear() + 1, deadline.getMonth(), deadline.getDate()); weeksLeft = Math.floor((deadline - start) / WEEK); rolled++; }
        var nearestWeeks = Math.floor((dl(s.deadline) - start) / WEEK);
        var hoursForNearest = nearestWeeks - docsW > 0 ? Math.ceil(langHours / (nearestWeeks - docsW)) : Infinity;

        var total = Math.max(weeksLeft, needWeeks), raw = [];
        if (langWeeks > 0) raw.push({ name: gap ? "Naik ke " + CEFR[s.targetCefr - 1] : "Latihan tes & bahasa", weeks: langWeeks });
        if (s.group === "study" && exam) {
            raw.push({ name: "Tes resmi (" + s.test + ")", weeks: 2 });
            raw.push({ name: "Esai & dokumen", weeks: docsW - 2 });
        } else raw.push({ name: "Esai, dokumen & seleksi", weeks: docsW });
        raw.push({ name: "Kirim & wawancara", weeks: Math.max(1, total - langWeeks - docsW), last: true });
        var off = 0;
        var phases = raw.map(function (r) {
            var o = { name: r.name, weeks: r.weeks, from: addWeeks(start, off), to: r.last ? deadline : addWeeks(start, off + r.weeks) };
            off += r.weeks; return o;
        });

        var backup = PROGRAMS.filter(function (x) {
            return x.id !== s.id && x.group === s.group && x.targetCefr <= lvl + 1 && (!p.degree || x.degrees.indexOf(p.degree) >= 0);
        }).sort(function (a, b) { return dl(a.deadline) - dl(b.deadline); })[0] || null;

        return { program: s, exam: exam, gap: gap, langHours: langHours, langWeeks: langWeeks, docsW: docsW, needWeeks: needWeeks,
            weeksLeft: weeksLeft, deadline: deadline, rolled: rolled, realistic: rolled === 0,
            estimate: s.est || rolled > 0, hoursForNearest: hoursForNearest, phases: phases, backup: backup,
            targetLabel: CEFR[s.targetCefr - 1], start: start };
    }

    /* ---------- Rencana bahasa (Inggris / Jerman) ---------- */
    function planLanguage(p) {
        var t = LANG_TARGETS.filter(function (x) { return x.id === p.targetId; })[0];
        var start = day0(p.today || new Date());
        var perLevel = t.lang === "de" ? SETTINGS.germanHoursPerLevel : SETTINGS.hoursPerLevel;
        var gap = Math.max(0, t.cefr - (p.cefrIndex + 1));
        var prep = t.test ? SETTINGS.testPrepHours : 0;
        var hours = Math.max(gap * perLevel + prep, 10);
        var needWeeks = Math.max(1, Math.ceil(hours / p.hoursPerWeek));
        var verdict = "suggested", weeksLeft = null, hoursNeeded = p.hoursPerWeek, end = addWeeks(start, needWeeks);
        if (p.targetDate) {
            end = day0(p.targetDate);
            weeksLeft = Math.max(0, Math.floor((end - start) / WEEK));
            hoursNeeded = weeksLeft ? Math.ceil(hours / weeksLeft) : Infinity;
            verdict = needWeeks <= weeksLeft ? "realistic" : hoursNeeded <= 25 ? "raise" : "move";
        }
        var pace = verdict === "raise" ? hoursNeeded : p.hoursPerWeek;
        var phases = [], off = 0;
        for (var lv = p.cefrIndex + 2; lv <= t.cefr; lv++) {
            var w = Math.ceil(perLevel / pace);
            phases.push({ name: "Naik ke " + CEFR[lv - 1] + (t.lang === "de" ? " (Deutsch)" : ""), weeks: w, from: addWeeks(start, off), to: addWeeks(start, off + w), check: "Level test menunjukkan " + CEFR[lv - 1] });
            off += w;
        }
        if (t.test) {
            var tw = Math.ceil(prep / pace);
            phases.push({ name: "Latihan mock " + t.test, weeks: tw, from: addWeeks(start, off), to: addWeeks(start, off + tw), check: "Mock " + t.test + " 2× berturut-turut di " + t.label.split(" ").pop() });
            off += tw;
            phases.push({ name: "Tes resmi " + t.test, weeks: 2, from: addWeeks(start, off), to: addWeeks(start, off + 2), check: "Skor resmi " + t.label });
        }
        if (!phases.length) phases.push({ name: "Pertahankan & asah", weeks: needWeeks, from: start, to: addWeeks(start, needWeeks), check: "Latihan rutin tiap minggu" });
        return { target: t, gap: gap, hours: hours, needWeeks: needWeeks, weeksLeft: weeksLeft, verdict: verdict,
            hoursNeeded: hoursNeeded, end: end, suggestedEnd: addWeeks(start, needWeeks), phases: phases, start: start };
    }

    /* ---------- Misi mingguan (terukur, tertaut ke halaman) ---------- */
    var MISSION_BANK = {
        grammar: [
            { t: "Ikut Grammar Challenge Senin (25 soal)", link: "tantangan.html#grammar", min: 5, auto: true },
            { t: "Selesaikan 2 set Grammar Practice", link: "grammar-practice.html", min: 40, auto: true },
            { t: "Pelajari 1 bab Learn 12 Tenses", link: "learn-12-tenses.html", min: 30, auto: true },
            { t: "Ikut Vocab Challenge Rabu (20 kata)", link: "tantangan.html#vocab", min: 5, auto: true },
            { t: "Tulis 5 kalimat pakai grammar minggu ini", link: null, min: 15 }
        ],
        vocab: [
            { t: "Ikut Vocab Challenge Rabu (20 kata)", link: "tantangan.html#vocab", min: 5, auto: true },
            { t: "Selesaikan 3 set Vocabulary Practice", link: "vocabulary-practice.html", min: 30, auto: true },
            { t: "Pelajari 1 bab Learn Vocab", link: "learn-vocab.html", min: 30, auto: true },
            { t: "Ikut Grammar Challenge Senin (25 soal)", link: "tantangan.html#grammar", min: 5, auto: true },
            { t: "Pakai 10 kata baru dalam kalimatmu sendiri", link: null, min: 20 }
        ],
        test: [
            { t: "Kerjakan 1 mock test penuh (Full Access)", link: "test-prep.html", min: 160, auto: true },
            { t: "Review semua jawaban salah dari mock terakhir", link: null, min: 40 },
            { t: "Ikut Writing Challenge Jumat (3 menit)", link: "tantangan.html#writing", min: 5, auto: true },
            { t: "Improv Speaking: jawab 3 pertanyaan sampai timer habis", link: "improv-speaking.html", min: 20, auto: true },
            { t: "Ikut Grammar Challenge Senin (25 soal)", link: "tantangan.html#grammar", min: 5, auto: true }
        ],
        docs: [
            { t: "Tulis 300 kata draft esai", link: null, min: 60 },
            { t: "Catat 1 pengalaman: apa perannya & hasil terukurnya", link: null, min: 15 },
            { t: "Ikut Writing Challenge Jumat (3 menit)", link: "tantangan.html#writing", min: 5, auto: true },
            { t: "Hubungi 1 calon pemberi rekomendasi", link: null, min: 15 },
            { t: "Cek ulang syarat di situs resmi & catat yang kurang", link: null, min: 20 }
        ],
        german: [
            { t: "Pelajari 1 bab bahasa Jerman", link: "belajar-jerman.html", min: 45 },
            { t: "Hafalkan 30 kata Jerman baru (pakai flashcard)", link: null, min: 30 },
            { t: "Dengar 1 podcast/video Jerman 15 menit", link: null, min: 15 },
            { t: "Tulis 5 kalimat tentang hari kerjamu dalam bahasa Jerman", link: null, min: 20 },
            { t: "Latihan bicara 10 menit (rekam dirimu)", link: null, min: 10 }
        ]
    };
    function missionCount(h) { return h < 3 ? 2 : h <= 6 ? 3 : 5; }
    function weekIndex(d) { var x = day0(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return Math.floor(x / WEEK); }
    function weekStart(d) { var x = day0(d || new Date()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
    function missions(focus, hoursPerWeek, today) {
        if (focus === "lang") focus = weekIndex(today || new Date()) % 2 ? "vocab" : "grammar"; // gantian tiap minggu
        return (MISSION_BANK[focus] || MISSION_BANK.grammar).slice(0, missionCount(hoursPerWeek));
    }

    window.HC = { CEFR: CEFR, SETTINGS: SETTINGS, PROGRAMS: PROGRAMS, OPPORTUNITIES: OPPORTUNITIES, OPP_CHECKED: OPP_CHECKED,
        FIELDS: FIELDS, PORTFOLIO_WHEN: PORTFOLIO_WHEN, LANG_TARGETS: LANG_TARGETS,
        planProgram: planProgram, planLanguage: planLanguage, missions: missions, weekStart: weekStart,
        addWeeks: addWeeks, fmt: fmt, fmtS: fmtS, fmtM: fmtM, dl: dl };
})();
