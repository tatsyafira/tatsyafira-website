/* =====================================================================
   Hope Circle · data & aturan (tanpa AI, tanpa biaya per anggota)
   Angka bertanda ASUMSI bisa Syafira ubah di SETTINGS.
   Data dicek terakhir: 7 Des 2026 (audit kelayakan WNI). Selalu konfirmasi di situs resmi.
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
        { id: "lpdp", name: "LPDP", group: "study", country: "Mana saja", degrees: ["S2", "S3"], targetCefr: 4, test: "IELTS 6.5", deadline: [2027, 1, 23], est: true, url: "https://lpdp.kemenkeu.go.id/",
          docs: ["Skor IELTS/TOEFL", "Esai komitmen & kontribusi", "Surat rekomendasi", "LoA (jika sudah ada)", "Tes bakat skolastik"] },
        { id: "erasmus-mundus", name: "Erasmus Mundus", group: "study", country: "Eropa", degrees: ["S2"], targetCefr: 4, test: "IELTS 6.5", deadline: [2027, 0, 15], est: true, url: "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en",
          docs: ["Motivation letter", "CV Europass", "Transkrip", "2 surat rekomendasi", "Skor IELTS"] },
        { id: "stipendium-hungaricum", name: "Stipendium Hungaricum", group: "study", country: "Hungaria", degrees: ["S1", "S2", "S3"], targetCefr: 4, test: "IELTS 6.0", deadline: [2027, 0, 15], est: true, url: "https://stipendiumhungaricum.hu/",
          docs: ["Motivation letter", "Transkrip", "Surat rekomendasi", "Sertifikat kesehatan", "Nominasi dari mitra Indonesia"] },
        { id: "turkiye-burslari", name: "Türkiye Bursları", group: "study", country: "Türkiye", degrees: ["S1", "S2", "S3"], targetCefr: 3, test: "Bahasa Inggris dasar", deadline: [2027, 1, 20], est: true, url: "https://turkiyeburslari.gov.tr/",
          docs: ["Formulir online", "Esai motivasi", "Transkrip", "Surat rekomendasi"] },
        { id: "gks", name: "GKS Korea (S2/S3)", group: "study", country: "Korea", degrees: ["S2", "S3"], targetCefr: 3, test: "TOPIK/IELTS", deadline: [2027, 2, 1], est: true, url: "https://www.studyinkorea.go.kr/",
          docs: ["Formulir NIIED", "Rencana studi", "Surat rekomendasi", "Sertifikat bahasa"] },
        { id: "csc", name: "CSC China", group: "study", country: "China", degrees: ["S1", "S2", "S3"], targetCefr: 3, test: "IELTS/HSK", deadline: [2027, 1, 14], est: false, url: "https://www.campuschina.org/",
          docs: ["Aplikasi online campuschina.org (kode agensi Indonesia 3602)", "Pre-admission letter (jika ada)", "Rencana studi", "2 surat rekomendasi"] },
        { id: "russia-quota", name: "Kuota Pemerintah Rusia", group: "study", country: "Rusia", degrees: ["S1", "S2", "S3"], targetCefr: 3, test: "Bahasa Inggris dasar (ada kelas persiapan bahasa Rusia)", deadline: [2026, 11, 15], est: true, url: "https://education-in-russia.com/",
          docs: ["Aplikasi online", "Ijazah & transkrip", "Paspor", "Sertifikat kesehatan"] },

        { id: "erasmus-exchange", name: "Erasmus+ semester Gugur (kuliah di Türkiye)", group: "exchange", country: "Eropa", degrees: ["exchange"], targetCefr: 4, test: "Tes bahasa kampus / IELTS / TOEFL", deadline: [2027, 2, 5], est: true, url: "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students",
          docs: ["Pantau pengumuman kantor Erasmus kampusmu (biasanya Februari–Maret)", "Daftar lewat portal TURNA (turnaportal.ua.gov.tr)", "Transkrip: IPK min. 2.20 (S1) / 2.50 (S2–S3)", "Ikut ujian bahasa kampus atau pakai skor IELTS/TOEFL", "Pilih kampus mitra jurusanmu", "Learning agreement setelah lolos"] },
        { id: "erasmus-spring", name: "Erasmus+ semester Semi (kuliah di Türkiye)", group: "exchange", country: "Eropa", degrees: ["exchange"], targetCefr: 4, test: "Tes bahasa kampus / IELTS / TOEFL", deadline: [2027, 10, 25], est: true, url: "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students",
          docs: ["Tidak semua kampus buka panggilan semester Semi, cek kantor Erasmus kampusmu", "Biasanya dibuka Oktober–November", "Daftar lewat portal TURNA (turnaportal.ua.gov.tr)", "Transkrip: IPK min. 2.20 (S1) / 2.50 (S2–S3)", "Ujian bahasa kampus atau skor IELTS/TOEFL", "Learning agreement setelah lolos"] },
        { id: "erasmus-icm", name: "Erasmus+ exchange (kampus Indonesia)", group: "exchange", country: "Eropa", degrees: ["exchange"], targetCefr: 4, test: "IELTS/TOEFL (syarat kampus tujuan)", deadline: [2027, 2, 31], est: true, url: "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students",
          docs: ["Tanya kantor internasional kampusmu: punya kerja sama Erasmus+ dengan kampus Eropa mana?", "Seleksinya lewat kampusmu sendiri, bukan daftar langsung ke Erasmus", "Jadwal tiap kampus beda, pantau pengumuman kantor internasional", "Skor IELTS/TOEFL sesuai syarat kampus tujuan", "Motivation letter dan transkrip", "Learning agreement setelah terpilih"] },
        { id: "global-ugrad", name: "Global UGRAD", group: "exchange", country: "Amerika", degrees: ["exchange"], targetCefr: 4, test: "Bahasa Inggris (tes dari AMINEF)", deadline: [2027, 0, 11], est: false, url: "https://www.aminef.or.id/grants-for-indonesians/fulbright-programs/fellowships/global-undergraduate-exchange-program/",
          docs: ["Mahasiswa S1/D4 aktif, sudah selesai min. 1 semester", "Usia min. 18 tahun per 1 Agustus 2027", "Formulir online AMINEF", "Esai", "Transkrip", "Surat rekomendasi"] },
        { id: "garuda", name: "Beasiswa Garuda (Kemdiktisaintek)", group: "study", country: "Mana saja", degrees: ["S1", "S2"], targetCefr: 4, test: "SAT min. 1.200 atau tes skolastik nasional + IELTS/TOEFL", deadline: [2027, 0, 4], est: false, url: "https://beasiswagaruda.kemdiktisaintek.go.id/",
          docs: ["WNI, kelas 12 tahun ajaran 2026/2027 (jalur S1 Luar Negeri)", "Tidak perlu LoA saat daftar", "Pilih 1 dari 10 bidang prioritas, 424 kampus di 41 negara", "Rapor + sertifikat bahasa", "Tes skolastik 18–22 Jan 2027", "Daftar lewat portal LPDP"] },
        { id: "bim", name: "Beasiswa Indonesia Maju (BIM)", group: "study", country: "Mana saja", degrees: ["S1", "S2"], targetCefr: 4, test: "IELTS/TOEFL iBT (+ SAT untuk S1, cek panduan)", deadline: [2027, 5, 5], est: true, url: "https://bim-pusatprestasinasional.kemdikbud.go.id/",
          docs: ["Jalur gelar S1/S2 luar negeri + jalur Persiapan S1 (mulai kelas 11)", "Prestasi lomba/talenta", "LoA unconditional (jalur gelar)", "Sertifikat IELTS/TOEFL", "Cek apakah dibuka lagi: sebagian jalur S1 kini lewat Beasiswa Garuda"] },
        { id: "bpi", name: "Beasiswa Pendidikan Indonesia (BPI)", group: "study", country: "Mana saja", degrees: ["S1", "S2", "S3"], targetCefr: 4, test: "IELTS/TOEFL (luar negeri)", deadline: [2027, 5, 30], est: true, url: "https://beasiswa.kemdikbud.go.id/",
          docs: ["Pilih kampus dari daftar prioritas BPI", "LoA unconditional (S1 luar negeri)", "Ijazah/rapor + transkrip", "Sertifikat bahasa", "Esai + rekomendasi"] },
        { id: "bib", name: "Beasiswa Indonesia Bangkit (Kemenag)", group: "study", country: "Mana saja", degrees: ["S1", "S2", "S3"], targetCefr: 4, test: "IELTS/TOEFL (luar negeri & double degree)", deadline: [2027, 4, 31], est: true, url: "https://beasiswa.kemenag.go.id/",
          docs: ["Ada S2/S3 luar negeri dan Master Double Degree (1 tahun Indonesia + 1 tahun luar negeri, mis. Edinburgh, London)", "Ijazah + transkrip", "Sertifikat bahasa", "Esai", "Asesmen akademik & psikologi"] },
        { id: "great", name: "GREAT Scholarships Indonesia (UK)", group: "study", country: "Inggris", degrees: ["S2"], targetCefr: 4, test: "IELTS 6.5 (umumnya)", deadline: [2027, 3, 30], est: true, url: "https://study-uk.britishcouncil.org/scholarships-funding/great-scholarships/indonesia",
          docs: ["Master taught 1 tahun di kampus peserta (Inggris, Skotlandia, Wales, Irlandia Utara)", "Offer dari kampusnya", "Daftar beasiswa ke kampus masing-masing", "Esai", "Nilai: ±£10.000 potongan biaya kuliah"] },
        { id: "kaust", name: "KAUST Fellowship", group: "study", country: "Arab Saudi", degrees: ["S2", "S3"], targetCefr: 4, test: "IELTS 6.5 / TOEFL 79 (umumnya)", deadline: [2027, 0, 3], est: false, url: "https://admissions.kaust.edu.sa/",
          docs: ["Cukup daftar admission, fellowship otomatis untuk yang diterima", "Ijazah + transkrip", "Statement of purpose", "3 surat rekomendasi", "CV", "Skor IELTS/TOEFL", "Tanpa biaya pendaftaran"] },
        { id: "manaaki", name: "Manaaki New Zealand", group: "study", country: "Selandia Baru", degrees: ["S2", "S3"], targetCefr: 4, test: "IELTS 6.5 (umumnya)", deadline: [2027, 3, 10], est: true, url: "https://www.nzscholarships.govt.nz/",
          docs: ["Daftar online saat jendela buka (±Mar–Apr)", "Ijazah S1 + transkrip", "Min. 2 tahun pengalaman kerja (cek syarat Indonesia)", "Esai rencana kontribusi", "2 referensi", "Wajib pulang 2 tahun setelah lulus"] },
        { id: "goi-ies", name: "Government of Ireland (GOI-IES)", group: "study", country: "Irlandia", degrees: ["S2", "S3"], targetCefr: 4, test: "IELTS 6.5 (syarat kampus)", deadline: [2027, 2, 12], est: true, url: "https://hea.ie/goi-ies/",
          docs: ["Offer (boleh conditional) dari kampus Irlandia", "Esai", "2 referensi", "Transkrip", "Beasiswa €10.000 + bebas biaya kuliah"] },
        { id: "eiffel", name: "France Excellence Eiffel", group: "study", country: "Prancis", degrees: ["S2", "S3"], targetCefr: 4, test: "Bahasa Inggris atau Prancis (sesuai program)", deadline: [2027, 10, 15], est: true, url: "https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence",
          docs: ["Daftar lewat kampus Prancis, bukan langsung", "Batas internal kampus biasanya Nov", "Transkrip", "CV", "Surat motivasi", "Surat rekomendasi"] },
        { id: "taiwan-moe", name: "Taiwan Scholarship (MOE)", group: "study", country: "Taiwan", degrees: ["S1", "S2", "S3"], targetCefr: 4, test: "TOEFL/IELTS atau TOCFL", deadline: [2027, 2, 31], est: true, url: "https://taiwanscholarship.moe.gov.tw/",
          docs: ["Daftar lewat TETO Jakarta (±Feb–Mar)", "Juga daftar ke kampus Taiwan sendiri", "Ijazah + transkrip", "Rencana studi", "2 surat rekomendasi", "Sertifikat bahasa"] },
        { id: "brunei", name: "Brunei Darussalam Government", group: "study", country: "Brunei", degrees: ["S1", "S2"], targetCefr: 4, test: "IELTS 6.0 (umumnya)", deadline: [2027, 1, 15], est: true, url: "https://www.mfa.gov.bn/",
          docs: ["Daftar lewat portal Kemlu Brunei", "Usia maks. 25 tahun untuk S1", "Rapor/ijazah + transkrip", "Skor IELTS/TOEFL", "Surat rekomendasi"] },
        { id: "asean-sg", name: "ASEAN Undergraduate Scholarship (Singapura)", group: "study", country: "Singapura", degrees: ["S1"], targetCefr: 4, test: "Syarat bahasa Inggris kampus (SAT/IELTS/TOEFL sesuai kampus)", deadline: [2027, 1, 23], est: true, url: "https://nus.edu.sg/oam/scholarships/scholarships-for-freshmen-international-students/asean-undergraduate-scholarship",
          docs: ["Cukup daftar S1 di NUS/NTU/SMU/SIT", "Nilai rapor + ijazah SMA", "Prestasi & organisasi", "Esai/wawancara kampus"] },
        { id: "schwarzman", name: "Schwarzman Scholars", group: "study", country: "China", degrees: ["S2"], targetCefr: 5, test: "Bahasa Inggris (tanpa tes wajib bagi lulusan berbahasa Inggris)", deadline: [2027, 8, 15], est: true, url: "https://www.schwarzmanscholars.org/admissions/",
          docs: ["Master 1 tahun di Tsinghua", "Usia 18–28", "Esai kepemimpinan", "3 surat rekomendasi", "Video", "Wawancara"] },
        { id: "knight-hennessy", name: "Knight-Hennessy (Stanford)", group: "study", country: "Amerika", degrees: ["S2", "S3"], targetCefr: 5, test: "TOEFL (sesuai program Stanford)", deadline: [2027, 9, 6], est: true, url: "https://knight-hennessy.stanford.edu/",
          docs: ["Daftar KHS + daftar program Stanford", "Lulus S1 maks. 7 tahun lalu", "Esai", "Surat rekomendasi", "Video"] },
        { id: "yseali", name: "YSEALI Academic Fellowship", group: "short", country: "Amerika", degrees: ["short"], targetCefr: 4, test: "Wawancara bahasa Inggris", deadline: [2027, 9, 12], est: true, url: "https://id.usembassy.gov/",
          docs: ["Formulir online", "Esai tentang isu yang kamu pedulikan", "Bukti aktivitas sosial/kepemimpinan", "Wawancara bahasa Inggris"] },
        { id: "isfit", name: "ISFiT Trondheim", group: "short", country: "Norwegia", degrees: ["short"], targetCefr: 3, test: "Tanpa IELTS (esai bahasa Inggris)", deadline: [2028, 8, 15], est: true, url: "https://www.isfit.org/",
          docs: ["Esai motivasi dalam bahasa Inggris", "CV singkat", "Bukti status mahasiswa"] },
        { id: "kek-summer", name: "Sokendai KEK Summer Student Program", group: "short", country: "Jepang", degrees: ["short"], targetCefr: 4, test: "Bahasa Inggris (tanpa sertifikat wajib)", deadline: [2027, 1, 26], est: true, url: "https://www.kek.jp/en/education/sokendai/ssp/",
          docs: ["Untuk mahasiswa S1/S2 bidang fisika, teknik, atau komputer", "Formulir aplikasi KEK", "Esai minat riset", "Transkrip", "Surat rekomendasi dosen"] },
        { id: "sakura-science", name: "Sakura Science (JST)", group: "short", country: "Jepang", degrees: ["short"], targetCefr: 3, test: "Bahasa Inggris dasar", deadline: [2027, 3, 1], est: true, url: "https://ssp.jst.go.jp/en/program",
          docs: ["Yang mendaftar adalah kampus atau lab di Jepang, bukan kamu langsung", "Tanya dosenmu: punya kenalan profesor atau lab di Jepang?", "Atau tanya kantor internasional kampusmu soal program Sakura Science", "CV dan transkrip untuk diseleksi kampus"] },
        { id: "chinese-bridge", name: "Chinese Bridge Summer Camp", group: "short", country: "China", degrees: ["short"], targetCefr: 3, test: "HSK dasar (sebagian program)", deadline: [2027, 3, 30], est: true, url: "https://www.chinese.cn/",
          docs: ["Cek apakah kampusmu punya Confucius Institute atau kerja sama dengan kampus China", "Pantau pengumuman kantor internasional (biasanya April–Mei)", "Sertifikat HSK kalau diminta", "Formulir dan wawancara"] },
        { id: "korea-winter", name: "Korea Univ. Winter Campus", group: "short", country: "Korea", degrees: ["short"], targetCefr: 3, test: "Bahasa Inggris dasar", deadline: [2027, 10, 1], est: true, url: "https://iwc.korea.ac.kr/",
          docs: ["Formulir online", "Transkrip", "Biaya program (cari dana kampus/sponsor)"] },

        /* ---------- Magang & riset luar negeri ---------- */
        { id: "utrip", name: "UTokyo Research Internship (UTRIP)", group: "internship", country: "Jepang", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris (sertifikat kalau diminta)", deadline: [2026, 11, 25], est: false, url: "https://www.s.u-tokyo.ac.jp/en/utrip/",
          docs: ["Mahasiswa S1 yang sudah selesai min. 1 tahun, bidang sains (fisika, kimia, biologi, astronomi, dll.)", "Pilih sampai 2 lab di Graduate School of Science", "CV dan transkrip", "Surat rekomendasi dosen (link dikirim setelah kamu submit, jadi daftar lebih awal)", "Ada beasiswa UTRIP/FUTI, tapi belum tentu menutup semua biaya"] },
        { id: "amgen-japan", name: "Amgen Scholars Japan (Kyoto / UTokyo)", group: "internship", country: "Jepang", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris", deadline: [2027, 1, 1], est: false, url: "https://www.opir.kyoto-u.ac.jp/study/en/curriculum/amgenscholars",
          docs: ["Mahasiswa S1 bidang sains/biologi/kimia di kampus Asia (termasuk Indonesia)", "Formulir online", "Esai minat riset", "Transkrip", "2 surat rekomendasi", "Sebagian kandidat diminta video singkat"] },
        { id: "eth-ssrf", name: "ETH Zurich Summer Research Fellowship", group: "internship", country: "Swiss", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris (dicek saat wawancara)", deadline: [2026, 11, 16], est: false, url: "https://inf.ethz.ch/studies/summer-research-fellowship.html",
          docs: ["Mahasiswa S1/S2 ilmu komputer atau bidang dekat", "Daftar lewat SiROP", "CV dan transkrip", "Motivation letter", "Surat rekomendasi"] },
        { id: "cern-summer", name: "CERN Summer Student Programme", group: "internship", country: "Swiss", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris", deadline: [2027, 0, 21], est: false, url: "https://home.cern/summer-student-programme",
          docs: ["Mahasiswa S1/S2 fisika, teknik, atau komputer (bukan S3)", "Indonesia ikut jalur negara non-anggota CERN (8 minggu)", "Daftar di careers.cern", "CV dan transkrip", "Motivation letter", "Surat rekomendasi"] },
        { id: "oist-intern", name: "OIST Research Internship", group: "internship", country: "Jepang", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris", deadline: [2027, 4, 31], est: true, url: "https://admissions.oist.jp/oist-research-internship-program-description",
          docs: ["Mahasiswa 2 tahun terakhir S1, atau S2 (bukan S3)", "4–6 bulan di Okinawa, seleksi 2 kali setahun", "CV dan statement of interest (formulir OIST)", "1 surat rekomendasi", "Biaya pendaftaran ¥3.000"] },
        { id: "kaust-vsrp", name: "KAUST Visiting Student Research Program", group: "internship", country: "Arab Saudi", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris", deadline: [2027, 2, 1], est: true, url: "https://admissions.kaust.edu.sa/study/internships",
          docs: ["Mahasiswa S1 tahun ke-3/4 atau S2 bidang STEM", "IPK tinggi (sering disebut min. 3.5)", "CV dan transkrip", "Pilih profesor/lab tujuan", "Surat rekomendasi"] },
        { id: "erasmus-traineeship", name: "Erasmus+ Traineeship (magang di Eropa)", group: "internship", country: "Eropa", degrees: ["internship"], targetCefr: 4, test: "Tes bahasa kampus / IELTS / TOEFL", deadline: [2027, 2, 31], est: true, url: "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students/traineeships-abroad-for-students",
          docs: ["Untuk mahasiswa kampus yang ikut Erasmus+ (mis. kampus di Türkiye atau Eropa)", "Cari sendiri perusahaan/lembaga di Eropa yang mau menerima", "Learning agreement for traineeship ditandatangani kampus dan tempat magang", "Durasi 2–12 bulan, hibah bulanan tergantung negara", "Pantau pengumuman kantor Erasmus kampusmu"] },
        { id: "aiesec-gt", name: "AIESEC Global Talent", group: "internship", country: "Luar negeri", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris (wawancara perusahaan)", deadline: [2027, 1, 28], est: true, url: "https://aiesec.org/global-talent",
          docs: ["Usia 18–30 tahun", "Biasanya perlu pengalaman kerja/magang min. 3 bulan", "Pilih lowongan di aiesec.org, syarat beda tiap lowongan", "Wawancara dengan perusahaan", "Ada biaya administrasi setelah diterima"] },
        { id: "un-intern", name: "United Nations Internship", group: "internship", country: "Luar negeri", degrees: ["internship"], targetCefr: 5, test: "Bahasa Inggris atau Prancis yang kuat", deadline: [2027, 1, 28], est: true, url: "https://careers.un.org/",
          docs: ["Mahasiswa tahun terakhir S1, S2, S3, atau lulus maks. 1 tahun", "Lamar lowongan spesifik di careers.un.org", "Cover letter dan CV", "Magang Sekretariat PBB tidak dibayar; badan lain (UNDP, UNICEF, dll.) sebagian beri tunjangan", "Durasi 2–6 bulan"] },
        { id: "asean-foundation", name: "ASEAN Foundation Internship (Jakarta)", group: "internship", country: "Indonesia", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris kerja", deadline: [2027, 1, 28], est: true, url: "https://www.aseanfoundation.org/asean_foundation_internship_programme",
          docs: ["Mahasiswa atau lulusan baru dari negara ASEAN", "CV dan dokumen yang diminta di lowongan", "Magang di Jakarta, umumnya tidak dibayar", "Program ASEAN-China Internship biasanya dibayar"] },
        { id: "si-sisgp", name: "Swedish Institute (SISGP)", group: "study", country: "Swedia", degrees: ["S2"], targetCefr: 4, test: "IELTS 6.5 / TOEFL iBT 90 (umumnya)", deadline: [2027, 1, 24], est: false, url: "https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/",
          docs: ["Daftar dulu ke program master di universityadmissions.se (tutup 15 Jan 2027)", "Program harus masuk daftar program SI", "Min. 3.000 jam pengalaman kerja/organisasi", "CV format SI", "Esai motivasi + contoh kepemimpinan", "2 surat referensi"] },
        { id: "mext", name: "MEXT (Beasiswa Pemerintah Jepang)", group: "study", country: "Jepang", degrees: ["S1", "S2", "S3"], targetCefr: 3, test: "Tes tertulis Inggris/Jepang dari Kedubes", deadline: [2027, 4, 15], est: true, url: "https://www.id.emb-japan.go.jp/",
          docs: ["Formulir Kedubes Jepang", "Ijazah + transkrip", "Rencana riset (S2/S3) atau pilihan jurusan (S1)", "Surat rekomendasi", "Surat keterangan sehat", "Tes tertulis + wawancara"] },
        { id: "aas", name: "Australia Awards Indonesia", group: "study", country: "Australia", degrees: ["S2", "S3"], targetCefr: 4, test: "IELTS 5.5–6.5 (tergantung jalur)", deadline: [2027, 3, 30], est: true, url: "https://www.australiaawardsindonesia.org/",
          docs: ["Daftar online di OASIS", "Ijazah S1 + transkrip (IPK min. 2,9)", "Skor IELTS/TOEFL", "Esai rencana kontribusi untuk Indonesia", "Wajib pulang min. 2 tahun setelah lulus"] },
        { id: "daad-hsp", name: "DAAD Helmut Schmidt (Public Policy)", group: "study", country: "Jerman", degrees: ["S2"], targetCefr: 4, test: "IELTS/TOEFL (cek tiap kursus), Jerman tidak wajib", deadline: [2027, 6, 31], est: true, url: "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/?detail=50747186",
          docs: ["Pilih maks. 2 kursus Helmut Schmidt", "Ijazah S1 (maks. 6 tahun lalu)", "Pengalaman kerja/organisasi/sosial yang relevan", "CV Europass", "Surat motivasi", "Surat rekomendasi"] },
        { id: "nus-amgen", name: "Amgen Scholars Asia di NUS", group: "internship", country: "Singapura", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris (tanpa sertifikat wajib)", deadline: [2027, 1, 1], est: true, url: "https://www.dbs.nus.edu.sg/outreach/amgen-scholars-program",
          docs: ["Mahasiswa S1 di kampus Asia", "Jurusan sains/biomedis", "Transkrip", "Esai minat riset", "Surat rekomendasi (harus masuk sebelum deadline)"] },
        { id: "tsinghua-amgen", name: "Amgen Scholars Asia di Tsinghua", group: "internship", country: "China", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris (tanpa sertifikat wajib)", deadline: [2027, 2, 1], est: false, url: "https://www.tsinghua.edu.cn/en/",
          docs: ["Mahasiswa S1 di kampus Asia", "Jurusan sains/biomedis", "Transkrip", "Esai minat riset", "Surat rekomendasi"] },
        { id: "max-planck", name: "Max Planck Summer Internship (per institut)", group: "internship", country: "Jerman", degrees: ["internship"], targetCefr: 4, test: "Bahasa Inggris", deadline: [2027, 0, 31], est: true, url: "https://www.mpg.de/en",
          docs: ["Cek tiap institut, deadline beda-beda (banyak tutup Nov–Feb)", "Mahasiswa S1/S2 (sering min. semester 4)", "CV", "Surat motivasi", "Surat rekomendasi"] },
        { id: "hansen", name: "Hansen Leadership Institute", group: "short", country: "Amerika", degrees: ["short"], targetCefr: 4, test: "Bahasa Inggris lancar", deadline: [2027, 0, 15], est: true, url: "https://www.sandiego.edu/hansen/",
          docs: ["Usia 20–25 tahun per 1 Jul 2027", "Sudah kuliah min. 1 tahun", "Esai", "Surat rekomendasi", "Hadir penuh 29 Jun–20 Jul 2027"] },
        { id: "iatss", name: "IATSS Forum (Jepang)", group: "short", country: "Jepang", degrees: ["short"], targetCefr: 4, test: "Bahasa Inggris lancar", deadline: [2027, 8, 30], est: true, url: "https://www.iatssforum.jp/en/applications/",
          docs: ["Usia maks. 35 tahun", "Min. 2 tahun kerja penuh waktu", "Formulir online (tanpa teks AI)", "Wawancara"] },
        { id: "pearson", name: "Lester B. Pearson (U of Toronto)", group: "highschool", country: "Kanada", degrees: ["highschool"], targetCefr: 4, test: "IELTS/TOEFL (syarat masuk UofT)", deadline: [2027, 9, 8], est: true, url: "https://www.future.utoronto.ca/pearson",
          docs: ["Dinominasikan sekolah (1 siswa per sekolah)", "Daftar S1 UofT lewat OUAC", "Rapor + prestasi", "Esai Pearson", "Bukti kepemimpinan"] },
        { id: "uwc", name: "UWC (United World Colleges)", group: "highschool", country: "Mana saja", degrees: ["highschool"], targetCefr: 4, test: "Bahasa Inggris (tes & wawancara seleksi)", deadline: [2027, 9, 31], est: true, url: "https://id.uwc.org/apply-to-uwc",
          docs: ["WNI, daftar lewat Komite Nasional UWC Indonesia", "2 tahun IB Diploma di salah satu sekolah UWC dunia", "Seleksi berdasarkan prestasi, bukan beasiswa otomatis", "Bantuan biaya (penuh/sebagian) sesuai kemampuan finansial keluarga", "Esai, rekomendasi, tes, wawancara, kegiatan kelompok"] },
        { id: "yes-flex", name: "KL-YES / FLEX Global (SMA)", group: "highschool", country: "Amerika", degrees: ["highschool"], targetCefr: 3, test: "Tes seleksi bahasa Inggris", deadline: [2027, 8, 15], est: true, url: "https://www.yesprograms.org/countries/indonesia",
          docs: ["Formulir pendaftaran", "Rapor", "Esai", "Izin orang tua", "Tes seleksi bertahap"] }
    ];

    /* ---------- Papan peluang (tampilan Peluang) ---------- */
    var OPPORTUNITIES = [
        ["Gates Cambridge", "Buka", "Inggris", "S2/S3", "S2", "Penuh", "Tutup 8 Des 2026 / 6 Jan 2027 (tergantung kursus)", "https://www.gatescambridge.org/", "gates", [2026, 11, 8]],
        ["Clarendon (Oxford)", "Buka", "Inggris", "S2/S3", "S2", "Penuh", "Ikut deadline kursus Des 2026 / Jan 2027", "https://www.ox.ac.uk/clarendon", "clarendon", [2027, 0, 8]],
        ["Weidenfeld-Hoffmann", "Buka", "Inggris", "S2", "S2", "Penuh + leadership", "Ikut deadline kursus, mis. 6 Jan 2027", "https://www.ox.ac.uk/weidenfeld", "weidenfeld", [2027, 0, 6]],
        ["Erasmus Mundus", "Buka", "Eropa", "S2", "S2", "Penuh", "Per program, kebanyakan sampai Jan 2027", "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en", "erasmus-mundus", [2027, 0, 15]],
        ["Fulbright Master's", "Buka", "Amerika", "S2", "S2", "Penuh", "Tutup 15 Feb 2027, 23.59 WIB", "https://www.aminef.or.id/", "fulbright", [2027, 1, 15]],
        ["CSC China", "Buka", "China", "S1–S3", "S1/S2", "Penuh", "Tutup 14 Feb 2027", "https://www.campuschina.org/", "csc", [2027, 1, 14]],
        ["Kuota Pemerintah Rusia", "Buka", "Rusia", "S1–S3", "S1/S2", "Bebas biaya kuliah", "Perkiraan tutup ±15 Des 2026 (lewat Rumah Rusia, cek education-in-russia.com)", "https://education-in-russia.com/", "russia-quota", [2026, 11, 15]],
        ["Stipendium Hungaricum", "Cek", "Hungaria", "S1–S3", "S1/S2", "Kuliah + tunjangan", "Perkiraan ±15 Jan 2027", "https://stipendiumhungaricum.hu/", "stipendium-hungaricum", [2027, 0, 15]],
        ["LPDP", "Segera", "Mana saja", "S2/S3", "S2", "Penuh", "Tahap 1 perkiraan Jan–Feb 2027", "https://lpdp.kemenkeu.go.id/", "lpdp", [2027, 1, 23]],
        ["Türkiye Bursları", "Segera", "Türkiye", "S1–S3", "S1/S2", "Penuh", "Perkiraan 10 Jan – 20 Feb 2027", "https://turkiyeburslari.gov.tr/", "turkiye-burslari", [2027, 1, 20]],
        ["GKS Korea (S2/S3)", "Segera", "Korea", "S2/S3", "S2", "Penuh", "Biasanya Feb–Mar", "https://www.studyinkorea.go.kr/", "gks", [2027, 2, 1]],
        ["Chevening", "Tutup", "Inggris", "S2", "S2", "Penuh", "Dibuka lagi ±Agu 2027", "https://www.chevening.org/scholarship/indonesia/", "chevening", [2027, 9, 6]],
        ["Jardine Foundation", "Tutup", "Inggris", "S2/S3", "S2", "Penuh", "Lewat UGM/ITB ±Jun–Jul 2027 (untuk S1 Oxbridge sudah dihentikan mulai 2027)", "https://www.jardine-foundation.org/scholarship-schemes", "jardine", [2027, 5, 30]],
        ["YSEALI Academic Fellowship", "Tutup", "Amerika", "Program 5 minggu", "Pendek", "Penuh", "Putaran 2027 tutup 12 Okt 2026. Berikutnya ±Sep–Okt 2027", "https://id.usembassy.gov/", "yseali", [2027, 9, 12]],
        ["ISFiT Trondheim", "Tutup", "Norwegia", "Festival 10 hari", "Pendek", "Gratis + bantuan travel", "Festival berikutnya 2029", "https://www.isfit.org/", "isfit", [2028, 8, 15]],
        ["World Youth Festival", "Pantau", "Rusia", "Festival", "Pendek", "Biasanya ditanggung", "Pertemuan 2027–2029, festival besar 2030", "https://wyffest.com/en", null, null],
        ["Korea Univ. Winter Campus", "Tutup", "Korea", "Winter school", "Pendek", "Bayar sendiri", "Berikutnya Sep–Nov 2027", "https://iwc.korea.ac.kr/", "korea-winter", [2027, 10, 1]],
        ["Erasmus+ semester Gugur (mahasiswa di Türkiye)", "Segera", "Eropa", "Exchange 1–2 semester", "Exchange", "Hibah bulanan + travel", "Biasanya buka Feb, tutup ±awal Mar 2027 (tiap kampus beda, lewat TURNA)", "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students", "erasmus-exchange", [2027, 2, 5]],
        ["Erasmus+ semester Semi (mahasiswa di Türkiye)", "Tutup", "Eropa", "Exchange 1 semester", "Exchange", "Hibah bulanan + travel", "Biasanya Okt–Nov (sebagian kampus saja). Berikutnya ±Nov 2027", "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students", "erasmus-spring", [2027, 10, 25]],
        ["Global UGRAD", "Buka", "Amerika", "Exchange 1 semester", "Exchange", "Penuh", "Tutup 11 Jan 2027 (berangkat Agu 2027 atau Jan 2028)", "https://www.aminef.or.id/grants-for-indonesians/fulbright-programs/fellowships/global-undergraduate-exchange-program/", "global-ugrad", [2027, 0, 11]],
        ["Erasmus+ exchange (kampus Indonesia)", "Cek", "Eropa", "Exchange 2–12 bulan", "Exchange", "Hibah bulanan + travel", "Lewat kampusmu, kalau kampusmu punya mitra Erasmus+. Tanya kantor internasional", "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students", "erasmus-icm", [2027, 2, 31]],
        ["Sokendai KEK Summer Student Program", "Segera", "Jepang", "Riset musim panas 8 minggu", "Pendek", "Penuh", "Perkiraan tutup akhir Feb 2027 (fisika, teknik, komputer)", "https://www.kek.jp/en/education/sokendai/ssp/", "kek-summer", [2027, 1, 26]],
        ["Sakura Science (JST)", "Pantau", "Jepang", "Kunjungan 1–3 minggu", "Pendek", "Penuh", "Didaftarkan oleh kampus/lab Jepang, biasanya Feb–Apr", "https://ssp.jst.go.jp/en/program", "sakura-science", [2027, 3, 1]],
        ["Chinese Bridge Summer Camp", "Pantau", "China", "Summer camp 1–3 minggu", "Pendek", "Sebagian besar ditanggung", "Lewat Confucius Institute / kampus mitra, biasanya Apr–Mei", "https://www.chinese.cn/", "chinese-bridge", [2027, 3, 30]],
        ["UTokyo Research Internship (UTRIP)", "Buka", "Jepang", "Riset sains 6 minggu (Jun–Agu)", "Magang", "Ada beasiswa, cek cakupannya", "Tutup 25 Des 2026, 17.00 JST", "https://www.s.u-tokyo.ac.jp/en/utrip/", "utrip", [2026, 11, 25]],
        ["Amgen Scholars Japan (Kyoto / UTokyo)", "Buka", "Jepang", "Riset sains 8–9 minggu (Jun–Agu)", "Magang", "¥180.000 + travel + asrama (Kyoto)", "Tutup 1 Feb 2027", "https://www.opir.kyoto-u.ac.jp/study/en/curriculum/amgenscholars", "amgen-japan", [2027, 1, 1]],
        ["ETH Zurich Summer Research Fellowship", "Buka", "Swiss", "Riset ilmu komputer 2 bulan", "Magang", "CHF 4.000 + travel & visa", "Tutup 16 Des 2026, 13.00 CET", "https://inf.ethz.ch/studies/summer-research-fellowship.html", "eth-ssrf", [2026, 11, 16]],
        ["CERN Summer Student Programme", "Buka", "Swiss", "Riset fisika/teknik/komputer 8 minggu (jalur negara non-anggota)", "Magang", "Tunjangan harian", "Tutup 21 Jan 2027", "https://home.cern/summer-student-programme", "cern-summer", [2027, 0, 21]],
        ["OIST Research Internship", "Cek", "Jepang", "Riset 4–6 bulan di Okinawa", "Magang", "¥2.400/hari kerja + akomodasi", "Seleksi 2 kali setahun, cek jadwal di situs", "https://admissions.oist.jp/oist-research-internship-program-description", "oist-intern", null],
        ["KAUST Visiting Student Research Program", "Cek", "Arab Saudi", "Riset STEM 3–6 bulan", "Magang", "USD 1.000/bulan + tiket + asrama", "Beberapa periode per tahun, cek di situs", "https://admissions.kaust.edu.sa/study/internships", "kaust-vsrp", null],
        ["Erasmus+ Traineeship (magang di Eropa)", "Cek", "Eropa", "Magang 2–12 bulan", "Magang", "Hibah bulanan (±€600–750)", "Lewat kantor Erasmus kampusmu (kampus Türkiye/Eropa)", "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students/traineeships-abroad-for-students", "erasmus-traineeship", null],
        ["AIESEC Global Talent", "Buka", "Luar negeri", "Magang profesional 6–78 minggu", "Magang", "Gaji/akomodasi beda tiap lowongan, ada biaya admin", "Sepanjang tahun, lamar per lowongan", "https://aiesec.org/global-talent", "aiesec-gt", null],
        ["United Nations Internship", "Buka", "Luar negeri", "Magang 2–6 bulan", "Magang", "Sekretariat PBB tidak dibayar; badan lain bervariasi", "Sepanjang tahun, lamar per lowongan", "https://careers.un.org/", "un-intern", null],
        ["ASEAN Foundation Internship (Jakarta)", "Cek", "Indonesia", "Magang di lembaga ASEAN", "Magang", "Umumnya tidak dibayar", "Dibuka per lowongan", "https://www.aseanfoundation.org/asean_foundation_internship_programme", "asean-foundation", null],
        ["Beasiswa Garuda · S1 Luar Negeri", "Buka", "Mana saja", "S1 di 424 kampus, 41 negara", "S1", "Penuh", "Tutup 4 Jan 2027. Gelombang 2 (joint/double degree, co-funding) ±12 Feb–Mar 2027", "https://beasiswagaruda.kemdiktisaintek.go.id/", "garuda", [2027, 0, 4]],
        ["Beasiswa Indonesia Maju (BIM)", "Pantau", "Mana saja", "S1/S2 + persiapan S1", "S1/S2", "Penuh", "Pola tahun lalu ±Mei–Jun. Jadwal 2027 belum diumumkan", "https://bim-pusatprestasinasional.kemdikbud.go.id/", "bim", [2027, 5, 5]],
        ["Beasiswa Pendidikan Indonesia (BPI)", "Pantau", "Mana saja", "S1–S3", "S1/S2", "Penuh", "Pola tahun lalu ±Mei–Jun. Jadwal 2027 belum diumumkan", "https://beasiswa.kemdikbud.go.id/", "bpi", [2027, 5, 30]],
        ["Beasiswa Indonesia Bangkit (Kemenag)", "Pantau", "Mana saja", "S1–S3, termasuk double degree luar negeri", "S1/S2", "Penuh", "Putaran 2026: 1 Apr–5 Jun. Berikutnya ±Apr 2027", "https://beasiswa.kemenag.go.id/", "bib", [2027, 4, 31]],
        ["GREAT Scholarships (UK)", "Segera", "Inggris", "S2 (termasuk kampus Skotlandia)", "S2", "±£10.000 biaya kuliah", "Per kampus, banyak tutup ±30 Apr 2027", "https://study-uk.britishcouncil.org/scholarships-funding/great-scholarships/indonesia", "great", [2027, 3, 30]],
        ["KAUST Fellowship", "Buka", "Arab Saudi", "S2/S3", "S2", "Penuh + stipend", "Tutup 3 Jan 2027 (intake Agu 2027)", "https://admissions.kaust.edu.sa/", "kaust", [2027, 0, 3]],
        ["Manaaki New Zealand", "Segera", "Selandia Baru", "S2/S3", "S2", "Penuh", "Biasanya buka 1 Mar, tutup ±10 Apr 2027", "https://www.nzscholarships.govt.nz/", "manaaki", [2027, 3, 10]],
        ["Government of Ireland (GOI-IES)", "Pantau", "Irlandia", "S2/S3", "S2", "€10.000 + bebas biaya kuliah", "Putaran 2026 tutup 12 Mar. Info 2027 belum keluar", "https://hea.ie/goi-ies/", "goi-ies", [2027, 2, 12]],
        ["France Excellence Eiffel", "Tutup", "Prancis", "S2/S3", "S2", "Tunjangan bulanan", "Batas kampus Nov 2026 sudah lewat. Berikutnya ±Nov 2027", "https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence", "eiffel", [2027, 10, 15]],
        ["Taiwan Scholarship (MOE)", "Segera", "Taiwan", "S1–S3", "S1/S2", "Penuh", "Lewat TETO Jakarta, biasanya 1 Feb–31 Mar", "https://taiwanscholarship.moe.gov.tw/", "taiwan-moe", [2027, 2, 31]],
        ["Brunei Darussalam Government", "Segera", "Brunei", "S1/S2", "S1/S2", "Penuh", "Biasanya buka pertengahan Des, tutup ±15 Feb 2027", "https://www.mfa.gov.bn/", "brunei", [2027, 1, 15]],
        ["ASEAN Undergraduate Scholarship", "Buka", "Singapura", "S1 di NUS/NTU/SMU/SIT", "S1", "Biaya kuliah + tunjangan", "Ikut deadline pendaftaran S1 kampus, ±Feb 2027", "https://nus.edu.sg/oam/scholarships/scholarships-for-freshmen-international-students/asean-undergraduate-scholarship", "asean-sg", [2027, 1, 23]],
        ["Schwarzman Scholars", "Pantau", "China", "Master 1 tahun (Tsinghua)", "S2", "Penuh", "Putaran 2028–29 buka ±Apr, tutup ±Sep 2027", "https://www.schwarzmanscholars.org/admissions/", "schwarzman", [2027, 8, 15]],
        ["Knight-Hennessy (Stanford)", "Pantau", "Amerika", "S2/S3", "S2", "Penuh", "Putaran 2027 tutup 6 Okt 2026. Berikutnya ±Okt 2027", "https://knight-hennessy.stanford.edu/", "knight-hennessy", [2027, 9, 6]],
        ["Swedish Institute (SISGP)", "Buka", "Swedia", "S2", "S2", "Penuh + tunjangan", "Daftar program 15 Jan 2027, beasiswa 8–24 Feb 2027", "https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/", "si-sisgp", [2027, 1, 24]],
        ["MEXT (Kedubes Jepang)", "Pantau", "Jepang", "S1/S2/S3", "S1/S2", "Penuh", "Putaran 2028 biasanya buka ±Apr–Mei 2027", "https://www.id.emb-japan.go.jp/", "mext", [2027, 4, 15]],
        ["Australia Awards Indonesia", "Segera", "Australia", "S2/S3", "S2", "Penuh", "Putaran 2027 tutup 30 Apr 2026. Berikutnya ±Feb–Apr 2027", "https://www.australiaawardsindonesia.org/", "aas", [2027, 3, 30]],
        ["DAAD Helmut Schmidt", "Pantau", "Jerman", "S2 kebijakan publik", "S2", "Penuh", "Per kursus, biasanya Jun–Jul 2027", "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/?detail=50747186", "daad-hsp", [2027, 6, 31]],
        ["Amgen Scholars Asia · NUS", "Buka", "Singapura", "Riset biomedis musim panas", "Magang", "Penuh", "Perkiraan tutup 1 Feb 2027", "https://www.dbs.nus.edu.sg/outreach/amgen-scholars-program", "nus-amgen", [2027, 1, 1]],
        ["Amgen Scholars Asia · Tsinghua", "Buka", "China", "Riset biomedis 4 Jun–5 Agu", "Magang", "Penuh", "Tutup 1 Mar 2027", "https://www.tsinghua.edu.cn/en/", "tsinghua-amgen", [2027, 2, 1]],
        ["Max Planck Summer Internship", "Cek", "Jerman", "Riset sains/AI", "Magang", "Ada stipend", "Per institut, banyak tutup Nov 2026–Feb 2027", "https://www.mpg.de/en", "max-planck", [2027, 0, 31]],
        ["Hansen Leadership Institute", "Buka", "Amerika", "Leadership 3 minggu", "Pendek", "Penuh", "Perkiraan tutup 15 Jan 2027 (internasional)", "https://www.sandiego.edu/hansen/", "hansen", [2027, 0, 15]],
        ["IATSS Forum", "Pantau", "Jepang", "Leadership 8 minggu (profesional)", "Pendek", "Penuh", "Putaran 2028 biasanya Jun–Sep 2027", "https://www.iatssforum.jp/en/applications/", "iatss", [2027, 8, 30]],
        ["Lester B. Pearson (UofT)", "Pantau", "Kanada", "S1 dari SMA", "S1", "Penuh", "Putaran 2027 tutup Nov 2026. Nominasi sekolah ±Okt 2027", "https://www.future.utoronto.ca/pearson", "pearson", [2027, 9, 8]],
        ["UWC (United World Colleges)", "Pantau", "Mana saja", "SMA 2 tahun (IB Diploma) di sekolah UWC", "SMA", "Penuh/sebagian sesuai kebutuhan", "Seleksi Indonesia biasanya ±Okt–Nov untuk masuk tahun berikutnya", "https://id.uwc.org/apply-to-uwc", "uwc", [2027, 9, 31]],
        ["Ausbildung di Jerman", "Buka", "Jerman", "Pelatihan kerja bergaji 2–3,5 tahun", "Kerja", "Digaji selama pelatihan", "Sepanjang tahun, cari kontrak dari perusahaan. Deutsch B1, usia maks. 35", "https://www.make-it-in-germany.com/en/visa-recognition/visa-types/training", null, null, "peta-mimpi.html?goal=work&wkind=ausbildung"],
        ["Au pair di Jerman", "Buka", "Jerman", "Tinggal dengan keluarga, bantu jaga anak 6–12 bulan", "Kerja", "Uang saku ±€280/bulan + kursus", "Sepanjang tahun. Usia 18–26, Deutsch min. A1", "https://www.make-it-in-germany.com/en/", null, null, "peta-mimpi.html?goal=work&wkind=aupair-de"],
        ["Working Holiday (WHV) Australia", "Buka", "Australia", "Kerja sambil liburan sampai 12 bulan", "Kerja", "Digaji sesuai upah Australia", "Mulai 1 Des 2026 wajib daftar ballot dulu (tanpa surat rekomendasi). Undian 4 Jan–30 Apr 2027. Usia 18–30, min. 2 tahun kuliah, bahasa Inggris functional", "https://immi.homeaffairs.gov.au/what-we-do/whm-program/indonesian-passport-holders", null, null, "peta-mimpi.html?goal=work&wkind=whv-au"],
        ["Au pair di Belanda, Denmark, Norwegia, Prancis", "Cek", "Eropa", "Tinggal dengan keluarga, 6–12 bulan", "Kerja", "Uang saku + kamar + makan", "Sepanjang tahun lewat agensi resmi. Usia umumnya 18–30", "https://youth.europa.eu/go-abroad/working/au-pair-abroad-if-you-love-working-kids_en", null, null, "peta-mimpi.html?goal=work&wkind=aupair-eu"],
        ["Au pair di Amerika (J-1)", "Cek", "Amerika", "Jaga anak 12 bulan + kuliah 6 SKS", "Kerja", "Gaji mingguan + bantuan kuliah", "Lewat agensi sponsor resmi. Usia 18–26. Tanyakan apakah menerima WNI", "https://j1visa.state.gov/programs/au-pair", null, null, "peta-mimpi.html?goal=work&wkind=aupair-us"],
        ["Perawat ke Jerman", "Buka", "Jerman", "Kerja sebagai perawat (dengan pengakuan ijazah)", "Kerja", "Digaji penuh", "Sepanjang tahun. Umumnya Deutsch B2 + Anerkennung", "https://www.make-it-in-germany.com/en/working-in-germany/professions-in-demand/nursing", null, null, "peta-mimpi.html?goal=work&wkind=pflege"],
        ["KL-YES / FLEX Global", "Tutup", "Amerika", "Pertukaran SMA", "SMA", "Penuh", "Putaran 2027 tutup ±15 Sep 2026", "https://www.yesprograms.org/countries/indonesia", "yes-flex", [2027, 8, 15]]
    ].map(function (o) {
        return { name: o[0], status: o[1], dest: o[2], kind: o[3], type: o[4], fund: o[5], when: o[6], url: o[7], target: o[8], sort: o[9], plan: o[10] || null };
    });
    var OPP_CHECKED = "7 Des 2026";


    /* ---------- Kampus Indonesia yang sudah punya kerja sama ----------
       Contoh yang tercatat di sumber publik (dicek 7 Des 2026). Bukan daftar lengkap. */
    var PARTNERS = {
        "erasmus-icm": { title: "Kampus Indonesia yang tercatat punya mitra Erasmus+",
            note: "Kerja sama Erasmus+ berganti tiap tahun dan per jurusan. Kampusmu nggak ada di sini? Tetap tanya kantor internasionalnya.",
            list: ["Universitas Indonesia", "Universitas Padjadjaran", "Institut Teknologi Bandung", "Universitas Gadjah Mada", "Universitas Airlangga", "Universitas Udayana", "UPN \"Veteran\" Yogyakarta", "Universitas Negeri Gorontalo", "Universitas Muhammadiyah Malang"] },
        "sakura-science": { title: "Kampus Indonesia yang pernah kirim mahasiswa (2025–2026)",
            note: "Dalam kurung: kampus Jepang tuan rumahnya. Program ini tergantung kenalan dosen dengan lab di Jepang, jadi kampus lain juga bisa.",
            list: ["Universitas Gadjah Mada (Yamagata Univ., Chiba Univ.)", "Institut Teknologi Bandung (Chiba Univ.)", "Universitas Hasanuddin (Yokohama City Univ.)", "Universitas Muhammadiyah Makassar (Kanazawa Inst. of Technology)", "Universitas Atma Jaya Yogyakarta (Tokyo City Univ.)"] },
        "chinese-bridge": { title: "Kampus Indonesia dengan Confucius Institute",
            note: "Summer camp biasanya diumumkan lewat Confucius Institute atau kantor internasional kampus ini. Kampus lain kadang punya kerja sama sendiri (mis. UMM dengan Guangxi Normal Univ.).",
            list: ["Universitas Al Azhar Indonesia (Jakarta)", "Universitas Negeri Malang", "Universitas Kristen Maranatha (Bandung)", "Universitas Sebelas Maret (Solo)", "Universitas Pendidikan Ganesha (Bali)", "Universitas Hasanuddin (Makassar)"] }
    };
    /* ---------- Bidang & portofolio ---------- */
    var PORTFOLIO_WHEN = ["2–3 tahun sebelum", "1–2 tahun sebelum", "1 tahun sebelum", "6 bulan sebelum"];
    var FIELDS = {
        bisnis: { label: "Bisnis & Ekonomi", programs: "MSc Finance, Economics, Management, MBA", byDeg: { S1: "BSc Economics, Business Administration, Accounting, Management", S2: "MSc Finance, Economics, Management, MBA", S3: "PhD/DPhil Economics, Finance, Management" },
            S1: ["Ikut lomba business case (mis. tingkat nasional)", "Pengurus himpunan atau organisasi kampus", "Magang di startup/UMKM, catat dampaknya dengan angka", "Proyek sosial kecil: literasi keuangan di desamu"],
            S2: ["1–2 tahun kerja di bidang finance/ekonomi", "Riset kecil: tulis analisis data ekonomi daerahmu", "Publikasi artikel opini atau paper konferensi", "Pegang proyek yang bisa diceritakan dengan angka"],
            S3: ["Rumuskan pertanyaan riset dan proposal 3–5 halaman", "Publikasi di jurnal atau konferensi", "Hubungi calon supervisor dengan proposal singkat", "Jadi asisten riset dosen"] },
        teknik: { label: "Teknik & IT", programs: "MSc Computer Science, Data Science, Engineering", byDeg: { S1: "BSc/BEng Computer Science, Data Science, Engineering", S2: "MSc Computer Science, Data Science, Engineering", S3: "PhD/DPhil Computer Science, Engineering, AI" },
            S1: ["Ikut hackathon atau kompetisi coding", "Bangun 2–3 proyek di GitHub", "Magang teknis", "Ajar coding gratis di komunitas"],
            S2: ["Kerja 1–2 tahun sebagai engineer/analis", "Proyek riset dengan dosen", "Portofolio proyek dengan hasil terukur", "Sertifikasi teknis yang relevan"],
            S3: ["Proposal riset dengan metode jelas", "Paper di konferensi", "Kontak calon supervisor", "Asisten riset lab"] },
        kesehatan: { label: "Kesehatan", programs: "MPH Public Health, Nursing, Global Health", byDeg: { S1: "BSc Nursing, Public Health, Biomedical Science, Pharmacy", S2: "MPH Public Health, Nursing, Global Health", S3: "PhD/DPhil Public Health, Epidemiology, Global Health" },
            S1: ["Relawan kesehatan masyarakat", "Lomba karya tulis kesehatan", "Organisasi kampus bidang kesehatan", "Kampanye edukasi di daerahmu"],
            S2: ["Pengalaman kerja klinis atau program kesehatan", "Riset data kesehatan daerah", "Proyek komunitas dengan hasil terukur", "Pelatihan atau sertifikasi tambahan"],
            S3: ["Proposal riset kesehatan", "Publikasi", "Kontak supervisor", "Kolaborasi dengan dinas/RS"] },
        pendidikan: { label: "Pendidikan", programs: "MA Education, TESOL, Education Policy", byDeg: { S1: "BA/BEd Education, English Education, Psychology", S2: "MA Education, TESOL, Education Policy", S3: "PhD/EdD Education, Applied Linguistics, Education Policy" },
            S1: ["Mengajar sukarela", "Lomba esai pendidikan", "Program literasi di desa", "Organisasi kampus"],
            S2: ["Pengalaman mengajar 1–2 tahun", "Riset kecil di kelasmu", "Bangun program belajar dengan data peserta", "Tulis artikel pendidikan"],
            S3: ["Proposal riset pendidikan", "Publikasi", "Kontak supervisor", "Kolaborasi dengan sekolah"] },
        sosial: { label: "Sosial & Kebijakan", programs: "MPP Public Policy, International Relations, Development", byDeg: { S1: "BA International Relations, Political Science, Development Studies", S2: "MPP Public Policy, International Relations, Development", S3: "PhD/DPhil Politics, International Development, Public Policy" },
            S1: ["Model UN atau lomba debat", "Forum pemuda internasional", "Proyek sosial di komunitas", "Magang di NGO/pemerintah"],
            S2: ["Kerja di NGO, pemerintah, atau think tank", "Tulis policy brief", "Pimpin program dampak sosial", "Presentasi di forum internasional"],
            S3: ["Proposal riset kebijakan", "Publikasi", "Kontak supervisor", "Asisten riset"] },
        seni: { label: "Seni & Desain", programs: "MA Design, Media, Creative Industries", byDeg: { S1: "BA Design, Media & Communication, Film, Architecture", S2: "MA Design, Media, Creative Industries", S3: "PhD Design, Media Studies, Practice-based Arts" },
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
        { id: "ielts-4.5", label: "IELTS 4.5 (functional English, WHV)", cefr: 3, test: "IELTS", lang: "en" },
        { id: "de-A1", label: "Deutsch A1 (au pair)", cefr: 1, lang: "de" },
        { id: "de-A2", label: "Deutsch A2", cefr: 2, lang: "de" },
        { id: "de-B1", label: "Deutsch B1 (Ausbildung)", cefr: 3, lang: "de" },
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
        var s = window.HC.PROGRAMS.filter(function (x) { return x.id === p.programId; })[0];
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

        var backup = window.HC.PROGRAMS.filter(function (x) {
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
            phases.push({ name: "Naik ke " + CEFR[lv - 1] + (t.lang === "de" ? " (Deutsch)" : ""), weeks: w, from: addWeeks(start, off), to: addWeeks(start, off + w), check: t.lang === "de" ? deCheck(CEFR[lv - 1]) : "Level test menunjukkan " + CEFR[lv - 1] });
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
        if (focus === "german") return germanMissions(hoursPerWeek);
        var list = (MISSION_BANK[focus] || MISSION_BANK.grammar).slice(0, missionCount(hoursPerWeek));
        return personalise(list);
    }
    function deCheck(lvName) { return lvName === "A1" ? "Semua 29 modul German A1 selesai dan diagnosis Jerman menunjukkan A1" : "Ujian akhir German " + lvName + " lulus (≥60%) dan diagnosis Jerman menunjukkan " + lvName; }
    /* Rencana lama (dibuat sebelum materi A2–B2 ada): tujuan kerja di Jerman tetap pakai rekomendasi bahasa Jerman per level */
    var DE_WORK = { ausbildung: 1, pflege: 1, "aupair-de": 1 };
    function upgradeGermanPlan() {
        var raw = null, p;
        try { raw = localStorage.getItem("tatsyafira_petamimpi_v1"); p = JSON.parse(raw); } catch (e) { return; }
        if (!p || !p.out || p.goal !== "work" || !DE_WORK[p.wkind]) return;
        p.out.focus = "german";
        (p.out.phases || []).forEach(function (ph) { var m = /^Naik ke (A1|A2|B1|B2) \(Deutsch\)$/.exec(ph.name || ""); if (m) ph.check = deCheck(m[1]); });
        p.out.missions = germanMissions(p.hours || 3);
        var next = JSON.stringify(p);
        if (next !== raw) try { localStorage.setItem("tatsyafira_petamimpi_v1", next); } catch (e) {}
    }

    /* ---------- Bahasa Jerman: level kerja dari diagnosis, rencana, dan modul yang sudah selesai ---------- */
    var DE_LV = ["pre-a1", "a1", "a2", "b1", "b2"], DE_N = { "pre-a1": 7, a1: 29, a2: 16, b1: 16, b2: 16 };
    function lsJ(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
    function deModulesDone(lv) {
        var v = lsJ(lv === "pre-a1" ? "tatsyafira_pre_a1_progress_v2" : "tatsyafira_german_" + lv + "_modules_v1");
        if (!Array.isArray(v)) return 0;
        return lv === "pre-a1" ? v.length : v.filter(function (x) { return x === true || typeof x === "number"; }).length;
    }
    // index in DE_LV of the level to study now
    function germanStudyLevel() {
        var d = lsJ("tatsyafira_german_level_v1"), plan = lsJ("tatsyafira_petamimpi_v1") || {}, i;
        if (d && d.level) i = { "Pre-A1": 0, A1: 2, A2: 3, B1: 4, B2: 4 }[d.level];
        else if (typeof plan.level === "number") i = plan.level < 0 ? 0 : Math.min(4, plan.level + 2);   // nol → Pre-A1, sudah A1 → A2, dst.
        if (i == null) i = 0;
        if (i === 0 && d && d.level === "Pre-A1" && deModulesDone("pre-a1") >= 7) i = 1;
        while (i < 4 && deModulesDone(DE_LV[i]) >= DE_N[DE_LV[i]]) i++;
        return i;
    }
    function germanMissions(h) {
        var i = germanStudyLevel(), lv = DE_LV[i], name = lv === "pre-a1" ? "Pre-A1" : lv.toUpperCase(), test = lv === "pre-a1" ? "a1" : lv;
        var list = [];
        if (!lsJ("tatsyafira_german_level_v1")) list.push({ t: "Ikut tes diagnosis bahasa Jerman (gratis, ±20 menit)", link: "diagnosis-jerman.html", min: 20, auto: true });
        list.push({ t: "Selesaikan " + (h > 6 ? 2 : 1) + " bab German " + name, link: "learn-" + lv + ".html", min: h > 6 ? 90 : 45, auto: true });
        if (lv !== "pre-a1") list.push({ t: "Kerjakan 1 set Lesen atau Hören di latihan ujian " + test.toUpperCase(), link: "test-" + test + ".html", min: 30, auto: true });
        list.push({ t: "Hafalkan 30 kata Jerman baru (pakai flashcard)", link: null, min: 30 });
        list.push({ t: "Tulis 5 kalimat tentang harimu dalam bahasa Jerman", link: null, min: 20 });
        list.push({ t: "Latihan bicara 10 menit (rekam dirimu)", link: null, min: 10 });
        return list.slice(0, missionCount(h));
    }

    /* Kalau sudah pernah tes level: ganti bab "12 Tenses" dengan topik terlemah, dan tambah dikte kalau listening lemah */
    var TOPIC_PAGE = { "Tenses": "learn-12-tenses.html", "Subject–Verb Agreement": "learn-subject-verb.html", "Prepositions": "learn-preposition.html", "Conditionals": "learn-conditional.html",
        "Active & Passive Voice": "learn-active-passive.html", "V1-V2-V3": "learn-v1-v2-v3.html", "Articles": "learn-articles.html", "Countable & Quantifiers": "learn-countable-quantifiers.html",
        "Parts of Speech": "learn-parts-of-speech.html", "Comparison": "learn-comparison.html", "Modal Verbs": "learn-modals.html", "Gerund & Infinitive": "learn-gerund-infinitive.html",
        "Conjunctions & Parallel": "learn-conjunctions-parallel.html", "Relative Clauses": "learn-relative-clauses.html", "Noun Clauses & Reported Speech": "learn-noun-clauses.html",
        "Participles": "learn-participles.html", "Inversion": "learn-inversion.html" };
    function personalise(list) {
        var lv = null;
        try { lv = JSON.parse(localStorage.getItem("tatsyafira_level_v1")); } catch (e) {}
        if (!lv || !Array.isArray(lv.weak) || !lv.weak.length) return list;
        var topic = lv.weak.filter(function (w) { return TOPIC_PAGE[w]; })[0];
        var listenWeak = lv.weak.indexOf("Listening") !== -1;
        return list.map(function (m) {
            if (topic && m.link === "learn-12-tenses.html") return { t: "Pelajari 1 bab " + topic + " (topik terlemah di tes level)", link: TOPIC_PAGE[topic], min: 30, auto: true };
            if (listenWeak && m.link === "tantangan.html#vocab" && list[0] !== m) return { t: "Selesaikan 1 level Latihan Dikte (listening)", link: "listening-dikte.html", min: 15, auto: true };
            return m;
        });
    }


    /* ---------- Modal yang perlu disiapkan (perkiraan harga 2026, dalam rupiah) ----------
       Sumber dicek 7 Des 2026: IELTS IDP/British Council Indonesia, ETS TOEFL, Duolingo, UK Home Office,
       US State Dept/SEVP, Auswärtiges Amt, Home Affairs Australia, Imigrasi RI.
       Angka bertanda ASUMSI belum terverifikasi: ubah di sini kalau ada data yang lebih baru. */
    var COST = {
        rate: { USD: 18400, EUR: 21400, GBP: 24500, AUD: 12100, CAD: 13300, SEK: 1950, NZD: 10700, JPY: 120 }, // USD = JISDOR 4 Des 2026; lainnya ASUMSI
        tests: {
            ielts: { n: "IELTS Academic", rp: 3600000 },
            toefl: { n: "TOEFL iBT", usd: 210 },
            det: { n: "Duolingo English Test", usd: 70 },
            sat: { n: "SAT", usd: 111, est: true },
            hsk: { n: "HSK (level 3–4)", rp: 900000, est: true },
            hskBasic: { n: "HSK dasar", rp: 500000, est: true },
            "de-A1": { n: "Goethe-Zertifikat A1", rp: 1700000, est: true },
            "de-A2": { n: "Goethe-Zertifikat A2", rp: 2000000, est: true },
            "de-B1": { n: "Goethe-Zertifikat B1", rp: 3000000, est: true },
            "de-B2": { n: "Goethe-Zertifikat B2", rp: 3300000, est: true }
        },
        docs: { passport: 650000, translate: 1000000, medical: 1000000, skck: 30000 }, // paspor elektronik 5 th = Rp 650rb; sisanya ASUMSI
        /* tiket sekali jalan dari Jakarta, kelas ekonomi, beli 2–3 bulan sebelumnya (ASUMSI) */
        flight: { id: 0, sea: 2500000, east: 6000000, me: 9000000, eu: 12000000, am: 18000000, au: 7000000, nz: 9000000, tr: 4000000 },
        /* uang hidup bulan pertama sebelum uang saku pertama cair (ASUMSI) */
        buffer: { id: 0, sea: 5000000, east: 10000000, me: 8000000, eu: 15000000, uk: 18000000, am: 20000000, au: 15000000, nz: 15000000 },
        region: { "Inggris": "eu", "Eropa": "eu", "Jerman": "eu", "Prancis": "eu", "Swedia": "eu", "Hungaria": "eu", "Irlandia": "eu", "Belanda": "eu", "Norwegia": "eu", "Swiss": "eu", "Rusia": "eu",
            "Amerika": "am", "Kanada": "am", "Türkiye": "me", "Arab Saudi": "me", "Korea": "east", "China": "east", "Jepang": "east", "Taiwan": "east",
            "Singapura": "sea", "Brunei": "sea", "Australia": "au", "Selandia Baru": "nz", "Indonesia": "id" },
        /* visa pelajar per negara. f = fungsi tahun → rupiah */
        visa: {
            "Inggris": { n: "Student visa £558 + IHS £776/tahun", f: function (y) { return (558 + 776 * y) * COST.rate.GBP; } },
            "Amerika": { n: "Visa F-1/J-1 $185 + SEVIS + visa integrity fee", usd: 655 },
            "Australia": { n: "Student visa AUD 2.050", aud: 2050 },
            "Jerman": { n: "Visa nasional €75", eur: 75 }, "Prancis": { n: "Visa nasional €50 + OFII", eur: 100, est: true },
            "Eropa": { n: "Visa nasional (±€75–100)", eur: 90, est: true }, "Hungaria": { n: "Visa & izin tinggal", eur: 110, est: true },
            "Swedia": { n: "Izin tinggal pelajar SEK 1.500", sek: 1500 }, "Irlandia": { n: "Visa €60 + IRP €300", eur: 360 },
            "Belanda": { n: "MVV/izin tinggal", eur: 228, est: true }, "Norwegia": { n: "Izin tinggal pelajar", eur: 50, est: true }, "Swiss": { n: "Visa nasional", eur: 90, est: true },
            "Kanada": { n: "Study permit CAD 150 + biometrik CAD 85", cad: 235 }, "Selandia Baru": { n: "Student visa", nzd: 750, est: true },
            "Jepang": { n: "Visa pelajar", rp: 400000, est: true }, "Korea": { n: "Visa D-2", rp: 1100000, est: true }, "China": { n: "Visa X", rp: 1000000, est: true },
            "Taiwan": { n: "Resident visa", rp: 1000000, est: true }, "Türkiye": { n: "Visa pelajar + izin tinggal", rp: 1500000, est: true },
            "Rusia": { n: "Visa pelajar", rp: 1000000, est: true }, "Arab Saudi": { n: "Visa pelajar", rp: 0 }, "Singapura": { n: "Student's Pass S$120", rp: 1600000, est: true },
            "Brunei": { n: "Visa pelajar", rp: 300000, est: true }, "Indonesia": { n: "Tidak perlu visa", rp: 0 }
        },
        /* siapa yang menanggung: c = ditanggung beasiswa, r = bayar dulu lalu diganti, g = dapat tunjangan (cair setelah tiba), s = biaya sendiri */
        group: { study: { f: "s", v: "s" }, exchange: { f: "g", v: "s" }, short: { f: "c", v: "c" }, internship: { f: "g", v: "s" }, highschool: { f: "s", v: "s" } },
        prog: {
            chevening: { f: "c", v: "c" }, gates: { f: "c", v: "c", app: ["GBP", 85, "Biaya daftar Cambridge"] },
            clarendon: { app: ["GBP", 75, "Biaya daftar Oxford"] }, weidenfeld: { app: ["GBP", 75, "Biaya daftar Oxford"] },
            fulbright: { f: "c", v: "c" }, lpdp: { f: "r", v: "r" }, garuda: { f: "r", v: "r" }, bim: { f: "r", v: "r" }, bpi: { f: "r", v: "r" }, bib: { f: "r", v: "r" },
            "erasmus-mundus": { f: "g", v: "g" }, "turkiye-burslari": { f: "c" }, gks: { f: "c" }, csc: { f: "c" }, mext: { f: "c" },
            aas: { f: "c", v: "c" }, kaust: { f: "c", v: "c" }, manaaki: { f: "c", v: "c" }, brunei: { f: "c" }, schwarzman: { f: "c", v: "c" },
            "knight-hennessy": { f: "g", v: "g", app: ["USD", 125, "Biaya daftar Stanford"] }, "si-sisgp": { f: "g", app: ["SEK", 900, "Biaya universityadmissions.se"] },
            "daad-hsp": { f: "g" }, "global-ugrad": { f: "c", v: "c" }, "yes-flex": { f: "c", v: "c" }, pearson: { app: ["CAD", 180, "Biaya daftar OUAC", true] },
            isfit: { f: "t", v: "s", note: "ISFiT memberi travel grant untuk sebagian peserta terpilih. Kalau dapat, biaya tiket ini berkurang atau hilang." }, "chinese-bridge": { f: "s", v: "s" }, "korea-winter": { f: "s", v: "s" },
            "nus-amgen": { f: "c", v: "c" }, "tsinghua-amgen": { f: "c", v: "c" }, "amgen-japan": { f: "c", v: "c" }, utrip: { f: "c", v: "c" }, "kaust-vsrp": { f: "c", v: "c" },
            "max-planck": { f: "s" }, "aiesec-gt": { f: "s", v: "s" }, "un-intern": { f: "s", v: "s" },
            "erasmus-exchange": { from: "tr", light: true, buf: [3000000, "Bekal minggu pertama (hibah Erasmus+ cair ±1 minggu setelah tiba)"] }, "erasmus-spring": { from: "tr", light: true, buf: [3000000, "Bekal minggu pertama (hibah Erasmus+ cair ±1 minggu setelah tiba)"] },
            "erasmus-icm": { light: true, buf: [3000000, "Bekal minggu pertama (hibah Erasmus+ cair ±1 minggu setelah tiba)"] }, "erasmus-traineeship": { f: "g", light: true, buf: [3000000, "Bekal minggu pertama (hibah Erasmus+ cair ±1 minggu setelah tiba)"] }
        },
        /* bekerja / au pair: negara tujuan untuk visa & tiket */
        work: { ausbildung: "Jerman", pflege: "Jerman", "aupair-de": "Jerman", "aupair-eu": "Eropa", "aupair-us": "Amerika", "whv-au": "Australia" },
        workTest: { ausbildung: "de-B1", pflege: "de-B2", "aupair-de": "de-A1", "whv-au": "ielts" }
    };
    /* modal untuk satu kartu Opportunities (dipakai untuk daftar "paling hemat") */
    function oppCost(o, today) {
        var p = o.target && window.HC.PROGRAMS.filter(function (x) { return x.id === o.target; })[0];
        if (p) return estimateCost({ program: p, degree: p.degrees.indexOf("S2") >= 0 ? "S2" : p.degrees[0], deadline: dl(p.deadline), today: today });
        var wk = /wkind=([a-z-]+)/.exec(o.plan || "");
        if (wk) { var t0 = day0(today || new Date()); return estimateCost({ wkind: wk[1], langTest: COST.workTest[wk[1]] || null, deadline: new Date(t0.getFullYear(), t0.getMonth() + 6, 1), today: t0 }); }
        return null;
    }
    function rp(x) { return Math.round(x / 50000) * 50000; }
    function conv(o) {
        if (o.rp != null) return o.rp;
        var R = COST.rate;
        return o.usd ? o.usd * R.USD : o.eur ? o.eur * R.EUR : o.aud ? o.aud * R.AUD : o.cad ? o.cad * R.CAD : o.sek ? o.sek * R.SEK : o.nzd ? o.nzd * R.NZD : 0;
    }
    function rupiah(x) { return "Rp " + Math.round(x).toLocaleString("id-ID"); }
    function testFor(text, lang) {
        var t = String(text || "");
        if (lang) return COST.tests[lang] ? [lang] : [];
        if (/Tanpa IELTS|tanpa sertifikat|tanpa tes|wawancara|dasar|tes dari|Tes seleksi|Tes tertulis|dicek saat|^Bahasa Inggris( |$)|Tes bahasa kampus/i.test(t) && !/IELTS 6|IELTS 7|IELTS\/TOEFL|TOEFL\/IELTS|TOEFL \(/.test(t)) {
            return /HSK dasar/.test(t) ? ["hskBasic"] : [];
        }
        var out = [];
        if (/IELTS/.test(t)) out.push("ielts"); else if (/TOEFL/.test(t)) out.push("toefl"); else if (/HSK/.test(t)) out.push("hsk");
        if (/SAT/.test(t)) out.push("sat");
        return out;
    }
    /* q: { program } atau { lang target, work kind } + degree, country, deadline (Date), depart (Date), today */
    function estimateCost(q) {
        var today = day0(q.today || new Date()), items = [];
        var p = q.program, grp = p ? p.group : "work";
        var country = p ? (p.country === "Mana saja" || p.country === "Luar negeri" ? (q.country && q.country !== "Semua" ? q.country : null) : p.country) : COST.work[q.wkind] || null;
        var rule = p ? Object.assign({}, COST.group[grp] || COST.group.study, COST.prog[p.id] || {}) : { f: "s", v: "s" };
        var abroad = country !== "Indonesia" && (p ? true : !!COST.work[q.wkind]);
        var region = country ? COST.region[country] || "eu" : "eu";
        function add(k, label, amt, who, est, note) { items.push({ k: k, label: label, rp: rp(amt), who: who, est: !!est, note: note || "" }); }

        // 1. tes bahasa
        var tests = testFor(p ? p.test : "", q.langTest);
        tests.forEach(function (id) { var t = COST.tests[id]; add("test", t.n, conv(t), "s", t.est); });
        // 2. biaya daftar
        if (rule.app) add("app", rule.app[2], rule.app[1] * COST.rate[rule.app[0]], "s", rule.app[3]);
        // 3. dokumen
        if (abroad) {
            add("docs", "Paspor elektronik (5 tahun)", COST.docs.passport, "s");
            var long = grp === "study" || grp === "exchange" || grp === "highschool" || grp === "work";
            if (rule.light) long = false;
            if (long) add("docs", "Terjemahan tersumpah & legalisir", COST.docs.translate, "s", true);
            if (long) add("docs", "Medical check-up & SKCK", COST.docs.medical + COST.docs.skck, "s", true);
        } else if (p) add("docs", "Legalisir & fotokopi dokumen", 200000, "s", true);
        // 4. visa
        if (abroad && country) {
            var V = COST.visa[country], years = q.degree === "S1" || q.degree === "S3" ? 3.5 : grp === "study" ? 1.5 : 0.5;
            if ((grp === "short" || grp === "internship") && !rule.light && region === "eu" && country !== "Inggris" && country !== "Rusia") V = { n: "Visa Schengen kunjungan singkat €90", eur: 90 };
            if (q.wkind === "whv-au") V = { n: "Work and Holiday visa (462) ±AUD 840 + daftar ballot ±AUD 25", aud: 865, est: true };
            if (V) add("visa", /visa/i.test(V.n) ? V.n : "Visa: " + V.n, V.f ? V.f(years) : conv(V), rule.v || "s", V.est);
        } else if (abroad) add("visa", "Visa (tergantung negara tujuan)", 2000000, rule.v || "s", true);
        // 5. tiket pesawat
        if (abroad) {
            var fr = rule.from || (region === "uk" ? "eu" : region), oneWay = COST.flight[fr] != null ? COST.flight[fr] : COST.flight.eu;
            var rt = (grp === "short" || grp === "internship") && !rule.light;
            add("flight", "Tiket pesawat " + (rt ? "pulang-pergi" : "sekali jalan") + (country ? " ke " + country : ""), rt ? oneWay * 1.8 : oneWay, rule.f || "s", true,
                rule.note ? rule.note : rule.f === "r" ? "Simpan boarding pass & invoice untuk klaim." : rule.f === "c" ? "Biasanya dibelikan panitia, pastikan di surat penerimaan." : "");
            // 6. bekal bulan pertama
            var short = grp === "short" || grp === "internship";
            var buf = short ? 2000000 : COST.buffer[country === "Inggris" ? "uk" : region] || COST.buffer.eu;
            if (grp === "work" && /aupair/.test(q.wkind || "")) buf = 3000000;
            if (q.wkind === "whv-au") { add("buffer", "Dana minimal di rekening (syarat visa, umumnya ±AUD 5.000)", 5000 * COST.rate.AUD, "k", true, "Bukan biaya hangus: ini uang hidupmu di awal sampai dapat kerja."); buf = 0; }
            if (!short && rule.f === "c" && rule.v === "c") buf = 3000000; // beasiswa penuh: uang saku biasanya cair minggu pertama
            if (rule.buf) { buf = rule.buf[0]; }
            if (buf) add("buffer", rule.buf ? rule.buf[1] : short ? "Uang saku pegangan" : "Bekal hidup bulan pertama (sebelum uang saku cair)", buf, "s", true);
        }
        // kelompokkan
        var lost = 0, front = 0, covered = 0, kept = 0;
        items.forEach(function (it) { if (it.who === "s" || it.who === "t") lost += it.rp; else if (it.who === "r" || it.who === "g") front += it.rp; else if (it.who === "k") kept += it.rp; else covered += it.rp; });
        var pre = 0, post = 0;
        items.forEach(function (it) { if (it.who === "c") return; if (it.k === "test" || it.k === "app" || (it.k === "docs" && /Paspor|Legalisir/.test(it.label))) pre += it.rp; else post += it.rp; });
        var dl0 = day0(q.deadline || addWeeks(today, 26));
        var dep = day0(q.depart || new Date(dl0.getFullYear(), dl0.getMonth() + (grp === "study" || grp === "highschool" ? 7 : 4), 1));
        function months(d) { return Math.max(1, Math.round((d - today) / (30.44 * 864e5))); }
        var mPre = months(dl0), mDep = Math.max(months(dep), mPre);
        var monthlyA = Math.ceil((pre / mPre + post / mDep) / 10000) * 10000, monthlyB = Math.ceil(post / mDep / 10000) * 10000;
        var retake = tests.length ? rp(conv(COST.tests[tests[0]])) : 0;
        return { items: items, lost: lost, front: front, covered: covered, kept: kept, total: lost + front + kept, pre: pre, post: post,
            mPre: mPre, mDep: mDep, deadline: dl0, depart: dep, monthlyA: monthlyA, monthlyB: monthlyB, retake: retake, country: country, abroad: abroad };
    }

    /* ---------- Bendera negara (emoji) ---------- */
    var FLAGS = { "Inggris": "🇬🇧", "Amerika": "🇺🇸", "Eropa": "🇪🇺", "Türkiye": "🇹🇷", "Korea": "🇰🇷", "China": "🇨🇳", "Rusia": "🇷🇺", "Arab Saudi": "🇸🇦",
        "Selandia Baru": "🇳🇿", "Irlandia": "🇮🇪", "Prancis": "🇫🇷", "Taiwan": "🇹🇼", "Brunei": "🇧🇳", "Swedia": "🇸🇪", "Jepang": "🇯🇵", "Australia": "🇦🇺",
        "Jerman": "🇩🇪", "Singapura": "🇸🇬", "Kanada": "🇨🇦", "Hungaria": "🇭🇺", "Norwegia": "🇳🇴", "Swiss": "🇨🇭", "Indonesia": "🇮🇩", "Belanda": "🇳🇱",
        "Mana saja": "🌍", "Semua": "🌏" };
    function flag(c) { return FLAGS[c] || "🌍"; }
    /* Program yang sudah tidak ada (mis. IISMA) diganti label umumnya */
    function cleanDream(t) { return t ? String(t).replace(/Exchange semester:\s*IISMA[^·]*/i, "Exchange semester").replace(/\bIISMA\b/gi, "Exchange") : t; }
    try { upgradeGermanPlan(); } catch (e) {}
    window.HC = { CEFR: CEFR, SETTINGS: SETTINGS, PROGRAMS: PROGRAMS, OPPORTUNITIES: OPPORTUNITIES, OPP_CHECKED: OPP_CHECKED, PARTNERS: PARTNERS,
        FIELDS: FIELDS, PORTFOLIO_WHEN: PORTFOLIO_WHEN, LANG_TARGETS: LANG_TARGETS,
        planProgram: planProgram, planLanguage: planLanguage, missions: missions, germanStudyLevel: germanStudyLevel, weekStart: weekStart,
        addWeeks: addWeeks, fmt: fmt, fmtS: fmtS, fmtM: fmtM, dl: dl, flag: flag, FLAGS: FLAGS, cleanDream: cleanDream,
        COST: COST, estimateCost: estimateCost, oppCost: oppCost, rupiah: rupiah };
})();
