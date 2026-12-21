/**
 * Identitas tetap + DATA AWAL (seed) website publik prodi (/prodi).
 *
 * Konten yang tampil di website diatur admin dari CMS (Settings → Website)
 * dan disimpan di database. Data di file ini hanya dipakai sebagai isi awal
 * sebelum admin menyimpan perubahan pertama — lihat `lib/site/defaults.ts`.
 *
 * Profil Program Studi Ekonomi Syariah untuk website publik (/prodi).
 *
 * Konten dinamis (berita & agenda) diambil dari CMS lewat data provider.
 * Data di file ini adalah profil yang jarang berubah — edit langsung di sini.
 *
 * Sumber data terverifikasi (riset publik, 2024–2026):
 * - Kaprodi, Sekprodi, kegiatan prodi: berita resmi uinsgd.ac.id
 * - 148 SKS, kelompok MKU/MKP/MKL, maks. 14 semester: es.uinsgd.ac.id/overview
 * - Akreditasi institusi UIN SGD "Unggul" (BAN-PT, 2024–2029)
 *
 * Yang ditandai `TODO` belum bisa diverifikasi dari sumber publik —
 * cocokkan dengan dokumen resmi prodi sebelum go-live.
 */

export const prodi = {
  name: "Ekonomi Syariah",
  fullName: "Program Studi Ekonomi Syariah",
  shortName: "Eksyar",
  degree: "Sarjana Ekonomi (S.E.)",
  level: "S1",
  faculty: "Fakultas Ekonomi dan Bisnis Islam",
  facultyShort: "FEBI",
  university: "UIN Sunan Gunung Djati Bandung",
  universityShort: "UIN SGD Bandung",
  tagline: "Eksyar Satu, Victory in Harmony!",
  paradigm: "Wahyu Memandu Ilmu dalam Bingkai Akhlak Karimah",
  totalCredits: 148,
  maxSemesters: 14,
  normalDuration: "8 semester",
  prodiAccreditation: "Unggul",
  universityAccreditation: "Unggul",
  universityAccreditationPeriod: "2024–2029",
  officialSite: "https://es.uinsgd.ac.id",
  logo: "/prodi/logo-eksyar.png",
};

export const hero = {
  greeting: "Selamat datang di",
  title: "Ekonomi Syariah",
  description:
    "Kuliah keuangan syariah, zakat, dan industri halal, dengan praktik bersama bank, bursa, dan BAZNAS.",
  /**
   * Foto utama beranda. Default disimpan di repo (public/prodi) supaya tidak
   * bergantung pada situs lain; ganti lewat CMS (Isi website → foto hero).
   */
  image: "/prodi/hero-mahasiswa.jpg" as string | null,
  imageAlt:
    "Mahasiswa Program Studi Ekonomi Syariah UIN Sunan Gunung Djati Bandung",
};

export const pimpinan = [
  {
    name: "Prof. Dr. H. Dudang Gojali, S.Ag., M.Ag.",
    role: "Dekan Fakultas Ekonomi dan Bisnis Islam",
    initials: "DG",
  },
  {
    name: "Prof. Dr. Iwan Setiawan, S.Ag., M.Pd., M.E.Sy.",
    role: "Wakil Dekan I Bidang Akademik FEBI",
    initials: "IS",
  },
  {
    name: "Dr. Muhammad Zaky, M.Si.",
    role: "Wakil Dekan II Bidang Administrasi Umum, Perencanaan & Keuangan FEBI",
    initials: "MZ",
  },
  {
    name: "Dr. H. Kadar Nurjaman, S.E., M.M.",
    role: "Wakil Dekan III Bidang Kemahasiswaan, Alumni & Kerja Sama FEBI",
    initials: "KN",
  },
  {
    name: "Dr. Evi Sopiah, M.Ag., CIIQA, CIELP",
    role: "Ketua Program Studi Ekonomi Syariah",
    initials: "ES",
  },
  {
    name: "Anisa Ilmia, M.E.",
    role: "Sekretaris Program Studi Ekonomi Syariah",
    initials: "AI",
  },
];

export const sambutan = {
  name: "Dr. Evi Sopiah, M.Ag.",
  role: "Ketua Program Studi Ekonomi Syariah",
};

// TODO: ganti dengan rumusan visi, misi, dan tujuan resmi hasil FGD prodi.
export const visi =
  "Menjadi program studi Ekonomi Syariah yang unggul dan kompetitif dalam pengembangan ilmu ekonomi Islam berlandaskan paradigma wahyu memandu ilmu dalam bingkai akhlak karimah di tingkat nasional dan internasional.";

export const misi = [
  "Menyelenggarakan pendidikan ekonomi syariah yang integratif, adaptif terhadap perkembangan teknologi, dan relevan dengan kebutuhan dunia kerja.",
  "Mengembangkan penelitian ekonomi dan keuangan syariah yang menjawab persoalan umat dan mendukung perumusan kebijakan.",
  "Melaksanakan pengabdian kepada masyarakat melalui pemberdayaan ekonomi umat, literasi keuangan syariah, dan penguatan ekosistem halal.",
  "Membangun kerja sama dengan lembaga keuangan, industri halal, pemerintah, asosiasi, dan perguruan tinggi di dalam maupun luar negeri.",
];

export const tujuan = [
  "Menghasilkan sarjana ekonomi syariah yang berakhlak karimah, profesional, dan berdaya saing.",
  "Menghasilkan karya ilmiah ekonomi syariah yang bermanfaat dan terpublikasi.",
  "Menghasilkan program pengabdian yang berdampak pada kesejahteraan masyarakat.",
  "Terwujudnya jejaring kemitraan strategis yang mendukung tridarma perguruan tinggi.",
];

export const sejarah = [
  "Program Studi Ekonomi Syariah (S1) UIN Sunan Gunung Djati Bandung berdiri secara resmi melalui Keputusan Direktur Jenderal Pendidikan Islam Nomor 1279 Tahun 2015 tanggal 3 Februari 2015. Pada fase awal penyelenggaraannya, program studi ini bernaung di bawah Fakultas Syariah dan Hukum (FSH) di Kampus 1 Cibiru.",
  "Seiring terbitnya Peraturan Menteri Agama (PMA) Republik Indonesia Nomor 27 Tahun 2020 tentang pembentukan Fakultas Ekonomi dan Bisnis Islam (FEBI), Program Studi Ekonomi Syariah resmi bertransformasi menjadi salah satu program studi unggulan di bawah FEBI UIN Sunan Gunung Djati Bandung yang berpusat di Kampus 2 Jl. Cimencrang, Gedebage, Kota Bandung.",
  "Dalam perjalanannya, dosen dan sivitas akademika Ekonomi Syariah dikenal aktif melahirkan inovasi riset dan pengabdian masyarakat, termasuk menginisiasi Desa Ekowisata Halal di Desa Indragiri, Kecamatan Rancabali, Kabupaten Bandung yang meraih penghargaan konservasi lingkungan dari Bupati Bandung, pengelolaan Galeri Investasi Syariah BEI bersama MNC Sekuritas, serta kolaborasi strategis bersama Bank Indonesia, OJK, BAZNAS, dan industri keuangan syariah nasional.",
];

export const faktaSingkat = [
  { value: "148", unit: "SKS", label: "Beban studi sarjana" },
  { value: "8", unit: "Semester", label: "Masa studi normal" },
  { value: "3", unit: "Kelompok", label: "MKU · MKP · MKL" },
  { value: "Unggul", unit: "", label: "Akreditasi institusi UIN SGD" },
];

export const kelompokMataKuliah = [
  {
    code: "MKU",
    title: "Mata Kuliah Keahlian Utama",
    description:
      "Inti keilmuan ekonomi syariah: teori ekonomi mikro & makro Islam, fiqh muamalah, keuangan dan perbankan syariah, serta metodologi riset ekonomi.",
  },
  {
    code: "MKP",
    title: "Mata Kuliah Keahlian Pendukung",
    description:
      "Penunjang kompetensi: akuntansi, statistika & ekonometrika, manajemen, kewirausahaan, serta teknologi keuangan.",
  },
  {
    code: "MKL",
    title: "Mata Kuliah Kompetensi Lainnya",
    description:
      "Penguatan karakter dan wawasan: studi keislaman, bahasa, kewarganegaraan, KKN, magang, dan tugas akhir.",
  },
];

export const bidangKajian = [
  {
    title: "Perbankan & Keuangan Syariah",
    description:
      "Operasional bank syariah, pasar modal syariah, asuransi syariah, manajemen risiko, dan fintech.",
  },
  {
    title: "Ekonomi Sosial Islam (ZISWAF)",
    description:
      "Zakat, infak, sedekah, dan wakaf produktif sebagai instrumen pemberdayaan dan pengentasan kemiskinan.",
  },
  {
    title: "Industri & Bisnis Halal",
    description:
      "Rantai pasok halal, sertifikasi halal UMK, kewirausahaan syariah, dan pemasaran produk halal.",
  },
  {
    title: "Kebijakan & Pembangunan",
    description:
      "Ekonomi pembangunan Islam, kebijakan fiskal & moneter, serta analisis data ekonomi.",
  },
];

export type KurikulumYear = {
  label: string;
  semesters: { name: string; courses: string[] }[];
};

// TODO: sesuaikan dengan struktur kurikulum resmi (dokumen kurikulum prodi).
export const kurikulum: KurikulumYear[] = [
  {
    label: "Tahun I",
    semesters: [
      {
        name: "Semester 1",
        courses: [
          "Pengantar Ekonomi Islam",
          "Pengantar Ilmu Ekonomi",
          "Matematika Ekonomi",
          "Ulumul Qur'an & Hadis",
          "Bahasa Arab",
          "Pancasila & Kewarganegaraan",
        ],
      },
      {
        name: "Semester 2",
        courses: [
          "Fiqh Muamalah",
          "Pengantar Akuntansi",
          "Statistika Ekonomi",
          "Pengantar Manajemen",
          "Bahasa Inggris",
          "Sejarah Pemikiran Ekonomi Islam",
        ],
      },
    ],
  },
  {
    label: "Tahun II",
    semesters: [
      {
        name: "Semester 3",
        courses: [
          "Ekonomi Mikro Islam",
          "Akuntansi Syariah",
          "Bank & Lembaga Keuangan Syariah",
          "Ushul Fiqh Ekonomi",
          "Manajemen Keuangan Syariah",
        ],
      },
      {
        name: "Semester 4",
        courses: [
          "Ekonomi Makro Islam",
          "Ekonometrika",
          "Manajemen ZISWAF",
          "Pasar Modal Syariah",
          "Etika Bisnis Islam",
        ],
      },
    ],
  },
  {
    label: "Tahun III",
    semesters: [
      {
        name: "Semester 5",
        courses: [
          "Ekonomi Pembangunan Islam",
          "Asuransi Syariah",
          "Industri Halal",
          "Metodologi Penelitian Ekonomi",
          "Mata Kuliah Pilihan",
        ],
      },
      {
        name: "Semester 6",
        courses: [
          "Kebijakan Fiskal & Moneter Islam",
          "Fintech Syariah",
          "Kewirausahaan Syariah",
          "Seminar Proposal",
          "Mata Kuliah Pilihan",
        ],
      },
    ],
  },
  {
    label: "Tahun IV",
    semesters: [
      {
        name: "Semester 7",
        courses: [
          "Praktik Kerja Lapangan / Magang",
          "Kuliah Kerja Nyata",
          "Mata Kuliah Pilihan",
        ],
      },
      { name: "Semester 8", courses: ["Skripsi", "Ujian Komprehensif"] },
    ],
  },
];

export const profilLulusan = [
  {
    title: "Praktisi Keuangan Syariah",
    description:
      "Mampu menjalankan operasional, analisis pembiayaan, dan pengembangan produk di lembaga keuangan syariah.",
  },
  {
    title: "Pengelola Filantropi Islam",
    description:
      "Mampu merancang dan mengelola program zakat, infak, sedekah, dan wakaf secara profesional dan akuntabel.",
  },
  {
    title: "Wirausaha & Pelaku Industri Halal",
    description:
      "Mampu membangun dan mengembangkan usaha berbasis prinsip syariah serta ekosistem halal.",
  },
  {
    title: "Peneliti & Analis Ekonomi",
    description:
      "Mampu melakukan riset dan analisis kebijakan ekonomi Islam berbasis data dan metodologi ilmiah.",
  },
];

export const capaianPembelajaran = [
  {
    title: "Sikap",
    description:
      "Bertakwa, berakhlak karimah, jujur, dan menjunjung etika bisnis Islam dalam setiap aktivitas ekonomi.",
  },
  {
    title: "Pengetahuan",
    description:
      "Menguasai teori ekonomi konvensional dan Islam, fiqh muamalah, serta sistem keuangan syariah.",
  },
  {
    title: "Keterampilan Umum",
    description:
      "Berpikir kritis, sistematis, dan inovatif; mampu berkomunikasi dan bekerja dalam tim lintas disiplin.",
  },
  {
    title: "Keterampilan Khusus",
    description:
      "Mampu menganalisis masalah ekonomi dan keuangan dengan pendekatan syariah serta merumuskan solusi aplikatif.",
  },
];

export const prospekKarir = [
  {
    title: "Bankir Syariah",
    description: "Bank umum syariah, unit usaha syariah, dan BPR syariah.",
  },
  {
    title: "Analis Keuangan & Investasi",
    description: "Sekuritas, manajer investasi, dan pasar modal syariah.",
  },
  {
    title: "Auditor & Pengawas Syariah",
    description: "Kantor akuntan, dewan pengawas syariah, dan lembaga audit.",
  },
  {
    title: "Amil & Manajer Filantropi",
    description: "BAZNAS, LAZ, badan wakaf, dan program CSR korporasi.",
  },
  {
    title: "Regulator & ASN",
    description:
      "OJK, Bank Indonesia, Kementerian Agama, dan instansi ekonomi.",
  },
  {
    title: "Wirausaha & Konsultan Halal",
    description: "UMKM, startup, dan pendampingan sertifikasi halal.",
  },
  {
    title: "Peneliti & Akademisi",
    description: "Dosen, peneliti, dan analis kebijakan ekonomi Islam.",
  },
  {
    title: "Profesional Fintech Syariah",
    description:
      "Produk, kepatuhan syariah, dan riset di industri teknologi finansial.",
  },
];

/**
 * Sorotan kegiatan yang sudah diberitakan media resmi kampus. Ditampilkan
 * di beranda saat CMS belum punya konten `published`, dan di halaman
 * Kemahasiswaan.
 */
export const sorotan = [
  {
    date: "2026-11-22",
    category: "Kemahasiswaan",
    title: "Cetak Generasi Adaptif, Eksyar Gelar Kompetisi Nasional Esai dan Business Case 2026",
    summary:
      "Sebanyak 54 mahasiswa dari 21 perguruan tinggi beradu gagasan inovatif di Cipta Nusantara Fest x Ex-Tion 2026 yang digelar HMJ Ekonomi Syariah, lewat National Essay Competition dan National Business Case Competition.",
    body: `Aula Fakultas Ekonomi dan Bisnis Islam (FEBI) Kampus I UIN Sunan Gunung Djati Bandung menjadi tempat bertemunya 54 mahasiswa dari 21 perguruan tinggi di Indonesia pada Sabtu–Minggu, 14–15 November 2026. Mereka datang untuk Cipta Nusantara Fest (CNF) x Ex-Tion 2026 Volume 3 Chapter Bandung, kompetisi nasional yang diprakarsai Himpunan Mahasiswa Jurusan (HMJ) Ekonomi Syariah bersama EduAct Creative Hub.

Tema yang diangkat tahun ini adalah "Akselerasi Inovasi sebagai Instrumen Strategis dalam Mendorong Transformasi Digital yang Inklusif dan Adaptif guna Mendukung Pencapaian Sustainable Development Goals (SDGs) 2030".

## Dua cabang lomba, satu tujuan

Kompetisi dibagi ke dalam dua cabang utama: National Essay Competition dan National Business Case Competition. Peserta esai diminta menulis gagasan yang selaras dengan target SDGs, sedangkan peserta business case membedah studi kasus inovasi dan transformasi digital lalu menyusun strategi yang bisa dijalankan. Rangkaian acara dilengkapi National Talkshow dan sesi Wawasan Kebangsaan.

Ketua HMJ Ekonomi Syariah, Muhammad Yudi Saputra, menyebut CNF 2026 dirancang sebagai wadah penguatan budaya akademik sekaligus pengamalan Tri Dharma Perguruan Tinggi. Menurutnya, kedua cabang lomba mendorong mahasiswa berpikir kritis dan analitis, lalu menghasilkan strategi aplikatif di bidang ekonomi, sosial, lingkungan, dan tata kelola.

Ketua Pelaksana, Lukman Nur Hidayat, memastikan seluruh tahapan berjalan lancar, mulai dari seleksi berkas, semifinal, final, hingga malam penganugerahan. Selain mengasah kepemimpinan dan kreativitas peserta jenjang D3, D4, dan S1, forum ini membuka jejaring antarkampus.

## Peserta dari Aceh hingga Nusa Tenggara

Kampus yang mengirim peserta antara lain Universitas Syiah Kuala, Universitas Brawijaya, Universitas Sebelas Maret, Universitas Pendidikan Indonesia, Universitas Jenderal Soedirman, Universitas Negeri Surabaya, Universitas Negeri Malang, Universitas Mataram, UIN Sunan Ampel Surabaya, Universitas Islam Indonesia, Universitas Muhammadiyah Surakarta, Universitas Atma Jaya Yogyakarta, Universitas Pendidikan Ganesha, UPN "Veteran" Jawa Timur, Politeknik Negeri Semarang, Politeknik Negeri Jember, dan Politeknik Perkeretaapian Indonesia Madiun.

Ketua Program Studi Ekonomi Syariah, Dr. Evi Sopiah, M.Ag., CIIQA., CIELP., didampingi Sekretaris Jurusan Anisa Ilma, M.E., memberikan apresiasi kepada panitia. "Kehadiran peserta lintas kampus di Bandung menjadi bukti nyata kontribusi mahasiswa dalam menjawab tantangan pembangunan berkelanjutan," ujarnya.

Panitia berharap gagasan dan model bisnis yang lahir dari CNF x Ex-Tion 2026 tidak berhenti di atas panggung lomba, tetapi benar-benar diterapkan untuk mempercepat ekosistem digital yang inklusif menuju SDGs 2030.`,
    source:
      "https://uinsgd.ac.id/cetak-generasi-adaptif-eksyar-gelar-kompetisi-nasional-esai-dan-business-case-2026/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/11/IMG-20261122-WA0008.jpg",
  },
  {
    date: "2026-11-21",
    category: "Prestasi",
    title: "Lulusan Ekonomi Syariah Raih Adhi Djati Utama pada Wisuda ke-110",
    summary:
      "Hakiki Ramadhan, S.E., lulusan Ekonomi Syariah FEBI, meraih Adhi Djati Utama, anugerah tertinggi bagi wisudawan terbaik, pada Wisuda ke-110 UIN Sunan Gunung Djati Bandung di Gedung Anwar Musaddad.",
    body: `Hakiki Ramadhan, S.E., lulusan Program Studi Ekonomi Syariah FEBI, menerima Adhi Djati Utama, anugerah tertinggi UIN Sunan Gunung Djati Bandung bagi wisudawan terbaik. Penghargaan itu diserahkan pada Sidang Senat Terbuka Wisuda ke-110 Program Sarjana, Magister, dan Doktor di Gedung Anwar Musaddad, Sabtu, 21 November 2026.

Rektor UIN Sunan Gunung Djati Bandung, Prof. Dr. H. Rosihon Anwar, M.Ag., menyerahkan langsung penghargaan tersebut didampingi Dekan FEBI, Prof. Dr. H. Dudang Gojali, M.Ag. Wisuda kali ini mengusung tema "Dari Kalam ke Karya: Wisudawan UIN sebagai Arsitek Perubahan".

## Bersaing dengan nominator lintas fakultas

Adhi Djati Utama tidak hanya menilai IPK. Penilaiannya mencakup prestasi akademik, capaian seni dan olahraga, publikasi karya ilmiah, serta hafalan Al-Qur'an. Hakiki, dengan IPK 3,82, terpilih dari lima nominator terbaik yang berasal dari Fakultas Psikologi, Fakultas Sains dan Teknologi, Fakultas Syariah dan Hukum, serta Fakultas Tarbiyah dan Keguruan.

Tugas akhirnya berupa artikel jurnal terakreditasi SINTA 2 tentang pengaruh volatilitas harga komoditas global (minyak, emas, dan CPO) serta risiko geopolitik terhadap Indeks Saham Syariah Indonesia (ISSI) periode 2022–2024. Ia dibimbing oleh Dr. Muhammad Hasanuddin, M.Ag. dan Anisa Ilma, M.E.

Selama kuliah, Hakiki tercatat sebagai penerima beasiswa GenBI Bank Indonesia, penulis dan kontributor Islamic Finance News (IFN), serta pemegang sejumlah sertifikasi profesi pasar modal. Ia juga aktif sebagai edukator pasar modal syariah bersama IDX Islamic.

## Dari kalam ke karya

Dalam amanatnya, Rektor mengingatkan bahwa kelulusan bukan garis akhir, melainkan pintu menuju pengabdian. Ia memaknai pemindahan tali toga dari kiri ke kanan sebagai simbol peralihan dari dunia kampus yang penuh wacana menuju karya nyata. "Ilmu tanpa amal bagaikan pohon tak berbuah," pesannya, sambil mengajak lulusan tetap berbakti kepada orang tua.

Ketua Program Studi Ekonomi Syariah, Dr. Evi Sopiah, M.Ag., CIIQA., CIELP., didampingi Sekretaris Jurusan Anisa Ilma, M.E., menyampaikan rasa syukur. "Capaian ini sangat membanggakan dan semoga dapat menginspirasi mahasiswa Ekonomi Syariah lainnya," ujarnya. Prodi berharap penghargaan ini menjadi pengingat untuk terus menjaga integritas dan menebar manfaat, baik di dunia profesional maupun di tengah masyarakat.`,
    source:
      "https://uinsgd.ac.id/lulusan-ekonomi-syariah-raih-adhi-djati-utama-pada-wisuda-ke-110/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/11/IMG-20261121-WA00101.jpg",
  },
  {
    date: "2026-11-05",
    category: "Kemahasiswaan",
    title: "HMJ Ekonomi Syariah STAI Muttaqien Purwakarta Studi Banding ke UIN Bandung",
    summary:
      "HMJ Ekonomi Syariah UIN Bandung menerima studi banding HIMAPS Ekonomi Syariah STAI Dr. KH. EZ. Muttaqien Purwakarta di Aula FEBI untuk memperkuat kolaborasi dan wawasan akademik mahasiswa.",
    body: `Himpunan Mahasiswa Jurusan (HMJ) Ekonomi Syariah UIN Sunan Gunung Djati Bandung menerima kunjungan studi banding Himpunan Mahasiswa Program Studi (HIMAPS) Ekonomi Syariah STAI Dr. KH. EZ. Muttaqien Purwakarta di Aula FEBI, Kamis, 5 November 2026.

Kunjungan ini berlangsung dari pukul 09.00 hingga 14.45 WIB. Acara dibuka dengan pembacaan ayat suci Al-Qur'an dan lagu Indonesia Raya, dilanjutkan laporan ketua pelaksana serta sambutan dari perwakilan kedua himpunan dan pimpinan kampus.

## Berbagi program kerja dan pengalaman berorganisasi

Inti kegiatan adalah pengenalan profil dan departemen masing-masing himpunan, sesi tanya jawab, dan Focus Group Discussion (FGD). Pengurus kedua himpunan saling bertukar cerita tentang program kerja, cara mengelola kegiatan, dan tantangan berorganisasi di kampus.

"Forum ini menjadi kesempatan bagi mahasiswa untuk berbagi pengalaman, mendiskusikan program kerja, dan menggali peluang kolaborasi dalam pengembangan organisasi kemahasiswaan," kata Ketua Program Studi Ekonomi Syariah, Dr. Evi Sopiah, M.Ag.

## Bagian dari kemitraan dua program studi

Studi banding ini dirangkaikan dengan penandatanganan nota kesepahaman (MoU) kemitraan Tridharma antara Program Studi S-1 Ekonomi Syariah UIN Bandung dan Program Studi S-1 Ekonomi Syariah STAI Dr. KH. EZ. Muttaqien Purwakarta. Dengan payung kerja sama tersebut, hubungan antarhimpunan diharapkan berlanjut ke kegiatan bersama, seperti kajian, pelatihan, dan pengabdian kepada masyarakat.

Menurut Dr. Evi, penguatan literasi keuangan syariah penting agar mahasiswa tidak hanya paham teori, tetapi juga mampu membaca perkembangan dan kebutuhan masyarakat. Pertemuan antarmahasiswa seperti ini menjadi salah satu jalannya.`,
    source:
      "https://genhalal.id/perkuat-kolaborasi-dan-wawasan-akademik-hmj-ekonomi-syariah-stai-muttaqien-purwakarta-studi-banding-ke-uin-bandung/",
    image: "/prodi/kegiatan/studi-banding-stai-muttaqien.jpg",
  },
  {
    date: "2026-11-05",
    category: "Kerja Sama",
    title: "Perkuat Tridharma, Prodi Ekonomi Syariah Jalin Kemitraan dengan STAI Muttaqien Purwakarta",
    summary:
      "Prodi S-1 Ekonomi Syariah UIN Bandung dan STAI Dr. KH. EZ. Muttaqien Purwakarta menandatangani MoU kemitraan Tridharma yang mencakup pendidikan, penelitian, pengabdian, dan MBKM.",
    body: `Program Studi S-1 Ekonomi Syariah UIN Sunan Gunung Djati Bandung resmi menjalin kemitraan dengan Program Studi S-1 Ekonomi Syariah STAI Dr. KH. EZ. Muttaqien Purwakarta. Nota kesepahaman (MoU) tentang Kemitraan dalam Kegiatan Tridharma Perguruan Tinggi ditandatangani di Aula FEBI, Kamis, 5 November 2026.

Penandatanganan dilakukan oleh Ketua Program Studi Ekonomi Syariah UIN Bandung, Dr. Evi Sopiah, M.Ag., dan Ketua Program Studi Ekonomi Syariah STAI Dr. KH. EZ. Muttaqien Purwakarta, Ade Irvi Nurul Husna, M.A.B. Acara ini dirangkaikan dengan studi banding himpunan mahasiswa kedua program studi.

## Lima bidang kerja sama

Kemitraan ini mencakup lima bidang: pendidikan dan pelatihan, penelitian dan pengembangan, pengabdian kepada masyarakat, pelaksanaan program Merdeka Belajar Kampus Merdeka (MBKM), serta kegiatan lain yang sejalan dengan tujuan kerja sama.

Dengan cakupan tersebut, kedua prodi dapat mengembangkan berbagai kegiatan bersama, mulai dari peningkatan mutu pembelajaran, pengembangan kapasitas dosen dan mahasiswa, penelitian kolaboratif, hingga program pemberdayaan masyarakat.

Dr. Evi menyebut kemitraan ini sebagai langkah strategis untuk meningkatkan kualitas sumber daya manusia, memperkuat penelitian, dan memberi kontribusi bagi kesejahteraan masyarakat. "Penguatan literasi keuangan syariah menjadi penting agar mahasiswa tidak hanya memiliki pemahaman teoretis, tetapi mampu memahami perkembangan dan kebutuhan masyarakat," ujarnya.

## Berlaku lima tahun

MoU ini berlaku selama lima tahun sejak ditandatangani. Pelaksanaan teknis setiap program akan diatur lebih lanjut melalui Perjanjian Kerja Sama (PKS) sesuai kegiatan yang disepakati kedua pihak.

Kedua program studi berharap kemitraan ini melahirkan kolaborasi yang berkelanjutan dan memberi manfaat nyata bagi pengembangan akademik serta masyarakat.`,
    source: "https://uinsgd.ac.id/perkuat-tridharma-perguruan-tinggi/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/11/IMG-20261120-WA0037-scaled.jpg",
  },
  {
    date: "2026-09-24",
    category: "Pengabdian",
    title: "Siapkan Generasi Qurani yang Melek Digital, Prodi Eksyar Gelar PkM Tata Kelola Masjid di Garut",
    summary:
      "Prodi Ekonomi Syariah menggelar PkM literasi keuangan syariah digital dan pengelolaan aset masjid bagi 80 pengurus dari 40 masjid di Masjid Agung Syekh Ja'far Shiddiq, Cibiuk, Garut, bersama Bank Indonesia Jawa Barat dan Bank Muamalat.",
    body: `Program Studi Ekonomi Syariah FEBI UIN Sunan Gunung Djati Bandung menggelar Pengabdian kepada Masyarakat (PkM) di Masjid Agung Syekh Ja'far Shiddiq, Desa Cibiuk Kidul, Kabupaten Garut, Kamis, 24 September 2026. Temanya "Literasi Digitalisasi Keuangan Syariah dan Pengelolaan Aset Masjid Menuju Tata Kelola yang Akuntabel".

Sebanyak 80 pengurus yang mewakili 40 masjid di wilayah tersebut mengikuti pelatihan ini. Kegiatan terselenggara bersama Bank Indonesia, Bank Muamalat, Baitulmaal Muamalat (BMM), unit Perlindungan Konsumen BI, penyedia layanan QRIS, Pemerintah Desa Cibiuk Kidul, dan MUI Kecamatan.

## Tiga pilar: Al-Qur'an, digital, dan finansial

Ketua Program Studi Ekonomi Syariah, Dr. Evi Sopiah, M.Ag., CIIQA., CIELP., didampingi Sekretaris Jurusan Anisa Ilma, M.E., menjelaskan bahwa kegiatan ini merajut tiga hal: kecintaan pada Al-Qur'an, kemampuan memanfaatkan teknologi, dan kebijaksanaan mengelola keuangan.

Materi utama disampaikan dosen Ekonomi Syariah, Dr. Depid Ismail, S.E., M.E.Sy., QIA., CRMP. Pemaparan teknis datang dari tim Kantor Perwakilan Bank Indonesia Jawa Barat, yaitu Eka Nur Frihatin, Moch. Fikri Akbar Kusumah, dan Zalika Nasser, serta Novi Indra R. dari Bank Muamalat. Mereka membahas literasi keuangan syariah, digitalisasi pengelolaan dana umat, dan tata kelola aset masjid yang akuntabel.

## Tidak berhenti di teori

Setelah sesi materi, pengurus masjid langsung praktik dengan pendampingan tim dosen dan mahasiswa Ekonomi Syariah. "Keterlibatan mahasiswa ini tidak hanya membantu masyarakat secara teknis, tetapi menjadi ajang pembelajaran lapangan yang sejalan dengan semangat tridharma perguruan tinggi," jelas Dr. Evi.

Kegiatan ditutup dengan penyerahan 80 mushaf Al-Qur'an dari Baitulmaal Muamalat untuk peserta dan 16 mushaf dari donatur untuk Masjid Agung Syekh Ja'far Shiddiq. Bank Muamalat juga menyumbangkan karpet untuk menunjang kenyamanan ibadah.

Prodi berharap pengurus masjid dapat memanfaatkan teknologi keuangan digital secara optimal, sehingga masjid tumbuh mandiri, berkelanjutan, dan menjadi pusat lahirnya generasi yang cerdas secara spiritual maupun finansial.`,
    source:
      "https://uinsgd.ac.id/siapkan-generasi-qurani-yang-melek-digital-prodi-eksyar-gelar-pkm-tata-kelola-masjid-di-garut/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/09/IMG-20260925-WA0004.jpg",
  },
  {
    date: "2026-08-04",
    category: "Pengabdian",
    title: "Keluarga Cerdas Lawan Judol & Pinjol lewat Investasi Syariah",
    summary:
      "Galeri Investasi Syariah BEI FEBI mengedukasi Tim Penggerak PKK Kelurahan Padasuka tentang bahaya judi online dan pinjol ilegal, perencanaan keuangan keluarga, serta investasi syariah.",
    body: `Galeri Investasi Syariah (GIS) UIN Sunan Gunung Djati Bandung mengajak keluarga menjadi benteng pertama menghadapi judi online (judol) dan pinjaman online (pinjol) ilegal. Ajakan itu disampaikan melalui Sekolah Pasar Modal Syariah bertajuk "Keluarga Cerdas, Keluarga Bebas Cemas: Kiat Keluarga Melawan Judol & Pinjol dengan Investasi Syariah" bersama Tim Penggerak PKK Kelurahan Padasuka, Selasa, 4 Agustus 2026.

Peserta mendapat penjelasan tentang bahaya judol dan pinjol ilegal, cara menyusun rencana keuangan keluarga, serta pengenalan investasi syariah sebagai pilihan yang legal, produktif, dan sesuai prinsip syariah.

## Orang tua sebagai garda depan

Kepala GIS UIN Bandung, Gina Sakinah, S.E.Sy., M.E., menekankan bahwa literasi keuangan perlu dimulai dari rumah. "Di era digital saat ini, praktik judi online dan pinjaman online ilegal berkembang semakin masif dan menyasar berbagai lapisan masyarakat, termasuk generasi muda," ujarnya. Dampaknya, kata Gina, bukan hanya pada ekonomi keluarga, tetapi juga keharmonisan rumah tangga, kesehatan mental, dan masa depan pendidikan anak.

Menurutnya, keluarga yang paham keuangan tidak mudah tergiur janji untung instan atau kemudahan pinjaman. Salah satu langkah nyata adalah mengenal instrumen investasi syariah untuk membangun kesejahteraan secara halal dan berkelanjutan.

## Narasumber dari regulator dan pelaku pasar

Materi disampaikan oleh Rachmatul Karimah dari OJK Jawa Barat (Pengawasan Perilaku Pelaku Usaha Jasa Keuangan), Vivi Hendwiyani dari Divisi Pasar Modal Syariah Bursa Efek Indonesia, dan Asep Muhamad Saepul Milah dari PT Kustodian Sentral Efek Indonesia (KSEI). Mereka membahas perlindungan konsumen, pengenalan pasar modal syariah, dan cara berinvestasi dengan aman.

Ketua PKK Kelurahan Padasuka, Siti Alia, S.IP., M.AP., hadir bersama anggotanya. Dalam sesi diskusi, peserta menanyakan ciri investasi ilegal, cara menghindari jebakan pinjol, hingga langkah awal berinvestasi di pasar modal syariah dengan modal terjangkau.

Kegiatan ini sejalan dengan komitmen FEBI, yang menurut Dekan Prof. Dr. H. Dudang Gojali hadir sebagai pemikir, penggerak, dan pelaku ekonomi syariah. GIS berharap peserta pulang tidak hanya dengan pengetahuan, tetapi juga menjadi agen literasi keuangan di lingkungannya.`,
    source:
      "https://uinsgd.ac.id/dorong-keluarga-lawan-judol-dan-pinjol-lewat-investasi-syariah-gis-uin-bandung-edukasi-pkk-padasuka/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/08/IMG-20260805-WA0020.jpg",
  },
  {
    date: "2026-06-19",
    category: "Karir",
    title: "Gandeng Muamalat Institute, Prodi Ekonomi Syariah Cetak Lulusan Kompeten & Profesional",
    summary:
      "Prodi Ekonomi Syariah dan Muamalat Institute menandatangani Perjanjian Kerja Sama pengembangan talenta, dirangkaikan dengan Pembekalan Karir Mahasiswa Tingkat Akhir di Aula FEBI.",
    body: `Program Studi Ekonomi Syariah UIN Sunan Gunung Djati Bandung menandatangani Perjanjian Kerja Sama dengan Muamalat Institute, lembaga pelatihan, edukasi, dan sertifikasi syariah. Penandatanganan di Aula FEBI ini dirangkaikan dengan Pembekalan Karir Mahasiswa Tingkat Akhir (PKMTA).

Hadir dalam acara tersebut Direktur Eksekutif Muamalat Institute, Dyah Ekowati; Region Head Jawa Barat dan Kalimantan 1 Bank Muamalat, Erick Ermawan; HCBP Region Jabarkal 1 Bank Muamalat Indonesia, Mantiq Al Kindy; serta dosen Ekonomi Syariah, Dr. Irni Cahyani, M.E.

## Karier yang membawa berkah

Dekan FEBI, Prof. Dr. H. Dudang Gojali, M.Ag., menepis anggapan bahwa kuliah Ekonomi Syariah hanya belajar teori agama. Mahasiswa dibekali operasional perbankan syariah, asuransi syariah, pegadaian syariah, hingga analisis produk investasi halal. "Karier bagi lulusannya tidak hanya menghasilkan uang, tapi juga berkah," ujarnya, karena ekonomi dijalankan dengan prinsip keadilan, transparansi, dan bebas riba.

Pilihan kariernya pun luas: praktisi perbankan dan keuangan syariah, konsultan bisnis halal, pengelola lembaga zakat, infak, sedekah, dan wakaf, hingga akademisi dan peneliti.

## Empat bekal menuju dunia kerja

Ketua Program Studi, Dr. Evi Sopiah, M.Ag., mengingatkan bahwa masa kuliah adalah waktu terbaik untuk merencanakan karier. Ia menyebut empat hal yang perlu diasah mahasiswa:

1. Pengalaman langsung lewat praktikum, magang, dan proyek bersama industri.
2. Integritas, kejujuran, dan etos kerja.
3. Kepemimpinan, komunikasi, dan kerja tim melalui organisasi.
4. Lingkar pergaulan yang saling memotivasi dan berbagi informasi peluang kerja.

## Fasilitas industri sebagai laboratorium

Melalui kerja sama ini, Muamalat Institute berkomitmen mendukung pengembangan talenta di lingkungan prodi. Mahasiswa dan dosen Ekonomi Syariah mendapat akses ke fasilitas dan sumber daya Muamalat Institute sebagai laboratorium pembelajaran nyata.

Dengan sinergi kampus dan industri, lulusan Ekonomi Syariah diharapkan siap menjadi penggerak ekosistem ekonomi yang adil dan menyejahterakan.`,
    source:
      "https://uinsgd.ac.id/gandeng-muamalat-institute-uin-bandung-cetak-lulusan-ekonomi-syariah-kompeten-profesional-dan-berkah/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260624-WA0016.jpg",
  },
  {
    date: "2026-06-12",
    category: "Akademik",
    title: "2 Mahasiswa Ekonomi Syariah Lulus Munaqasah melalui Publikasi Jurnal Ilmiah Terakreditasi SINTA",
    summary:
      "Hakiki Ramadhan (Jurnal Share SINTA 2) dan Sabila Syifa Noorazlina (Jurnal JEMSI SINTA 4) berhasil menempuh sidang munaqasah skripsi jalur publikasi jurnal ilmiah bereputasi.",
    body: `Dua mahasiswa Program Studi Ekonomi Syariah FEBI UIN Sunan Gunung Djati Bandung, Hakiki Ramadhan dan Sabila Syifa Noorazlina, dinyatakan lulus munaqasah melalui skema tugas akhir berbasis publikasi artikel ilmiah di jurnal terakreditasi nasional. Keduanya menjadi mahasiswa pertama di prodi yang menyelesaikan studi lewat jalur ini.

## Harga komoditas dan saham syariah

Hakiki menerbitkan artikel "Dinamika Harga Komoditas dan Volatilitas Pasar Saham Syariah Indonesia" di Share: Jurnal Ekonomi dan Bisnis Islam terbitan UIN Ar-Raniry, Vol. 15 No. 1 Tahun 2026, yang terindeks SINTA 2.

Penelitiannya menguji pengaruh volatilitas minyak Brent, emas, dan crude palm oil (CPO) terhadap Indeks Saham Syariah Indonesia (ISSI) selama Oktober 2022 hingga Oktober 2024 dengan model GARCH dan EGARCH. Hasilnya, nilai tukar USD/IDR menjadi faktor paling dominan. ISSI dan CPO juga menunjukkan efek leverage yang kuat: kabar buruk mengguncang pasar lebih keras daripada kabar baik.

Temuan ini menunjukkan bahwa pasar saham syariah Indonesia relatif tahan terhadap guncangan geopolitik global, tetapi peka terhadap nilai tukar. Implikasinya, kebijakan makroprudensial perlu menjaga stabilitas rupiah agar minat investor syariah terjaga.

## Pengetahuan, religiusitas, dan sertifikasi halal

Sabila menerbitkan artikel "Pengaruh Pengetahuan dan Religiusitas terhadap Niat Usaha Mikro dan Kecil Penerima Program SEHATI 2025 di Jawa Barat" di JEMSI (Jurnal Ekonomi, Manajemen, dan Akuntansi) Vol. 12 No. 2, April 2026, yang terindeks SINTA 4.

Penelitian ini berangkat dari rendahnya partisipasi pelaku usaha mikro dan kecil (UMK) dalam program Sertifikasi Halal Gratis (SEHATI) BPJPH. Dari survei terhadap 124 pelaku UMK, pengetahuan tentang sertifikasi halal dan tingkat religiusitas terbukti berpengaruh positif dan signifikan terhadap niat mengikuti program. Kedua faktor itu menjelaskan 65,3 persen variasi niat peserta.

## Tradisi riset sejak bangku kuliah

Ketua Program Studi, Dr. Evi Sopiah, M.Ag., CIIQA., CIELP., menyebut capaian ini sebagai tonggak budaya akademik prodi. "Pencapaian ini menjadi bukti bahwa mahasiswa mampu menghasilkan karya ilmiah yang tidak hanya memenuhi tuntutan akademik, tetapi memberikan kontribusi nyata bagi pengembangan ilmu pengetahuan," ujarnya.

Menurutnya, publikasi sejak masa kuliah membangun tradisi riset dan meningkatkan daya saing lulusan. Prodi berharap langkah keduanya diikuti mahasiswa lain.`,
    source:
      "https://uinsgd.ac.id/2-mahasiswa-ekonomi-syariah-lulus-munaqasah-melalui-publikasi-jurnal-ilmiah/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/06/IMG_20260611_152453.jpg",
  },
  {
    date: "2026-06-08",
    category: "Akademik",
    title: "Sekolah Pasar Modal Syariah 2026 di IDX Jawa Barat",
    summary:
      "115 mahasiswa Program Studi Ekonomi Syariah mendalami konsep pasar modal syariah, instrumen investasi saham syariah, hingga pengelolaan portofolio di Kantor Perwakilan BEI Jawa Barat.",
    body: `Galeri Investasi Syariah (GIS) Bursa Efek Indonesia FEBI UIN Sunan Gunung Djati Bandung membawa 115 mahasiswa semester 6 Program Studi Ekonomi Syariah belajar langsung di Kantor Perwakilan Bursa Efek Indonesia (BEI) Jawa Barat. Kegiatan bertajuk "Study in IDX Jabar: Sekolah Pasar Modal Syariah (SPMS) 2026" ini digelar pada Selasa, 9 Juni 2026.

## Belajar dari sumbernya

Wakil Dekan I FEBI, Prof. Dr. Iwan Setiawan, S.Ag., M.Pd., M.E.Sy., membuka kegiatan. Ia menegaskan bahwa mahasiswa FEBI perlu pengalaman praktis, bukan hanya teori di kelas. SPMS memberi kesempatan memahami mekanisme pasar modal syariah langsung dari BEI dan Korea Investment and Sekuritas Indonesia (KISI).

Ketua Program Studi, Dr. Evi Sopiah, M.Ag., CIIQA., CIELP., menyebut kegiatan ini bagian dari upaya meningkatkan literasi dan inklusi keuangan syariah di kalangan mahasiswa. "Pengalaman belajar langsung di Bursa Efek Indonesia akan memberikan pemahaman yang lebih komprehensif mengenai ekosistem investasi syariah," jelasnya.

## Materi dari praktisi

Sri Herlinawati, Deputi Kepala BEI Jawa Barat, memaparkan perkembangan pasar modal Indonesia dan peluang investasi bagi generasi muda. Asep Muhammad, S.Pd., Gallery Manager KISI Bandung, menjelaskan langkah praktis memulai investasi dan pentingnya membangun kebiasaan berinvestasi sejak dini.

Pembina GIS BEI FEBI, Agni Aulia, menjelaskan bahwa SPMS dirancang untuk mengenalkan konsep dasar investasi syariah, mekanisme perdagangan efek syariah, dan peluang karier di sektor pasar modal. "Kami berharap kegiatan ini mampu menumbuhkan minat mahasiswa untuk menjadi investor muda yang cerdas, kritis, dan berorientasi pada prinsip-prinsip syariah," ujarnya.

Prodi berharap SPMS 2026 melahirkan generasi muda yang sadar investasi, memiliki literasi keuangan yang baik, dan ikut mengembangkan ekonomi serta keuangan syariah di Indonesia.`,
    source:
      "https://uinsgd.ac.id/spms-2026-di-idx-jabar-mahasiswa-ekonomi-syariah-didorong-melek-investasi-islam/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260611-WA00111-scaled.jpg",
  },
  {
    date: "2026-04-15",
    category: "Akademik",
    title: "Kuliah Bersama Praktisi Bank Muamalat Indonesia",
    summary:
      "120 mahasiswa Ekonomi Syariah belajar langsung dari praktisi Bank Muamalat Indonesia di KCP Buahbatu tentang operasional bank syariah, layanan nasabah, dan peluang industri keuangan syariah di era digital.",
    body: `Program Studi Ekonomi Syariah FEBI UIN Sunan Gunung Djati Bandung memindahkan ruang kuliahnya ke kantor bank. Sebanyak 120 mahasiswa semester 6 mengikuti "Kuliah Bersama Praktisi Bank Syariah" di Bank Muamalat Indonesia KCP Buahbatu, Rabu, 15 April 2026.

## Tiga praktisi, dua sesi

Kuliah berlangsung dalam dua sesi dengan tiga narasumber dari Bank Muamalat: Seruni Dewi Oktasari (Branch Manager KCP Setiabudi), Erik Mulyana (Branch Manager Dago), dan Masagus Ahmad Rifky (Region Consumer Financing Manager).

Mereka membahas operasional harian bank syariah, strategi melayani nasabah, serta tantangan dan peluang industri keuangan syariah di era digital. Mahasiswa dapat melihat langsung bagaimana akad dan produk yang dipelajari di kelas dijalankan di kantor cabang.

## Menjembatani kampus dan industri

Ketua Program Studi, Dr. Evi Sopiah, M.Ag., didampingi Sekretaris Prodi Anisa Ilma, M.E., menekankan pentingnya kolaborasi akademisi dan praktisi agar kompetensi mahasiswa sesuai kebutuhan industri.

"Mahasiswa diharapkan tidak hanya memahami konsep teoritis perbankan syariah, tetapi mampu melihat implementasinya secara nyata di lapangan," ujarnya. Kuliah bersama praktisi, lanjutnya, menjadi salah satu langkah mencetak lulusan yang adaptif, profesional, dan siap bersaing di sektor keuangan syariah.`,
    source:
      "https://uinsgd.ac.id/tingkatkan-wawasan-prodi-ekonomi-syariah-uin-bandung-gelar-kuliah-bersama-praktisi-bank-muamalat/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/04/IMG_20260416_202807-scaled.jpg",
  },
  {
    date: "2026-04-08",
    category: "Pengabdian",
    title: "Sertifikasi Juru Sembelih Halal di Cibiru Wetan",
    summary:
      "Sertifikat Juru Sembelih Halal (Juleha) diserahkan kepada 15 warga Desa Cibiru Wetan yang mengikuti pelatihan berbasis SKKNI pada November 2025. Program pengabdian ini memperkuat ekosistem halal di tingkat desa.",
    body: `Program Studi Ekonomi Syariah FEBI UIN Sunan Gunung Djati Bandung menyerahkan sertifikat Juru Sembelih Halal (Juleha) kepada 15 warga Desa Cibiru Wetan, Kabupaten Bandung, Rabu, 8 April 2026. Sertifikat dari BPJPH pusat ini merupakan hasil Pengabdian kepada Masyarakat (PkM) berupa pelatihan Juleha berbasis SKKNI yang digelar pada November 2025.

## Menjawab kebutuhan pangan halal

Kesadaran masyarakat terhadap gaya hidup halal terus meningkat. Karena itu dibutuhkan juru sembelih yang kompeten untuk memastikan daging yang dikonsumsi masyarakat aman, sehat, dan halal.

Ketua Program Studi, Dr. Evi Sopiah, M.Ag., didampingi Sekretaris Prodi Anisa Ilma, M.E., menjelaskan bahwa pelatihan tidak hanya mengajarkan teknik penyembelihan. "Pelatihan tidak hanya menekankan teknik penyembelihan, tetapi mencakup aspek higienitas, manajemen, serta pemahaman sertifikasi halal," jelasnya.

## Bekal menuju uji kompetensi

Sertifikat ini dapat digunakan peserta untuk praktik penyembelihan sesuai standar, sekaligus menjadi salah satu syarat mengikuti uji kompetensi Badan Nasional Sertifikasi Profesi (BNSP).

Di Indonesia, penyembelihan hewan halal wajib mengikuti Standar Kompetensi Kerja Nasional Indonesia (SKKNI) Nomor 147 Tahun 2022 tentang Juru Sembelih Halal. Standar ini menjamin kehalalan, kesehatan, serta kesejahteraan hewan.

Lewat program ini, prodi ikut memperkuat ekosistem halal mulai dari tingkat desa, sejalan dengan distingsi Ekonomi Syariah UIN Bandung di bidang industri halal.`,
    source:
      "https://uinsgd.ac.id/prodi-ekonomi-syariah-uin-bandung-serahkan-sertifikat-juleha-di-cibiru-wetan/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/04/IMG_20260416_203512.jpg",
  },
  {
    date: "2026-04-04",
    category: "Kemahasiswaan",
    title: "HMJ Ekonomi Syariah Gelar Eksphoria & Pengembangan Potensi Mahasiswa",
    summary:
      "HMJ Ekonomi Syariah Kabinet Ekselensi menggelar Eksphoria 2026: seminar bersama OJK, kompetisi business plan dan esai dengan 359 peserta, bazar UMKM halal, dan pertunjukan seni.",
    body: `Himpunan Mahasiswa Jurusan (HMJ) Ekonomi Syariah FEBI UIN Sunan Gunung Djati Bandung Kabinet Ekselensi menggelar Eksphoria 2026 di Aula Abdjan Soelaeman Kampus I dan Gedung FEBI Kampus II, Sabtu, 4 April 2026.

Eksphoria, singkatan dari Ekonomi Syariah Euphoria, adalah rangkaian kegiatan edukasi, apresiasi, dan aktualisasi ekonomi syariah. Tahun ini temanya "Integrasi Pemikiran Kritis, Inovasi Sosial, dan Kapabilitas Entrepreneurial Berkelanjutan dalam Kerangka Pembangunan Inklusif dan Pencapaian SDGs Indonesia".

## Empat rangkaian acara

**Seminar Ekonomi Syariah.** Narasumber dari Otoritas Jasa Keuangan (OJK) membahas perkembangan ekonomi syariah di Indonesia.

**Kompetisi Business Plan dan Esai.** Sebanyak 359 peserta dari berbagai perguruan tinggi di Indonesia mengikuti kompetisi hingga tahap semifinal. "Kompetisi ini bertujuan mengasah daya kritis, kreativitas, serta kemampuan peserta dalam merumuskan gagasan dan solusi inovatif berbasis ekonomi syariah," jelas Ketua Program Studi, Dr. Evi Sopiah, M.Ag.

**Bazar UMKM Halal.** Pelaku usaha lokal mendapat ruang untuk memperkenalkan produk halal dan memperluas pasar, sekaligus mengedukasi pengunjung tentang pentingnya konsumsi halal.

**Futura Innovation Hub.** Acara ditutup dengan konser musik dan pertunjukan seni yang menghadirkan Kalé, Elbaji, dan Glacier Term, dikemas sebagai hiburan positif yang tetap berlandaskan prinsip syariah.

## Ekonomi syariah sebagai gaya hidup

Dr. Evi, didampingi Sekretaris Prodi Anisa Ilma, M.E., dan Ex-Officio Eksphoria 2026 Deni Supriatna, menjelaskan bahwa Eksphoria lahir dari pesatnya perkembangan ekonomi syariah yang belum diimbangi pemahaman masyarakat, khususnya generasi muda. "Melalui pendekatan ini, ekonomi syariah tidak hanya dipahami sebagai konsep akademik, tetapi menjadi bagian dari gaya hidup dan budaya masyarakat modern," ujarnya.

HMJ berharap Eksphoria menyatukan edukasi, pemberdayaan ekonomi, dan hiburan untuk menumbuhkan literasi ekonomi syariah serta jiwa kewirausahaan halal.`,
    source:
      "https://uinsgd.ac.id/tingkatkan-literasi-hmj-ekonomi-syariah-uin-bandung-gelar-eksphoria-2026/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/04/IMG-20260416-WA0025-scaled.jpg",
  },
  {
    date: "2025-04-23",
    category: "Penjaminan Mutu",
    title: "Asesmen Lapangan Akreditasi Program Studi S1 Ekonomi Syariah",
    summary:
      "Pelaksanaan Asesmen Lapangan Akreditasi Program Studi S1 Ekonomi Syariah FEBI UIN Sunan Gunung Djati Bandung menuju predikat akreditasi Unggul.",
    body: `Program Studi S-1 Ekonomi Syariah FEBI UIN Sunan Gunung Djati Bandung menjalani Asesmen Lapangan (AL) akreditasi BAN-PT di Aula FEBI pada 23–24 April 2025. Tim asesornya adalah Dr. Moehammad Fathorrazi, M.S. dari Universitas Jember dan Dr. A. Turmudi, S.H., M.Ag. dari UIN Walisongo Semarang.

## Optimisme menuju Unggul

Wakil Rektor I UIN Bandung, Prof. Dr. Dadan Rusmana, M.Ag., membuka asesmen dengan nada optimistis. Menurutnya, akreditasi bukan sekadar kewajiban, tetapi kesempatan untuk terus memacu mutu. UIN Bandung sudah terakreditasi Unggul, dan ia berharap semakin banyak prodi menyusul.

Prof. Dadan menyoroti distingsi Ekonomi Syariah di bidang industri halal. Selain ekonom syariah, praktisi keuangan, dan praktisi bisnis, lulusannya disiapkan menjadi praktisi industri halal, selaras dengan Pusat Kajian Halal yang menjadi keunggulan UIN Bandung.

## Klarifikasi data dan dokumen

Kedua asesor menjelaskan bahwa asesmen lapangan bertujuan mengonfirmasi data dan informasi dalam Laporan Evaluasi Diri (LED) prodi. "Siapkan data selengkap-lengkapnya, agar kami bisa membela hasil akreditasi Ekonomi Syariah di hadapan BAN-PT," pinta salah satu asesor.

Asesmen didukung Lembaga Penjaminan Mutu, LP2M, UPT Perpustakaan, Bagian Akademik, dan Rumah Jurnal. Hadir pula Dekan FEBI Prof. Dr. H. Dudang Gojali, M.Ag., para wakil dekan, ketua dan sekretaris prodi, serta tenaga kependidikan.

Dekan berharap prodi yang dipimpin Dr. Evi Sopiah, M.Ag. dan Anisa Ilma, M.E. meraih nilai Unggul, mengingat upaya menjaga mutu sudah dilakukan dari input, proses, hingga lulusan. Harapan itu kini terwujud: Program Studi Ekonomi Syariah UIN Bandung telah terakreditasi Unggul.`,
    source:
      "https://uinsgd.ac.id/wakil-rektor-i-optimistis-prodi-ekonomi-syariah-raih-nilai-unggul/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2025/04/AL-ESUINSGD.jpg",
  },
  {
    date: "2024-04-25",
    category: "Penjaminan Mutu",
    title: "FGD Penyusunan Visi Misi & Review Kurikulum OBE",
    summary:
      "Prodi melibatkan asosiasi program studi, OJK, praktisi industri, alumni, dan mahasiswa untuk meninjau visi, misi, dan kurikulum menuju akreditasi unggul.",
    body: `Program Studi Ekonomi Syariah FEBI UIN Sunan Gunung Djati Bandung menggelar Focus Group Discussion (FGD) Penyusunan Visi Misi dan Review Kurikulum di Aula FEBI, Kamis, 25 April 2024. Kegiatan ini menjadi bagian dari upaya meningkatkan mutu pendidikan menuju akreditasi Unggul.

## Mendengar banyak pihak

FGD menghadirkan Cupian, S.E., M.T., Ph.D., Ketua Asosiasi Program Studi Ekonomi Islam Indonesia; Aman Suparman, Ph.D., Direktur PT Soka Cipta Niaga; dan Ambar Kartika dari Otoritas Jasa Keuangan. Peserta lainnya adalah Komite Penjamin Mutu, Gugus Penjamin Mutu, dosen, praktisi, alumni, dan mahasiswa.

Wakil Dekan I FEBI, Dr. Iwan Setiawan, M.Pd., M.E.Sy., membuka acara. "Kurikulum yang baik adalah kurikulum yang sesuai dengan zamannya. Oleh karena itu, perlu dilakukan update," tegasnya.

## Visi sebagai ruh kinerja

Ketua Program Studi, Dr. Evi Sopiah, M.Ag., CIIQA., CIELP., menjelaskan bahwa penyusunan ulang visi dan misi diperlukan karena visi, misi, tujuan, dan strategi fakultas serta universitas juga berubah. "Visi akan menjadi cara pandang dan ruh yang melandasi kinerja," ujarnya.

Visi itu kemudian diturunkan ke dalam misi, tujuan, strategi, dan kurikulum yang mengikuti perkembangan ilmu pengetahuan, teknologi, serta kebutuhan industri.

Acara ditutup dengan penandatanganan kerja sama dengan Asosiasi Program Studi Ekonomi Islam Indonesia dan PT Soka Cipta Niaga di bidang industri halal.`,
    source:
      "https://uinsgd.ac.id/tingkatkan-kualitas-prodi-ekonomi-syariah-gelar-fgd-penyusunan-visi-misi-dan-review-kurikulum/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260603-WA0014-scaled.jpg",
  },
  {
    date: "2023-12-12",
    category: "Kewirausahaan",
    title: "Ekspos Produk Kewirausahaan & Lomba Business Plan Mahasiswa",
    summary:
      "Mahasiswa memamerkan 12 produk hasil praktikum Kewirausahaan Syariah dan mempresentasikan laporan bisnisnya pada Ekspos Produk di Aula FEBI.",
    body: `Program Studi Ekonomi Syariah FEBI UIN Sunan Gunung Djati Bandung menggelar Ekspos Produk praktikum Kewirausahaan di Aula FEBI, Senin, 11 Desember 2023. Ekspos ini menjadi puncak praktikum yang memadukan capaian mata kuliah Studi Kelayakan Bisnis, Matematika Keuangan, dan Kewirausahaan Syariah.

## Dua bulan membangun usaha

Praktikum berjalan sejak Oktober 2023. Dalam kurang lebih dua bulan, kelompok mahasiswa merancang, memproduksi, dan menjual produk mereka sendiri, lalu melaporkan hasilnya. Sebanyak 12 produk karya mahasiswa dipamerkan dan dipresentasikan di hadapan sekitar 100 peserta yang mewakili setiap kelompok proyek.

Ketua Jurusan, Dr. Evi Sopiah, M.Ag., membuka acara. Ia menyebut tiga hasil yang ingin dicapai: pengalaman praktis berwirausaha, kemampuan berinovasi dan mengembangkan ide menjadi produk yang menguntungkan, serta kemampuan berinteraksi dengan berbagai pihak di dunia bisnis.

## Dari produk ke sertifikasi halal

Acara juga menghadirkan Pendamping Produk Halal dari kalangan mahasiswa Ekonomi Syariah. Mereka memberi arahan tentang proses sertifikasi halal.

"Harapannya, setelah ini setiap tim bisa mengajukan sertifikasi halal untuk produk yang memenuhi syarat sertifikasi halal self declare," ujar Dr. Evi. Langkah ini sekaligus menjadi kontribusi prodi dalam mendukung sertifikasi halal produk UMKM Indonesia.`,
    source:
      "https://uinsgd.ac.id/ekspos-produk-prodi-ekonomi-syariah-tanamkan-semangat-kewirausahaan-mahasiswa/",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2023/12/IMG-20231212-WA0017.jpg",
  },
  {
    date: "2019-12-18",
    category: "Penghargaan",
    title: "Kembangkan Ekowisata Halal Indragiri, UIN SGD Raih Penghargaan Bupati Bandung",
    summary:
      "Program Desa Ekowisata Halal di Kecamatan Rancabali yang diinisiasi dosen Ekonomi Syariah meraih penghargaan Sinergi Kolaborasi Program Konservasi Pengembangan Wisata Halal pada Jambore Lingkungan II.",
    body: `UIN Sunan Gunung Djati Bandung menerima penghargaan dari Bupati Bandung, H. Dadang M. Naser, untuk kategori Sinergi Kolaborasi Program Konservasi Pengembangan Wisata Halal. Penghargaan diserahkan pada Jambore Lingkungan II di Gedong Budaya Sabilulungan, Senin, 16 Desember 2019, dan diterima Rektor saat itu, Prof. Dr. H. Mahmud, M.Si.

Penghargaan ini mengakui program Desa Ekowisata Halal di kawasan Indragiri, Kecamatan Rancabali, Kabupaten Bandung, yang diinisiasi dosen Ekonomi Syariah.

## Dari riset ke desa

Gagasan desa ekowisata halal datang dari Muhammad Hasanuddin, Ketua Jurusan Ekonomi Syariah saat itu, bersama Dr. Sofian Al Hakim, dengan dukungan dosen senior Dr. H. Atang Abd Hakim. Ide ini lahir dari rangkaian riset: manajemen hotel syariah pada 2016, pariwisata halal di Nusa Tenggara Barat dan Aceh pada 2017, serta wisata halal di Singapura dan Malaysia pada 2018.

Riset tersebut diwujudkan setelah para dosen membimbing Kuliah Kerja Nyata mahasiswa di Indragiri pada 2018 dan menemukan berbagai persoalan di lapangan. Sejak itu, konsep desa ekowisata halal disusun bersama warga.

## Wisata ramah muslim tanpa menghapus kearifan lokal

Menurut Hasanuddin, desa ekowisata halal adalah inovasi pemberdayaan masyarakat desa berbasis lingkungan dan wisata yang dipadukan dengan budaya lokal dan nilai religius. Wisata halal tidak berarti mengubah budaya setempat, melainkan menghadirkan layanan wisata yang ramah bagi wisatawan muslim.

Program ini mendapat dukungan Pemerintah Kabupaten Bandung, DPRD, PTPN VIII, Bank Indonesia, lembaga filantropi, serta pemerintah kecamatan dan desa. Para inisiator berharap kawasan ini menjadi laboratorium inklusif bagi sivitas akademika sekaligus sumber kesejahteraan warga.`,
    source:
      "https://uinsgd.ac.id/rektor-uin-sgd-terima-penghargaan-ekowisata-halal-dari-bupati-bandung/",
    image: null,
  },
];

/** Apresiasi "Selamat & Sukses" dari feed IG @eksyaruinsgd & pemberitaan resmi uinsgd.ac.id. */
export const prestasi = [
  {
    name: "Hakiki Ramadhan",
    initials: "HR",
    achievement:
      "Wisudawan terbaik Adhi Djati Utama Wisuda ke-110 UIN SGD, lulus jalur publikasi jurnal SINTA 2 & kontributor Islamic Finance News (IFN)",
    group: "Mahasiswa & Alumni",
    photo: "/prodi/prestasi/hakiki-ramadhan.jpg",
  },
  {
    name: "Sabila Syifa Noorazlina",
    initials: "SS",
    achievement:
      "Lulus Munaqasah Jalur Publikasi Jurnal Terakreditasi SINTA 4 (JEMSI) tentang Sertifikasi Halal Gratis (SEHATI)",
    group: "Mahasiswa & Alumni",
    photo: "/prodi/prestasi/sabila-syifa.jpg",
  },
  {
    name: "Annisa Nur Salam, S.E., M.E.",
    initials: "AN",
    achievement:
      "1st Best Paper pada The 2nd International Conference on Islamic Economics and Business (ICIEB)",
    group: "Dosen",
    photo: "https://uinsgd.ac.id/wp-content/uploads/2023/10/IMG-20231010-WA0009.jpg",
  },
  {
    name: "Fajar Andrian Sutisna",
    initials: "FA",
    achievement:
      "Juara 1 Kompetisi Business Plan OASE PTKI II Tingkat Nasional & Juara 1 Olimpiade Ekonomi Islam Temilreg FoSSEI",
    group: "Mahasiswa",
    photo: "https://uinsgd.ac.id/wp-content/uploads/2023/06/kontingen-uin-sgd-juara1b.jpg",
  },
  {
    name: "Arjuna Yuhansa R.P. & M. Athar Maulana",
    initials: "AY",
    achievement:
      "Best Equity Research pada UNRAM National Trading Competition — Galeri Investasi Syariah BEI FEBI",
    group: "Mahasiswa",
    photo: "https://uinsgd.ac.id/wp-content/uploads/2023/10/IMG_20231024_114554.jpg",
  },
  {
    name: "Dr. H. Muhammad Hasanuddin, M.Ag. & Dr. Sofian Al Hakim, M.Ag.",
    initials: "MH",
    achievement:
      "Inisiator Desa Ekowisata Halal Indragiri — Penghargaan Sinergi Konservasi & Wisata Halal Bupati Bandung",
    group: "Dosen",
    photo: "https://uinsgd.ac.id/wp-content/uploads/2026/04/IMG-20260416-WA0022.jpg",
  },
  {
    name: "Tim KSEI FORDES Ekonomi Syariah (Achmad Syahrul, Ai Nurendah, Arif Rachman Zuhri)",
    initials: "KF",
    achievement:
      "Juara Umum 1 Temu Ilmiah Regional (Temilreg) FoSSEI Jawa Barat — Cabang Olimpiade Ekonomi Islam & Sharia Business Plan",
    group: "Mahasiswa",
    photo: "https://uinsgd.ac.id/wp-content/uploads/2022/01/IMG-20220705-WA0001.jpg",
  },
  {
    name: "Muhammad Azzam Abdillah",
    initials: "MA",
    achievement: "Juara 1 Bandung Open Tournament Pencak Silat Tingkat Nasional",
    group: "Mahasiswa",
    photo: "https://uinsgd.ac.id/wp-content/uploads/2026/05/IMG-20260521-WA0068.jpg",
  },
  {
    name: "Muhamad Halabi Muzaini",
    initials: "HM",
    achievement: "Ketua Dewan Eksekutif Mahasiswa (DEMA) Fakultas Ekonomi dan Bisnis Islam",
    group: "Mahasiswa",
    photo: null,
  },
  {
    name: "Raditya Fitra",
    initials: "RF",
    achievement: "Wakil Ketua Dewan Eksekutif Mahasiswa (DEMA) UIN Sunan Gunung Djati Bandung",
    group: "Mahasiswa",
    photo: null,
  },
  {
    name: "Evita Farcha Kamila",
    initials: "EF",
    achievement: "Delegasi Student Mobility di Universiti Teknologi MARA (UiTM) Malaysia",
    group: "Mahasiswa & Alumni",
    photo: null,
  },
];

/**
 * Mitra kerja sama prodi/fakultas yang tercatat di pemberitaan resmi UIN SGD
 * dan akun Instagram prodi. Tambah atau ubah lewat CMS.
 */
export const mitra = [
  {
    name: "Bursa Efek Indonesia",
    logo: "/prodi/mitra/idx.png",
    description:
      "Galeri Investasi Syariah BEI FEBI (bersama MNC Sekuritas, 2021) dan Sekolah Pasar Modal Syariah.",
    url: "https://www.idx.co.id/",
  },
  {
    name: "Bank Muamalat Indonesia",
    logo: "/prodi/mitra/muamalat.svg",
    description:
      "Kuliah praktisi, seminar karir, kerja sama Muamalat Institute, dan magang di jaringan kantor cabang.",
    url: "https://www.bankmuamalat.co.id/",
  },
  {
    name: "Bank Indonesia Jawa Barat",
    logo: "/prodi/mitra/bi.png",
    description:
      "Kolaborasi edukasi ekonomi syariah, ISEF/FESyar, dan program Beasiswa Bank Indonesia (GenBI).",
    url: "https://www.bi.go.id/",
  },
  {
    name: "bank bjb syariah",
    logo: "/prodi/mitra/bjbsyariah.png",
    description:
      "Perjanjian kerja sama Program Duta Maslahah dan literasi perbankan syariah dengan UIN SGD.",
    url: "https://www.bjbsyariah.co.id/",
  },
  {
    name: "Otoritas Jasa Keuangan",
    logo: "/prodi/mitra/ojk.png",
    description:
      "Narasumber FGD kurikulum, pengawasan industri keuangan non-bank syariah, dan edukasi konsumen.",
    url: "https://www.ojk.go.id/",
  },
  {
    name: "BAZNAS",
    logo: "/prodi/mitra/baznas.svg",
    description:
      "Mitra riset manajemen ZISWAF dan program Beasiswa Cendekia BAZNAS bagi mahasiswa UIN SGD.",
    url: "https://baznas.go.id/",
  },
  {
    name: "Bank Tabungan Negara (BTN Syariah)",
    logo: "/prodi/mitra/btn.svg",
    description:
      "Mitra strategis layanan perbankan kampus dan pengembangan ekosistem pembiayaan perumahan syariah.",
    url: "https://www.btn.co.id/",
  },
  {
    name: "MNC Sekuritas",
    logo: "/prodi/mitra/mncsekuritas.png",
    description:
      "Mitra pendiri Galeri Investasi Syariah (GIS) BEI FEBI UIN SGD dan fasilitator akun saham syariah.",
    url: "https://www.mncsekuritas.id/",
  },
];

export const kegiatanMahasiswa = [
  {
    title: "HMJ Ekonomi Syariah (SE-FEST & Eksphoria)",
    description:
      "Himpunan Mahasiswa Jurusan Ekonomi Syariah yang menyelenggarakan Sharia Economic Festival (SE-FEST), Eksphoria, seminar nasional, dan advokasi mahasiswa.",
  },
  {
    title: "FoSEI (Forum Silaturahmi Studi Ekonomi Islam)",
    description:
      "Kelompok studi ekonomi Islam tempat mahasiswa mendalami riset fikih muamalah, kebijakan ekonomi syariah, dan persiapan kompetisi ilmiah nasional (Temilnas/Temilreg).",
  },
  {
    title: "KSPM & Galeri Investasi Syariah (GIS) BEI FEBI",
    description:
      "Kelompok Studi Pasar Modal yang mengelola edukasi investasi saham syariah, Sekolah Pasar Modal Syariah (SPMS), dan riset portofolio bersama BEI & MNC Sekuritas.",
  },
  {
    title: "Kuliah Praktisi, Klinik Halal & Pengabdian Desa Binaan",
    description:
      "Pembelajaran langsung bersama praktisi bank syariah/regulator, pendampingan sertifikasi halal UMKM & Juleha, serta program Green Halal Village di Desa Indragiri.",
  },
];

/**
 * Beasiswa yang tersedia bagi mahasiswa UIN SGD (sumber: uinsgd.ac.id,
 * beasiswa.uinsgd.ac.id, BAZNAS — 2026). Periode berubah tiap tahun: perbarui
 * lewat CMS setiap ada pengumuman baru.
 */
export const beasiswa = [
  {
    name: "KIP Kuliah",
    provider: "Pemerintah (Kemenag)",
    period: "26 Agustus – 13 September 2026 (mahasiswa baru)",
    description:
      "Bantuan biaya pendidikan dan biaya hidup bagi mahasiswa baru dari keluarga kurang mampu yang berprestasi.",
    requirements: [
      "Mahasiswa baru UIN SGD tahun akademik 2026/2027",
      "Kartu KIP / KKS / SKTM dan data desil",
      "Rapor semester 1–6 dan ijazah/SKL dilegalisir",
      "Bukti penghasilan orang tua & pembayaran listrik",
    ],
    url: "https://beasiswa.uinsgd.ac.id",
  },
  {
    name: "Beasiswa Cendekia BAZNAS",
    provider: "BAZNAS RI",
    period: "9 – 27 September 2026",
    description:
      "Beasiswa bagi mahasiswa S1 semester 5 kategori prestasi, aktivis, atau disabilitas; UIN SGD termasuk kampus mitra.",
    requirements: [
      "Mahasiswa S1 semester 5",
      "IPK minimal 3,00",
      "Kategori prestasi, aktivis, atau disabilitas",
      "Esai & surat rekomendasi",
    ],
    url: "https://uinsgd.ac.id/beasiswa-cendekia-baznas-2026-telah-dibuka/",
  },
  {
    name: "Beasiswa Bank Indonesia (GenBI)",
    provider: "Bank Indonesia",
    period: "Mengikuti pengumuman kampus",
    description:
      "Bantuan bulanan, pelatihan kepemimpinan, dan komunitas Generasi Baru Indonesia (GenBI) — relevan untuk mahasiswa ekonomi syariah.",
    requirements: ["Diumumkan melalui portal beasiswa UIN SGD"],
    url: "https://beasiswa.uinsgd.ac.id",
  },
  {
    name: "Djarum Beasiswa Plus",
    provider: "Djarum Foundation",
    period: "Pendaftaran daring (biasanya Maret – Mei)",
    description:
      "Dana pendidikan bulanan selama satu tahun disertai pelatihan soft skill.",
    requirements: ["Diumumkan melalui portal beasiswa UIN SGD"],
    url: "https://beasiswa.uinsgd.ac.id",
  },
  {
    name: "Beasiswa Prestasi & Tahfidz",
    provider: "UIN Sunan Gunung Djati Bandung",
    period: "Mengikuti pengumuman kampus",
    description:
      "Untuk mahasiswa berprestasi akademik/non-akademik dan penghafal Al-Qur'an.",
    requirements: ["Diumumkan melalui portal beasiswa UIN SGD"],
    url: "https://uinsgd.ac.id/beasiswa/",
  },
];

/** Tonggak sejarah (sumber: uinsgd.ac.id/sejarah, febi.uinsgd.ac.id). */
export const timeline = [
  {
    year: "1968",
    title: "IAIN Sunan Gunung Djati berdiri",
    description:
      "8 April 1968 berdasarkan Keputusan Menteri Agama No. 56 Tahun 1968, diprakarsai tokoh umat Islam Jawa Barat.",
  },
  {
    year: "1993",
    title: "Perluasan fakultas",
    description:
      "Fakultas Dakwah dan Fakultas Adab didirikan, memperluas cakupan keilmuan kampus.",
  },
  {
    year: "2003",
    title: "Rintisan FEBI",
    description:
      "Rintisan pendirian Fakultas Ekonomi dan Bisnis Islam dimulai sebagai tindak lanjut kajian Konsorsium Keilmuan.",
  },
  {
    year: "2005",
    title: "Menjadi UIN Sunan Gunung Djati",
    description:
      "10 Oktober 2005, IAIN bertransformasi menjadi UIN Sunan Gunung Djati Bandung (Perpres No. 57 Tahun 2005).",
  },
  {
    year: "2015",
    title: "SK Penyelenggaraan S1 Ekonomi Syariah",
    description:
      "3 Februari 2015, terbit SK Dirjen Pendidikan Islam Nomor 1279 Tahun 2015 tentang izin penyelenggaraan Program Studi S1 Ekonomi Syariah.",
  },
  {
    year: "2018",
    title: "Juara 1 ISEF BI & Rekognisi Internasional",
    description:
      "Mahasiswa Ekonomi Syariah meraih Juara 1 Indonesia Sharia Economic Festival (ISEF) Bank Indonesia dan mengikuti Student Exchange di Universiti Malaya serta UiTM Malaysia.",
  },
  {
    year: "2019",
    title: "Penghargaan Desa Ekowisata Halal Indragiri",
    description:
      "Inovasi Desa Ekowisata Halal di Kecamatan Rancabali yang digagas dosen Ekonomi Syariah meraih penghargaan konservasi dari Bupati Bandung.",
  },
  {
    year: "2020",
    title: "Resmi Bernaung di Bawah FEBI",
    description:
      "Berdasarkan PMA RI Nomor 27 Tahun 2020, Fakultas Ekonomi dan Bisnis Islam (FEBI) resmi berdiri dan menaungi Prodi Ekonomi Syariah di Kampus 2 Gedebage.",
  },
  {
    year: "2021",
    title: "Galeri Investasi Syariah BEI",
    description:
      "13 Oktober 2021, FEBI meresmikan Galeri Investasi Syariah BEI bersama MNC Sekuritas sebagai laboratorium pasar modal syariah.",
  },
  {
    year: "2024",
    title: "UIN SGD Terakreditasi Unggul",
    description:
      "Akreditasi institusi peringkat Unggul dari BAN-PT berlaku 2024–2029, diikuti FGD pemutakhiran kurikulum Ekonomi Syariah menuju Unggul.",
  },
];

/**
 * Dosen tetap & pengajar Program Studi Ekonomi Syariah FEBI UIN SGD
 * (diimpor & diverifikasi dari arsip es.uinsgd.ac.id, Digilib UIN SGD, SINTA, dan FEBI).
 */
export const dosen = [
  {
    name: "Dr. Evi Sopiah, M.Ag., CIIQA, CIELP",
    initials: "ES",
    role: "Ketua Program Studi · Lektor",
    expertise: ["Ekonomi Islam", "Industri Halal", "Perilaku Konsumen Muslim"],
    pendidikan: "S3 Studi Islam / Ekonomi Islam — UIN Sunan Gunung Djati Bandung",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Evi+Sopiah+UIN+Sunan+Gunung+Djati",
    konsultasi: "Senin–Kamis, 09.00–15.00 WIB (Ruang Prodi Ekonomi Syariah Lt. 2 FEBI)",
  },
  {
    name: "Anisa Ilmia, M.E.",
    initials: "AI",
    role: "Sekretaris Program Studi · Asisten Ahli",
    expertise: ["Ekonomi Syariah", "Keuangan Sosial Islam", "ZISWAF"],
    pendidikan: "S2 Ekonomi Syariah",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Anisa+Ilmia+UIN+Sunan+Gunung+Djati",
    konsultasi: "Senin–Jumat, 09.00–15.00 WIB (Ruang Prodi Ekonomi Syariah Lt. 2 FEBI)",
  },
  {
    name: "Prof. Dr. H. Dudang Gojali, S.Ag., M.Ag.",
    initials: "DG",
    role: "Guru Besar · Dekan FEBI",
    expertise: ["Fiqh Muamalah", "Hukum Ekonomi Syariah", "Filsafat Hukum Islam"],
    pendidikan: "S3 Hukum Islam — UIN Sunan Gunung Djati Bandung",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Dudang+Gojali+UIN+Sunan+Gunung+Djati",
  },
  {
    name: "Prof. Dr. Iwan Setiawan, S.Ag., M.Pd., M.E.Sy.",
    initials: "IS",
    role: "Guru Besar · Wakil Dekan I FEBI",
    expertise: ["Ekonomi Pembangunan Islam", "Pemberdayaan Ekonomi Umat", "Manajemen Pendidikan"],
    pendidikan: "S3 Ekonomi Islam — UIN Sunan Gunung Djati Bandung",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Iwan+Setiawan+UIN+Sunan+Gunung+Djati",
  },
  {
    name: "Dr. Muhammad Zaky, M.Si.",
    initials: "MZ",
    role: "Wakil Dekan II FEBI · Lektor Kepala",
    expertise: ["Manajemen Keuangan Syariah", "Tata Kelola Organisasi", "Ekonomi Makro"],
    pendidikan: "S3 Ilmu Ekonomi / Manajemen",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Muhammad+Zaky+UIN+Sunan+Gunung+Djati",
  },
  {
    name: "Dr. H. Kadar Nurjaman, S.E., M.M.",
    initials: "KN",
    role: "Wakil Dekan III FEBI · Lektor Kepala",
    expertise: ["Kewirausahaan Syariah", "Manajemen SDM", "Studi Kelayakan Bisnis"],
    pendidikan: "S3 Ilmu Manajemen",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Kadar+Nurjaman+UIN+Sunan+Gunung+Djati",
  },
  {
    name: "Prof. Dr. H. Atang Abd. Hakim, M.A.",
    initials: "AH",
    role: "Guru Besar Ekonomi Islam",
    expertise: ["Pemikiran Ekonomi Islam", "Ushul Fiqh Ekonomi", "Metodologi Studi Islam"],
    pendidikan: "S3 Studi Islam — IAIN Syarif Hidayatullah Jakarta",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Atang+Abd+Hakim+UIN+Sunan+Gunung+Djati",
  },
  {
    name: "Prof. Dr. H. Ahmad Hasan Ridwan, M.Ag.",
    initials: "AR",
    role: "Guru Besar",
    expertise: ["Filsafat Ekonomi Syariah", "Fiqh Zakat & Wakaf", "Hukum Ekonomi Islam"],
    pendidikan: "S3 Hukum Islam — UIN Sunan Gunung Djati Bandung",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Ahmad+Hasan+Ridwan+UIN+Sunan+Gunung+Djati",
  },
  {
    name: "Dr. H. Muhammad Hasanuddin, M.Ag.",
    initials: "MH",
    role: "Dosen Tetap · Inisiator Desa Ekowisata Halal",
    expertise: ["Ekowisata Halal", "Fiqh Muamalah", "Lembaga Keuangan Syariah"],
    pendidikan: "S3 Hukum Ekonomi Syariah — UIN Sunan Gunung Djati Bandung",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Muhammad+Hasanuddin+UIN+Sunan+Gunung+Djati",
  },
  {
    name: "Dr. H. Abdullah Safe'i, M.Ag.",
    initials: "AS",
    role: "Dosen Tetap · Lektor Kepala",
    expertise: ["Etika Bisnis Islam", "Ushul Fiqh", "Tafsir & Hadis Ekonomi"],
    pendidikan: "S3 Studi Islam — UIN Sunan Gunung Djati Bandung",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Abdullah+Safei+UIN+Sunan+Gunung+Djati",
  },
  {
    name: "Suteja Wira Dana Kusuma, M.E.",
    initials: "SW",
    role: "Dosen Tetap · Pembina GIS BEI FEBI",
    expertise: ["Ekonomi Makro Islam", "Pasar Modal Syariah", "Ekonometrika"],
    pendidikan: "S2 Ilmu Ekonomi & Keuangan Syariah",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Suteja+Wira+Dana+Kusuma",
  },
  {
    name: "Reza Fauzi Nazar, M.E.",
    initials: "RN",
    role: "Dosen Tetap",
    expertise: ["Perbankan Syariah", "Manajemen Keuangan Syariah", "Fintech Syariah"],
    pendidikan: "S2 Ekonomi Syariah",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Reza+Fauzi+Nazar",
  },
  {
    name: "Depid Ismail, M.E.Sy.",
    initials: "DI",
    role: "Dosen Tetap",
    expertise: ["Ekonomi Mikro Islam", "Kewirausahaan Syariah", "Bisnis Halal"],
    pendidikan: "S2 Ekonomi Syariah — UIN Sunan Gunung Djati Bandung",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Depid+Ismail",
  },
  {
    name: "Nabiela Rizki Alifa, M.E.",
    initials: "NR",
    role: "Dosen Tetap",
    expertise: ["Ekonomi Pembangunan Islam", "Statistika Ekonomi", "Industri Halal"],
    pendidikan: "S2 Ekonomi Islam",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Nabiela+Rizki+Alifa",
  },
  {
    name: "Zia Sidqurrahman, M.E.",
    initials: "ZS",
    role: "Dosen Tetap",
    expertise: ["Pasar Modal Syariah", "Manajemen Risiko Syariah", "Investasi Islam"],
    pendidikan: "S2 Ekonomi & Keuangan Syariah",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Zia+Sidqurrahman",
  },
  {
    name: "Annisa Nur Salam, M.E.",
    initials: "AN",
    role: "Dosen Tetap",
    expertise: ["Ekonomi Moneter Islam", "Kebijakan Fiskal Islam", "Ekonomi Internasional"],
    pendidikan: "S2 Ilmu Ekonomi Islam",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Annisa+Nur+Salam",
  },
  {
    name: "Dr. Dedi Suyandi, M.Ag.",
    initials: "DS",
    role: "Dosen Tetap · Lektor",
    expertise: ["Sejarah Pemikiran Ekonomi Islam", "Manajemen ZISWAF"],
    pendidikan: "S3 Ekonomi Islam — UIN Sunan Gunung Djati Bandung",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Dedi+Suyandi",
  },
  {
    name: "Yuda Septia Fitri, M.E.",
    initials: "YF",
    role: "Dosen Tetap",
    expertise: ["Kewirausahaan Syariah", "Pemasaran Islami", "UMKM Halal"],
    pendidikan: "S2 Ekonomi Syariah",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Yuda+Septia+Fitri",
  },
  {
    name: "Herry Sutanto, M.M.",
    initials: "HS",
    role: "Dosen Tetap · Lektor",
    expertise: ["Manajemen Perbankan Syariah", "Manajemen Sumber Daya Insani"],
    pendidikan: "S2 Magister Manajemen",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Herry+Sutanto+UIN+Bandung",
  },
  {
    name: "Widiawati, M.E.",
    initials: "WW",
    role: "Dosen Tetap",
    expertise: ["Fintech Syariah", "Ekonomi Digital Islam", "Keuangan Mikro Syariah"],
    pendidikan: "S2 Ekonomi Syariah",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Widiawati+Ekonomi+Syariah",
  },
  {
    name: "Ramadhani Irma Tripalupi, M.E.",
    initials: "RT",
    role: "Dosen Tetap",
    expertise: ["Asuransi Syariah (Takaful)", "Perencanaan Keuangan Islam"],
    pendidikan: "S2 Ekonomi Syariah",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Ramadhani+Irma+Tripalupi",
  },
  {
    name: "Dr. Sofian Al Hakim, M.Ag.",
    initials: "SH",
    role: "Dosen Tetap · Lektor Kepala",
    expertise: ["Pariwisata & Ekowisata Halal", "Sosiologi Ekonomi Islam"],
    pendidikan: "S3 Studi Islam — UIN Sunan Gunung Djati Bandung",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Sofian+Al+Hakim+UIN+Sunan+Gunung+Djati",
  },
  {
    name: "Dr. Neneng Hartati, M.Ag.",
    initials: "NH",
    role: "Dosen Tetap · Lektor Kepala",
    expertise: ["Manajemen Pembiayaan Syariah", "Operasional Bank Syariah"],
    pendidikan: "S3 Ekonomi Islam — UIN Sunan Gunung Djati Bandung",
    sinta: "https://sinta.kemdikbud.go.id/",
    scholar: "https://scholar.google.com/citations?hl=id&q=Neneng+Hartati+UIN+Sunan+Gunung+Djati",
  },
];

/** Fasilitas yang dapat diakses mahasiswa. */
export const fasilitas = [
  {
    title: "Galeri Investasi Syariah BEI FEBI",
    description:
      "Diresmikan 13 Oktober 2021 bersama MNC Sekuritas — pusat edukasi, riset data pasar modal, dan praktik investasi saham syariah serta Sekolah Pasar Modal Syariah.",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260611-WA00111-scaled.jpg",
  },
  {
    title: "Laboratorium Perbankan & Keuangan Syariah",
    description:
      "Fasilitas praktikum mini banking syariah, simulasi akad muamalah, layanan teller/customer service, dan analisis pembiayaan.",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/04/IMG_20260416_202807-scaled.jpg",
  },
  {
    title: "Gedung FEBI Kampus 2 Gedebage",
    description:
      "Ruang perkuliahan terpadu, ruang diskusi mahasiswa, dan Aula FEBI untuk seminar nasional, kuliah praktisi, serta kegiatan kemahasiswaan.",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260624-WA0016.jpg",
  },
  {
    title: "Perpustakaan & Digital Library (Digilib)",
    description:
      "Akses koleksi literatur ekonomi Islam, jurnal terakreditasi SINTA, serta 515+ repositori digital skripsi Ekonomi Syariah.",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260603-WA0014-scaled.jpg",
  },
  {
    title: "Pembelajaran Daring e-Knows",
    description:
      "Learning management system terintegrasi untuk perkuliahan, modul RPS, penugasan, dan evaluasi akademik.",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/10/IMG-20261006-WA0030-scaled.jpg",
  },
  {
    title: "Desa Binaan Ekowisata Halal Indragiri",
    description:
      "Laboratorium pengabdian masyarakat inklusif di Kecamatan Rancabali, Kabupaten Bandung untuk riset ekosistem halal dan pemberdayaan desa.",
    image:
      "https://uinsgd.ac.id/wp-content/uploads/2026/04/IMG_20260416_203512.jpg",
  },
];

export const layananAkademik = [
  {
    title: "Portal Akademik SALAM",
    href: "https://simak.uinsgd.ac.id/beranda/",
    description: "KRS, nilai, dan administrasi akademik.",
  },
  {
    title: "e-Knows (LMS)",
    href: "https://eknows.uinsgd.ac.id",
    description: "Pembelajaran daring dan materi kuliah.",
  },
  {
    title: "Digital Library",
    href: "https://digilib.uinsgd.ac.id",
    description: "Repositori skripsi & karya ilmiah.",
  },
  {
    title: "Website Resmi Prodi",
    href: "https://es.uinsgd.ac.id",
    description: "Dokumen & layanan resmi prodi.",
  },
];

/** Jalur PMB UIN SGD 2026 (sumber: pmb.uinsgd.ac.id, uinsgd.ac.id). */
export const jalurMasuk = [
  {
    title: "SNBP",
    description: "Seleksi nasional berdasarkan prestasi akademik (rapor).",
  },
  {
    title: "SPAN-PTKIN",
    description:
      "Seleksi nasional prestasi akademik khusus PTKIN, termasuk jalur portofolio.",
  },
  {
    title: "SNBT",
    description: "Seleksi nasional berdasarkan hasil Tes Terstandar (UTBK).",
  },
  {
    title: "UM-PTKIN",
    description: "Ujian masuk bersama Perguruan Tinggi Keagamaan Islam Negeri.",
  },
  {
    title: "Mandiri (CBT)",
    description:
      "Ujian mandiri berbasis komputer UIN SGD, pendaftaran di damba.uinsgd.ac.id.",
  },
  {
    title: "Prestasi & Tahfidz",
    description:
      "Jalur mandiri untuk prestasi seni, olahraga, organisasi, serta hafalan Al-Qur'an minimal 10 juz / Qiro'atul Kutub.",
  },
];

export const faq = [
  {
    q: "Apa gelar lulusan Program Studi Ekonomi Syariah?",
    a: "Lulusan memperoleh gelar Sarjana Ekonomi (S.E.) setelah menyelesaikan beban studi 148 SKS. Masa studi normal 8 semester dengan batas maksimal 14 semester.",
  },
  {
    q: "Apakah harus lulusan pesantren atau madrasah?",
    a: "Tidak. Prodi terbuka untuk lulusan SMA, SMK, MA, maupun pesantren yang setara. Dasar-dasar studi keislaman dan bahasa Arab diberikan sejak semester awal.",
  },
  {
    q: "Apa bedanya dengan Hukum Ekonomi Syariah atau Manajemen Keuangan Syariah?",
    a: "Ekonomi Syariah mempelajari ilmu ekonomi secara luas dari perspektif Islam — teori, kebijakan, keuangan sosial, dan industri halal. Hukum Ekonomi Syariah menekankan aspek hukum dan akad, sedangkan Manajemen Keuangan Syariah berfokus pada pengelolaan keuangan lembaga.",
  },
  {
    q: "Apakah ada magang dan kuliah praktisi?",
    a: "Ada. Mahasiswa mengikuti praktik kerja lapangan di semester akhir, serta kuliah bersama praktisi dari lembaga keuangan syariah, regulator, dan industri.",
  },
  {
    q: "Kapan pendaftaran beasiswa KIP Kuliah dibuka?",
    a: "KIP Kuliah untuk mahasiswa baru 2026/2027 dibuka 26 Agustus – 13 September 2026 melalui portal beasiswa.uinsgd.ac.id. Info beasiswa lain ada di halaman Beasiswa.",
  },
  {
    q: "Bagaimana cara mendaftar?",
    a: "Pendaftaran mengikuti jalur resmi UIN Sunan Gunung Djati Bandung: SNBP, SNBT, UM-PTKIN, dan Seleksi Mandiri. Jadwal dan persyaratan terbaru tersedia di portal PMB kampus.",
  },
];

export const kontak = {
  address:
    "Gedung Fakultas Ekonomi dan Bisnis Islam (FEBI), Kampus II UIN Sunan Gunung Djati Bandung",
  street:
    "Jl. Cimencrang, Kec. Gedebage, Kota Bandung 40292 · Kampus I: Jl. A.H. Nasution No. 105, Cibiru, Bandung 40614",
  email: "eksyar@uinsgd.ac.id",
  hours: "Senin–Jumat, 08.00–16.00 WIB",
  instagram: "https://www.instagram.com/eksyaruinsgd/",
  instagramHandle: "@eksyaruinsgd",
  youtube: "https://www.youtube.com/channel/UC7loqPCpEN3H_IbrulKBi6w",
  youtubeUin: "https://www.youtube.com/watch?v=5v_dB2dlyEk",
  linktree: "https://linktr.ee/eksyaruinsgd",
  website: "https://es.uinsgd.ac.id",
  tiktok: "https://www.tiktok.com/@eksyaruinsgd",
  x: "https://x.com/eksyaruinsgd",
  febiInstagram: "https://www.instagram.com/febiuinsgdbdg/",
  pmbUrl: "https://pmb.uinsgd.ac.id",
  mapsUrl: "https://maps.app.goo.gl/hJU8bxaQuhncp6Dm7",
  mapsEmbed:
    "https://maps.google.com/maps?q=-6.9427728,107.7024383+(Gedung+FEBI+Kampus+2+UIN+Sunan+Gunung+Djati+Bandung)&t=&z=17&ie=UTF8&iwloc=B&output=embed",
};

export type NavItem = { href: string; label: string; description?: string };
export type NavGroup = { label: string; href: string; items?: NavItem[] };

/**
 * Menu utama website: lima kata, maksimal lima tautan per grup. Beranda cukup
 * lewat logo. Info pendaftaran sengaja tidak ditonjolkan: ada di grup
 * Mahasiswa, bukan sebagai menu atau tombol utama.
 */
export const navGroups: NavGroup[] = [
  {
    label: "Profil",
    href: "/prodi/profil",
    items: [
      { href: "/prodi/profil", label: "Tentang Prodi", description: "Sejarah, visi, misi" },
      { href: "/prodi/pimpinan", label: "Pimpinan & Struktur", description: "Kaprodi dan jajarannya" },
      { href: "/prodi/dosen", label: "Dosen & Staf", description: "Keahlian dan profil" },
      { href: "/prodi/alumni", label: "Alumni & Karier", description: "Ke mana lulusan bekerja" },
      { href: "/prodi/kontak", label: "Kontak", description: "Alamat dan admin jurusan" },
    ],
  },
  {
    label: "Akademik",
    href: "/prodi/akademik",
    items: [
      { href: "/prodi/akademik", label: "Kurikulum & RPS", description: "Mata kuliah per semester" },
      { href: "/prodi/kalender", label: "Kalender & Agenda", description: "Jadwal kuliah dan acara" },
      { href: "/prodi/penelitian", label: "Penelitian", description: "Publikasi dan riset" },
      { href: "/prodi/mutu", label: "Mutu", description: "Data dan penjaminan mutu" },
    ],
  },
  {
    label: "Mahasiswa",
    href: "/prodi/layanan",
    items: [
      { href: "/prodi/layanan", label: "Layanan & Sistem Kampus", description: "Surat, formulir, SALAM, Digilib" },
      { href: "/prodi/kemahasiswaan", label: "Kemahasiswaan & Lomba", description: "HMJ, prestasi, info lomba" },
      { href: "/prodi/beasiswa", label: "Beasiswa", description: "Syarat dan tenggat" },
      { href: "/prodi/mahasiswa-baru", label: "Info Pendaftaran", description: "Untuk calon mahasiswa" },
    ],
  },
  {
    label: "Kabar",
    href: "/prodi/berita",
    items: [
      { href: "/prodi/berita", label: "Berita", description: "Kabar prodi dan kemahasiswaan" },
      { href: "/prodi/buletin", label: "Buletin Mahasiswa", description: "Tulisan mahasiswa per edisi" },
      { href: "/prodi/galeri", label: "Galeri & Video", description: "Foto dan video kegiatan" },
    ],
  },
  {
    label: "Skripsi",
    href: "/prodi/skripsi",
  },
];

/** Tombol utama di navbar: layanan untuk mahasiswa aktif. */
export const navCta = { href: "/prodi/layanan", label: "Layanan" };

export const navLinks = [
  { href: "/prodi/profil", label: "Profil" },
  { href: "/prodi/akademik", label: "Akademik" },
  { href: "/prodi/dosen", label: "Dosen" },
  { href: "/prodi/berita", label: "Artikel" },
  { href: "/prodi/buletin", label: "Buletin" },
  { href: "/prodi/skripsi", label: "Skripsi" },
  { href: "/prodi/kontak", label: "Kontak" },
];

export const utilityLinks = [
  { href: "https://simak.uinsgd.ac.id/beranda/", label: "SALAM" },
  { href: "https://eknows.uinsgd.ac.id", label: "e-Knows" },
  { href: "https://digilib.uinsgd.ac.id", label: "Digilib" },
  { href: "https://skpi.uinsgd.ac.id", label: "SKPI Online" },
  { href: "https://febi.uinsgd.ac.id", label: "FEBI" },
  { href: "https://uinsgd.ac.id", label: "UIN SGD" },
];
