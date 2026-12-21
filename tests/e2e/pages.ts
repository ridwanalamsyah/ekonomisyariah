/** Halaman publik yang wajib selalu sehat. */
export const PUBLIC_PAGES = [
  "/",
  "/prodi/profil",
  "/prodi/pimpinan",
  "/prodi/dosen",
  "/prodi/akademik",
  "/prodi/kalender",
  "/prodi/berita",
  "/prodi/buletin",
  "/prodi/galeri",
  "/prodi/mahasiswa-baru",
  "/prodi/kemahasiswaan",
  "/prodi/beasiswa",
  "/prodi/lomba",
  "/prodi/karier",
  "/prodi/alumni",
  "/prodi/skripsi",
  "/prodi/penelitian",
  "/prodi/mitra",
  "/prodi/mutu",
  "/prodi/fasilitas",
  "/prodi/layanan",
  "/prodi/kamus",
  "/prodi/alat",
  "/prodi/kontak",
  "/prodi/cari?q=zakat",
  "/prodi/privasi",
  "/bio",
  "/login",
];

/** Halaman CMS yang harus tertutup bagi pengunjung yang belum masuk. */
export const CMS_PAGES = [
  "/dashboard",
  "/content",
  "/content/new",
  "/calendar",
  "/media",
  "/settings",
  "/settings/website",
  "/settings/members",
];

/** Contoh artikel (data bawaan) untuk cek halaman detail. */
export const ARTICLE_PAGES = [
  "/prodi/kegiatan/perkuat-tridharma-prodi-ekonomi-syariah-jalin-kemitraan-dengan-stai-20261105",
  "/prodi/berita/buletin-artikel-hmj-akselerasi-sertifikasi-halal-umkm-jawa-barat",
];

export const HAS_LOGIN = Boolean(process.env.CMS_LOGIN_PASSWORD) || !process.env.BASE_URL;
export const LOGIN_EMAIL = process.env.CMS_TEST_EMAIL ?? "1239220061@student.uinsgd.ac.id";
export const LOGIN_PASSWORD = process.env.CMS_LOGIN_PASSWORD ?? "uji-lokal";
