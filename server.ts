import express from "express";
import path from "node:path";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = "portal-ksdae-secret-key";

// Initialize GenAI safely on the server
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build'
    }
  }
}) : null;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use(cookieParser());

  // Mock Database
  const db = {
    users: [
      { id: "1", username: "superadmin", password: "password123", role: "super_admin", name: "Super Admin KSDAE", email: "admin@ksdae.go.id" },
      { id: "2", username: "ksdasumut", password: "password123", role: "admin_unit", name: "Admin KSDA Sumatra Utara", unitId: "u1", email: "bbksdasumut@menlhk.go.id", fileName: "sk_penugasan_u1.pdf", fileSize: "1.5 MB" },
      { id: "3", username: "ujungkulon", password: "password123", role: "admin_unit", name: "Admin Taman Nasional", unitId: "u2", email: "tnujungkulon@menlhk.go.id", fileName: "sk_penugasan_u2.pdf", fileSize: "1.4 MB" },
      { id: "4", username: "dit_renkon", password: "password123", role: "admin_unit", name: "Direktorat Perencanaan Konservasi", unitId: "dit_renkon", email: "ditren@menlhk.go.id" },
      { id: "5", username: "dit_konwas", password: "password123", role: "admin_unit", name: "Direktorat Konservasi Kawasan", unitId: "dit_konwas", email: "ditkaw@menlhk.go.id" },
      { id: "6", username: "dit_kksg", password: "password123", role: "admin_unit", name: "Direktorat Konservasi Spesies dan Genetik", unitId: "dit_kksg", email: "ditksg@menlhk.go.id" },
      { id: "7", username: "dit_pjl", password: "password123", role: "admin_unit", name: "Direktorat Pemanfaatan Jasa Lingkungan", unitId: "dit_pjl", email: "ditpjl@menlhk.go.id" },
      { id: "8", username: "dit_peba", password: "password123", role: "admin_unit", name: "Direktorat Pemulihan Ekosistem dan Bina Areal Preservasi", unitId: "dit_peba", email: "ditpeba@menlhk.go.id" },
      { id: "9", username: "setditjen_ksdae", password: "password123", role: "admin_unit", name: "Sekretariat Direktorat Jenderal", unitId: "setditjen_ksdae", email: "setditjen@menlhk.go.id" },
      { id: "10", username: "ksdajatim", password: "password123", role: "admin_unit", name: "Balai Besar KSDA Jawa Timur", unitId: "u23", email: "bbksdajatim@menlhk.go.id", fileName: "sk_penugasan_u23.pdf", fileSize: "1.2 MB" },
    ],
    units: [
      { id: "pusat", name: "Direktorat Jenderal KSDAE", location: "Jakarta Pusat", head: "Prof. Dr. Satyawan Pudyatmoko, S.Hut., M.Sc.", fileName: "logo_ksdae.png", fileSize: "1.2 MB", documentUrl: "https://ksdae.menlhk.go.id/assets/uploads/dokumen/RENSTRA-KSDAE-2020-2024.pdf", status: "ON" },
      { id: "setditjen_ksdae", name: "Sekretariat Direktorat Jenderal", location: "Jakarta Pusat", head: "Suharyono, S.H., M.Hum.", documentUrl: "#", status: "ON" },
      { id: "dit_renkon", name: "Direktorat Perencanaan Konservasi", location: "Jakarta Pusat", head: "Ahmad Munawir, S.Hut., M.Si.", documentUrl: "#", status: "ON" },
      { id: "dit_konwas", name: "Direktorat Konservasi Kawasan", location: "Jakarta Pusat", head: "Heri Subagiadi, M.Sc.", documentUrl: "#", status: "ON" },
      { id: "dit_kksg", name: "Direktorat Konservasi Spesies dan Genetik", location: "Jakarta Pusat", head: "Nunu Anugrah, S.Hut., M.Sc.", documentUrl: "#", status: "ON" },
      { id: "dit_pjl", name: "Direktorat Pemanfaatan Jasa Lingkungan", location: "Jakarta Pusat", head: "Dr. Nandang Prihadi, S.Hut., M.Sc.", documentUrl: "#", status: "ON" },
      { id: "dit_peba", name: "Direktorat Pemulihan Ekosistem dan Bina Areal Preservasi", location: "Jakarta Pusat", head: "Siti Chadijah Kamba, S.Hut., M.P.", documentUrl: "#", status: "ON" },
      { id: "u1", name: "Balai Besar KSDA Sumatra Utara", location: "Medan", head: "Rudianto Saragih Napitu, S.Si., M.Si.", fileName: "logo_bbksda_sumut.png", fileSize: "850 KB", documentUrl: "https://bbksdasumut.id/download/laporan-tahunan-2023/", status: "ON" },
      { id: "u2", name: "Taman Nasional Ujung Kulon", location: "Pandeglang", head: "U. Mamat Rahmat, S.Hut., M.P.", fileName: "logo_tnuk.png", fileSize: "1.1 MB", documentUrl: "http://ujungkulon.org/download-laporan", status: "ON" },
      { id: "u3", name: "Balai Besar KSDA Sulawesi Selatan", location: "Makassar", head: "Ir. Jusman", documentUrl: "#", status: "ON" },
      { id: "u4", name: "Balai Besar KSDA Papua", location: "Jayapura", head: "A.G. Martana, S.Hut., M.P.", documentUrl: "#", status: "ON" },
      { id: "u5", name: "Balai KSDA Maluku", location: "Ambon", head: "Danny H. Pattipeilohy, S.Pi., M.Si.", documentUrl: "#", status: "ON" },
      { id: "u6", name: "Balai KSDA Kalimantan Timur", location: "Samarinda", head: "M. Ari Wibawanto, S.Hut., M.Sc.", documentUrl: "#", status: "ON" },
      { id: "u7", name: "Taman Nasional Komodo", location: "Labuan Bajo", head: "Hendrikus Rani Siga, S.Hut., M.Sc.", documentUrl: "#", status: "ON" },
      { id: "u8", name: "Taman Nasional Kayan Mentarang", location: "Malinau", head: "Agus Atmodjo, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u9", name: "Taman Nasional Bali Barat", location: "Jembrana", head: "Agus Ngurah Krisna Kepakisan, S.P.", documentUrl: "#", status: "ON" },
      { id: "u10", name: "Balai KSDA Jakarta Barat", location: "Jakarta Barat", head: "Purwanto, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u11", name: "Balai KSDA Sumatra Selatan", location: "Palembang", head: "Ujang Wisnu Barata, S.Hut., M.Sc.", documentUrl: "#", status: "ON" },
      { id: "u12", name: "Balai KSDA Sumatra Barat", location: "Padang", head: "Ardi Andono, S.Hut., M.Sc.", documentUrl: "#", status: "ON" },
      { id: "u13", name: "Taman Nasional Belitung Kerihun & Danau Sentarum", location: "Kapuas Hulu", head: "Aditya, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u14", name: "Taman Nasional Berbak dan Sembilang", location: "Jambi & Sumsel", head: "Pratama, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u15", name: "Taman Nasional Batang Gadis", location: "Mandailing Natal", head: "Hidayat, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u16", name: "Taman Nasional Bukit Tiga Puluh", location: "Riau & Jambi", head: "Syafwan, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u17", name: "Taman Nasional Gunung Leuser", location: "Aceh & Sumut", head: "M. Giyanto, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u18", name: "Taman Nasional Tesso Nilo", location: "Pelalawan", head: "Heru, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u19", name: "Taman Nasional Gunung Ciremai", location: "Kuningan", head: "Teguh, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u20", name: "Taman Nasional Bukit Barisan Selatan", location: "Lampung & Bengkulu", head: "Yusuf, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u21", name: "Taman Nasional Laut Kepulauan Seribu", location: "Kepulauan Seribu", head: "Andri, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u22", name: "Taman Nasional Baluran", location: "Situbondo", head: "Johan, S.Hut", documentUrl: "#", status: "ON" },
      { id: "u23", name: "Balai Besar KSDA Jawa Timur", location: "Surabaya", head: "Nur Patria Kurniawan, S.Hut., M.P.", documentUrl: "#", status: "ON" },
    ],
    news: [
      { id: "pembinaan_pegawai_bbksda_jatim", title: "Pembinaan Pegawai dan Penguatan Kapasitas Kelembagaan BBKSDA Jawa Timur", content: "Surabaya, 7 April 2026. Mengawali bulan April dengan semangat kebersamaan, Balai Besar Konservasi Sumber Daya Alam (BBKSDA) Jawa Timur menyelenggarakan kegiatan Pembinaan Pegawai dan Penguatan Kapasitas Kelembagaan (4/4/2026). Bertempat di Kebun Binatang Surabaya (KBS), acara ini sarat akan pesan penguatan antar pegawai dan menjadi wadah untuk meningkatkan disiplin kerja yang diikuti oleh pegawai dan Dharma Wanita Persatuan (DWP) BBKSDA Jatim beserta mitra.\n\nDiawali dengan aktivitas jalan kaki sehat mengitari kawasan KBS untuk melihat dan berinteraksi dengan berbagai jenis satwa yang ada. Antusias peserta juga terlihat dengan beragamnya kegiatan yang dilakukan seperti feeding satwa, foto Bersama satwa, hingga bermain di taman rekreasi.\n\nDalam sesi pembinaan pegawai ini, Kepala BBKSDA Jatim, Nur Patria Kurniawan, menekankan pentingnya manajemen internal seperti penilaian 360 Derajat yang menjadi evaluasi kinerja secara menyeluruh. Kepala Balai juga menekankan kedisiplinan pegawai dengan meningkatkan disiplin dalam kehadiran kerja.\n\n“Kebijakan Work From Home yang akan diberlakukan sesuai dengan instruksi dari Menteri Kehutanan sebagai langkah strategis dalam efisiensi anggaran lembaga,” pungkasnya.\n\nDalam kegiatan tersebut juga diadakan berbagai kegiatan untuk mempererat kebersamaan dan menciptakan harmonisasi antar pegawai dan anggota DWP, antara lain lomba kreatif tepuk sakinah. Melalui kegiatan ini, diharapkan sinergi antar-pegawai dan mitra semakin kuat, sehingga kualitas pelayanan publik BBKSDA Jatim terus meningkat.\n\nPenulis: Indah Permatasari, Pranata Sumber Daya Manusia Aparatur Terampil\n\nBalai Besar KSDA Jawa Timur", date: "2026-04-07", unitId: "u23", category: "Pengawetan", status: "Verified", imageUrl: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&q=80&w=800", isPinned: true, deadline: "2026-12-31" },
      { id: "gajah_patroli_bbksda", title: "Peluncuran Unit Patroli Penjelajah Gajah oleh BBKSDA Sumut", content: "Medan, 10 Mei 2026. Peluncuran ini bertujuan untuk memitigasi konflik ruang antara satwa gajah liar dengan pemukiman perkebunan masyarakat di sekitar penyangga suaka margasatwa. Upaya preemtif ini melibatkan kolaborasi intensif dengan para pawang gajah (mahout), relawan lokal, dan akademisi.\n\nPertemuan peresmian ini turut dihadiri oleh perwakilan Direktorat Konservasi Keanekaragaman Hayati Spesies dan Genetik, Kepala Bidang Teknis BBKSDA Sumut, serta pegiat lingkungan dari Andalas Wildlife Society dan Forum Mahout Sumatra. Melalui unit patroli penjelajah ini, gajah latih difungsikan sebagai mediator alami untuk menggiring kawanan gajah liar kembali ke dalam batas zona inti secara aman.\n\nKepala BBKSDA Sumut, Rudianto Saragih Napitu, S.Si., M.Si., menekankan bahwa kelangsungan gajah Barumun bergantung pada kesadaran bersama. \"Kami menerapkan sistem peringatan dini berbasis teknologi sensor gerak yang terhubung ke pos pengawas patroli, didukung gajah pemantau terlatih. Instruksi penertiban ini selaras dengan Inpres tata kelola kawasan hutan rimba guna menghentikan deforestasi liar,\" ungkap beliau.\n\nTantangan krusial di Sumatra Utara mencakup masifnya konversi lahan menjadi perkebunan sawit monokultur. BBKSDA Sumut terus mendorong skema koridor satwa mandiri guna memulihkan fragmentasi jalur jelajah gajah (home range) serta mempromosikan penanaman jenis tanaman pakan alami bernilai restoratif tinggi demi menekan interaksi destruktif.", date: "2026-05-10", unitId: "u1", category: "Perlindungan", status: "Verified", imageUrl: "https://images.unsplash.com/photo-1581888227599-779811939961?auto=format&fit=crop&q=80&w=800", isPinned: true, deadline: "2026-12-31" },
      { id: "1", title: "Memperkuat Sinergitas Melalui Giat Patroli di Resort SM. Dolok Surungan I dan CA. Aek Liang Balik", content: "Kegiatan patroli bersama dilakukan untuk memperkuat pengamanan kawasan hutan konservasi dan memantau keanekaragaman hayati di wilayah Dolok Surungan and Aek Liang.", date: "2024-04-10", unitId: "u1", category: "Perlindungan", status: "Verified", imageUrl: "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&q=80&w=800", isPinned: true, deadline: "2024-12-31" },
      { id: "2", title: "Pleidoi Belum Maksimal, Sidang Ditunda Penjualan Satwa Dilindungi", content: "Proses hukum terhadap pelaku perdagangan ilegal satwa liar dilindungi terus berlanjut di PN Medan. Jaksa terus mengawal kasus ini hingga putusan.", date: "2024-04-15", unitId: "u1", category: "Perlindungan", status: "Verified", imageUrl: "https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&q=80&w=800", isPinned: false, deadline: "2024-06-30" },
      { id: "3", title: "KSDA Sumatra Utara Lepasliarkan Elang Brontok Hasil Rehabilitasi", content: "Dua ekor Elang Brontok (Nisaetus cirrhatus) dilepasliarkan kembali ke habitat alaminya setelah menjalani masa rehabilitasi di pusat penyelamatan satwa.", date: "2024-04-18", unitId: "u1", category: "Pengawetan", status: "Verified", imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=800", isPinned: false, deadline: "2024-08-15" },
      { id: "p1", title: "Laporan Temuan Spesies Baru di Tahura Sibolangit", content: "Ditemukan indikasi spesies anggrek langka yang sebelumnya belum terdata di kawasan Tahura Sibolangit. Tim sedang melakukan identifikasi lebih lanjur.", date: "2024-04-20", unitId: "u1", category: "Pengawetan", status: "Pending", imageUrl: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&q=80&w=800", isPinned: false, deadline: "" },
      { id: "3_extra", title: "Patroli Karhutla Terpadu", content: "Kesiapsiagaan menghadapi musim kemarau di wilayah II dengan patroli udara and darat.", date: "2024-03-25", unitId: "u2", category: "Perlindungan", status: "Verified", imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=800", isPinned: false, deadline: "2024-10-20" },
      { id: "4", title: "Pemantauan Kamera Jebak Badak", content: "Ditemukan 3 anak badak baru pada rekaman kamera jebak bulan lalu di wilayah seksi I.", date: "2024-04-02", unitId: "u2", category: "Pengawetan", status: "Verified", imageUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=800", isPinned: false, deadline: "2024-11-05" },
      { id: "p2", title: "Rencana Reboisasi Area Pesisir", content: "Proposal penanaman kembali mangrove di pesisir barat untuk menekan abrasi.", date: "2024-04-22", unitId: "u2", category: "Pemanfaatan", status: "Pending", imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800", isPinned: false, deadline: "" },
      { id: "n_ren1", title: "Konsultasi Publik Rencana Pengelolaan", content: "Kegiatan konsultasi publik untuk penyusunan rencana pengelolaan kawasan konservasi nasional.", date: "2024-04-20", unitId: "dit_renkon", category: "Perlindungan", status: "Verified", imageUrl: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&q=80&w=800", isPinned: false, deadline: "2024-09-30" },
    ],
    reports: [
      { id: "1", title: "Laporan Tahunan KSDA Sumatra Utara 2023", status: "Verified", date: "2023-12-31", unitId: "u1", type: "Tahunan", category: "Laporan Tahunan", fileName: "lap_tahunan_2023.pdf", fileSize: "12.5 MB", isPinned: false, deadline: "2024-01-31" },
      { id: "2", title: "Buku Informasi Kawasan Konservasi 2024", status: "Verified", date: "2024-02-15", unitId: "u1", type: "Teknis", category: "Buku", fileName: "buku_info_kawasan.pdf", fileSize: "8.2 MB", isPinned: false, deadline: "2024-03-15" },
      { id: "3", title: "Statistik KSDA Sumatra Utara 2023", status: "Verified", date: "2024-03-10", unitId: "u1", type: "Tahunan", category: "Statistik", fileName: "statistik_2023.pdf", fileSize: "4.5 MB", isPinned: false, deadline: "2024-04-10" },
      { id: "4", title: "Laporan Populasi Badak Jawa 2024", status: "Verified", date: "2024-04-10", unitId: "u2", type: "Teknis", category: "Laporan Teknis", fileName: "badak_jawa_2024.pdf", fileSize: "5.1 MB", isPinned: false, deadline: "2024-05-10" },
      { id: "5", title: "Jurnal Konservasi Alam Vol. 12", status: "Verified", date: "2024-01-20", unitId: "pusat", type: "Publikasi", category: "Jurnal", fileName: "jurnal_konas_v12.pdf", fileSize: "3.8 MB", isPinned: false, deadline: "2024-02-28" },
      { id: "6", title: "Strategi Konservasi Gajah Sumatra", status: "Verified", date: "2023-11-05", unitId: "u1", type: "Teknis", category: "Dokumen Strategis", fileName: "strategi_gajah.pdf", fileSize: "2.9 MB", isPinned: false, deadline: "2023-12-15" },
      { id: "7", title: "Rencana Strategis Ditren 2024", status: "Verified", date: "2024-01-10", unitId: "dit_renkon", type: "Tahunan", category: "Renstra", fileName: "renstra_ditren.pdf", fileSize: "5.5 MB", isPinned: false, deadline: "2024-02-10" },
      { id: "8", title: "Laporan Monitoring Kawasan Konservasi", status: "Verified", date: "2024-02-25", unitId: "dit_konwas", type: "Bulanan", category: "Monitoring", fileName: "monitoring_kawasan.pdf", fileSize: "4.2 MB", isPinned: false, deadline: "2024-03-25" },
    ],
    info: [
      { id: "1", title: "Pedoman Kerja KSDAE 2024", description: "Dokumen resmi pedoman operasional.", date: "2024-01-15" },
      { id: "2", title: "Struktur Organisasi Baru", description: "Update struktur organisasi Ditjen KSDAE.", date: "2024-02-10" },
    ],
    contacts: [
      { id: "1", name: "Pusat Pengendalian Operasi", phone: "021-123456", email: "pusdalops@ksdae.go.id" },
      { id: "2", name: "Layanan Pengaduan", phone: "0812-3456-7890", email: "pengaduan@ksdae.go.id" },
    ],
    gallery: [
      { 
        id: "1", 
        unitId: "u1", 
        title: "Pesona TWA Sibolangit", 
        description: "Taman Wisata Alam Sibolangit memiliki pesona hutan hujan tropis yang asri dengan beragam flora endemik Sumatra. Kawasan ini merupakan benteng pertahanan ekor-sistem alami sekaligus laboratorium edukasi yang sangat berharga bagi generasi muda.",
        url: "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=800",
        urls: [
          "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=800",
          "https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=800",
          "https://images.unsplash.com/photo-1511497584788-876760111969?q=80&w=800",
          "https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=800"
        ],
        date: "2024-04-10"
      },
      { 
        id: "2", 
        unitId: "u1", 
        title: "Koleksi Flora Langka Sumatra", 
        description: "Keunikan flora asli Sumatra seperti kantong semar, anggrek hutan, dan vegetasi langka lainnya terlindungi baik di habitat aslinya. Kegiatan monitoring berkala terus digencarkan guna memastikan kelangsungan hidup populasi rawan ini.",
        url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=800",
        urls: [
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=800",
          "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?q=80&w=800",
          "https://images.unsplash.com/photo-1501854140801-50d01698950b?q=80&w=800"
        ],
        date: "2024-04-15"
      },
      { 
        id: "3", 
        unitId: "u2", 
        title: "Pantai Peucang & Satwa Liar", 
        description: "Pantai Peucang di kawasan Taman Nasional Ujung Kulon menyajikan pesona pasir putih bersih dan ekosistem pesisir utuh. Kawasan ini merupakan tempat berkumpul alami untuk rusa, merak hijau, dan berbagai jenis primata endemik Banten.",
        url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800",
        urls: [
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800",
          "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?q=80&w=800",
          "https://images.unsplash.com/photo-1473116763269-25541077536d?q=80&w=800"
        ],
        date: "2024-04-22"
      },
    ],
    unitProfiles: {
      "pusat": {
        sejarah: [
          { label: "Otoritas Pusat", value: "Direktorat Jenderal Konservasi Sumber Daya Alam dan Ekosistem (Ditjen KSDAE)" },
          { label: "Fondasi Awal", value: "Berakar dari Dienst van het Boswezen pada era Hindia Belanda, bertransformasi menjadi otoritas konservasi nasional." },
          { label: "Basis Hukum", value: "Diatur dalam Peraturan Menteri Lingkungan Hidup dan Kehutanan No. P.18/MENLHK-II/2015." },
          { label: "Cakupan Nasional", value: "Mengelola lebih dari 500 unit kawasan konservasi di seluruh kepulauan Indonesia." },
          { label: "Lokasi Strategis", value: "Gedung Manggala Wanabakti, Blok I Lt. 8, Jl. Gatot Subroto, Senayan, Jakarta." },
          { label: "Jejak Sejarah", value: "Ditjen KSDAE adalah pemegang mandat tertinggi dalam perlindungan keanekaragaman hayati Indonesia. Institusi ini bertanggung jawab atas perumusan kebijakan nasional untuk penyelamatan spesies kunci dan integritas ekosistem dari Sabang hingga Merauke, menjadi pintu gerbang utama kolaborasi konservasi internasional." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya kelestarian sumber daya alam hayati dan ekosistemnya sebagai penyangga kehidupan dan kemakmuran rakyat yang berkelanjutan." },
          { label: "Misi 1", value: "Memantapkan pengelolaan kawasan konservasi melalui reformasi birokrasi, digitalisasi pangkalan data nasional, dan koordinasi antar pemerintah daerah." },
          { label: "Misi 2", value: "Perlindungan spesies langka melalui penguatan penegakan hukum, perluasan koridor habitat, dan peningkatan kapasitas pusat rehabilitasi satwa." },
          { label: "Misi 3", value: "Mengembangkan pemanfaatan jasa lingkungan dan ekowisata berbasis pemberdayaan masyarakat untuk menciptakan ekonomi hijau yang mandiri." },
          { label: "Misi 4", value: "Membangun sistem pemantauan hutan secara real-time yang terintegrasi untuk mendeteksi ancaman dini terhadap kelestarian alam nusantara." }
        ]
      },
      "u1": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1978 (Balai Konservasi Sumber Daya Alam II)" },
          { label: "Ditingkatkan Menjadi Balai Besar", value: "2006 (Berdasarkan Permenhut No. P.02/Menhut-II/2007)" },
          { label: "Cabang Wilayah", value: "Mencakup 5 Wilayah Kerja Utama di Sumatra Utara" },
          { label: "Tonggak Sejarah", value: "Penggabungan fungsi perlindungan alam di wilayah Sumatra Utara dengan cakupan wilayah ekosistem Leuser dan berbagai kawasan konservasi lainnya yang menjadi benteng terakhir keanekaragaman hayati di Utara Sumatra." },
          { label: "Latar Belakang", value: "KSDA Sumatra Utara merupakan Unit Pelaksana Teknis di bawah Direktorat Jenderal Konservasi Sumber Daya Alam dan Ekosistem yang mengemban amanah penting dalam pengelolaan kawasan konservasi serta pengawasan peredaran tumbuhan dan satwa liar di Provinsi Sumatra Utara. Dengan sejarah panjang sejak zaman kolonial hingga era reformasi, lembaga ini terus bertransformasi menjadi institusi yang modern dan profesional dalam menjaga benteng terakhir keanekaragaman hayati di Sumatra. Institusi ini bertanggung jawab atas pemeliharaan keseimbangan ekosistem di salah satu pulau paling beragam biologisnya di dunia, menghadapi tantangan modern dengan solusi berbasis sains dan partisipasi masyarakat lokal." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya kelestarian sumber daya alam hayati dan ekosistemnya bagi kesejahteraan masyarakat secara berkelanjutan dan berkeadilan melalui pengelolaan yang transparan dan akuntabel." },
          { label: "Misi 1", value: "Memantapkan fungsi dan status kawasan hutan konservasi melalui upaya hukum yang tegas, pemetaan digital yang akurat, dan koordinasi lintas sektoral yang harmonis demi menjamin integritas kawasan." },
          { label: "Misi 2", value: "Meningkatkan perlindungan dan pengamanan hutan serta konservasi spesies prioritas guna mencegah kepunahan flora dan fauna endemik Sumatra seperti Harimau Sumatra dan Orangutan." },
          { label: "Misi 3", value: "Mengembangkan pemanfaatan jasa lingkungan secara optimal dan memperkuat pemberdayaan masyarakat sekitar kawasan sebagai garda terdepan konservasi dengan prinsip kemandirian ekonomi." },
          { label: "Misi 4", value: "Mewujudkan tata kelola organisasi yang bersih, transparan, dan akuntabel berbasis teknologi informasi untuk pelayanan publik yang prima dan responsif terhadap kebutuhan stakeholder." }
        ]
      },
      "u2": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1992 (Ditetapkan secara resmi sebagai Taman Nasional melalui Keputusan Menteri Pertanian)" },
          { label: "Status Khusus", value: "Taman Nasional Tertua di Indonesia and Situs Warisan Dunia (World Heritage Site) yang diakui oleh UNESCO." },
          { label: "Luas Kawasan", value: "120.551 Hektar (Terdiri dari daratan dan perairan laut yang kaya akan terumbu karang)" },
          { label: "Tonggak Sejarah", value: "Diakui sebagai Warisan Dunia oleh UNESCO pada tahun 1991 karena memiliki ekosistem hutan hujan dataran rendah yang paling luas dan utuh di Pulau Jawa, serta menjadi cagar biosfer yang sangat vital." },
          { label: "Deskripsi Kawasan", value: "Taman Nasional Ujung Kulon merupakan rumah terakhir bagi Badak Jawa (Rhinoceros sondaicus), salah satu mamalia paling langka di dunia yang terancam punah. Kawasan ini mencakup Semenanjung Ujung Kulon, Pulau Panaitan, Pulau Peucang, dan Kepulauan Handeuleum. Keunikan geologi yang terbentuk dari letusan dahsyat Krakatau serta kekayaan biologinya menjadikan kawasan ini laboratorium alam yang tak ternilai harganya bagi ilmu pengetahuan dunia. Sebagai situs warisan dunia, Ujung Kulon memegang peranan kunci dalam diplomasi lingkungan internasional Indonesia dan menjadi kebanggaan nasional dalam upaya penyelamatan spesies yang berada di ambang kepunahan." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya kelestarian ekosistem Taman Nasional Ujung Kulon sebagai warisan alam dunia yang mandiri, berkelanjutan, dan menjadi pusat edukasi konservasi global." },
          { label: "Misi 1", value: "Memantapkan status kawasan dan meningkatkan kualitas perlindungan ekosistem serta spesies kunci, khususnya Badak Jawa melalui pengamanan hutan yang modern dan riset populasi yang intensif." },
          { label: "Misi 2", value: "Mengoptimalkan pemanfaatan jasa lingkungan, wisata alam bahari yang ramah lingkungan, dan edukasi lingkungan tanpa merusak integritas ekosistem asli kawasan." },
          { label: "Misi 3", value: "Meningkatkan dukungan partisipatif masyarakat melalui pengembangan ekonomi lokal yang selaras dengan prinsip-prinsip konservasi dan kearifan lokal banten." },
          { label: "Misi 4", value: "Memperkuat kerjasama internasional dan penelitian ilmiah dengan lembaga konservasi dunia untuk menjamin keberlangsungan fungsi ekosistem kawasan sebagai situs warisan dunia." }
        ]
      },
      "setditjen_ksdae": {
        sejarah: [
          { label: "Fungsi Utama", value: "Memberikan pelayanan teknis dan administratif kepada seluruh unit organisasi di lingkungan Direktorat Jenderal KSDAE." },
          { label: "Fondasi", value: "Pusat pelayanan terpadu untuk kelancaran roda organisasi Ditjen KSDAE." },
          { label: "Peran Strategis", value: "Menjamin sinkronisasi kebijakan antar direktorat dan unit pelaksana teknis." },
          { label: "Tonggak Sejarah", value: "Menjadi motor utama transformasi digital birokrasi di lingkungan konservasi." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya pelayanan administratif dan teknis yang prima untuk mendukung birokrasi yang bersih, kompeten, dan melayani di lingkungan Ditjen KSDAE." },
          { label: "Misi 1", value: "Meningkatkan kualitas pengelolaan sumber daya manusia, organisasi, hukum, dan kerja sama konservasi." },
          { label: "Misi 2", value: "Mewujudkan tata kelola keuangan, perlengkapan, dan manajemen aset yang transparan serta akuntabel." },
          { label: "Misi 3", value: "Memperkuat koordinasi program dan pelaporan yang terintegrasi berbasis sistem informasi digital." }
        ]
      },
      "dit_renkon": {
        sejarah: [
          { label: "Fungsi Utama", value: "Mengoordinasikan perumusan rencana strategis dan rencana kerja tahunan di lingkungan Ditjen KSDAE." },
          { label: "Fondasi", value: "Arsitek strategis dalam pemanfaatan dan perlindungan alam hayati nasional." },
          { label: "Peran Strategis", value: "Penyusun Renstra and peta jalan konservasi Indonesia untuk dekade mendatang." },
          { label: "Tonggak Sejarah", value: "Peluncuran Integrated Planning System untuk database konservasi yang terpadu." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terselenggaranya sistem perencanaan konservasi yang akurat, adaptif, dan berkelanjutan untuk pengelolaan sumber daya alam hayati nasional." },
          { label: "Misi 1", value: "Mengoordinasikan perumusan kebijakan teknis dan rencana strategis pengelolaan konservasi secara nasional." },
          { label: "Misi 2", value: "Memperkuat sinkronisasi perencanaan antara pusat, daerah, dan pemangku kepentingan konservasi." },
          { label: "Misi 3", value: "Mengevaluasi dan memantau progres pelaksanaan program kerja untuk efektivitas pengelolaan anggaran." }
        ]
      },
      "dit_konwas": {
        sejarah: [
          { label: "Fungsi Utama", value: "Bertanggung jawab atas efektivitas pengelolaan kawasan konservasi di seluruh Indonesia." },
          { label: "Fondasi", value: "Penjaga garis depan integritas wilayah hutan konservasi nusantara." },
          { label: "Peran Strategis", value: "Memastikan kedaulatan status hukum dan fungsi ekosistem di setiap jengkal kawasan." },
          { label: "Tonggak Sejarah", value: "Digitalisasi tata batas kawasan untuk mencegah konflik tenurial." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya kedaulatan pengelolaan kawasan konservasi yang mantap secara fungsional dan berintegritas ekologis tinggi." },
          { label: "Misi 1", value: "Memastikan kemantapan status hukum dan pengelolaan tata batas kawasan konservasi." },
          { label: "Misi 2", value: "Meningkatkan perlindungan dan pengamanan kawasan dari berbagai ancaman gangguan hutan." },
          { label: "Misi 3", value: "Mendorong efektivitas pengelolaan unit pelaksana teknis di daerah melalui standarisasi manajemen kawasan." }
        ]
      },
      "dit_kksg": {
        sejarah: [
          { label: "Fungsi Utama", value: "Mengoordinasikan upaya pengawetan jenis tumbuhan dan satwa liar serta sumber daya genetik." },
          { label: "Fondasi", value: "Benteng terakhir pertahanan spesies endemik dan kekayaan genetik hayati." },
          { label: "Peran Strategis", value: "Fokus pada peningkatan populasi spesies kunci dan pemberantasan perdagangan ilegal." },
          { label: "Tonggak Sejarah", value: "Keberhasilan program pembiakan ex-situ spesies prioritas yang terancam punah." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terselamatkannya keanekaragaman hayati Indonesia melalui pengawetan spesies dan pelestarian sumber daya genetik secara berkelanjutan." },
          { label: "Misi 1", value: "Meningkatkan populasi spesies kunci dan terancam punah di habitat alaminya." },
          { label: "Misi 2", value: "Memperkuat manajemen perlindungan di luar habitat (ex-situ) dan pengawasan lalu lintas satwa liar." },
          { label: "Misi 3", value: "Mengembangkan riset dan inovasi dalam pelestarian kekayaan genetik hayati nusantara." }
        ]
      },
      "dit_pjl": {
        sejarah: [
          { label: "Fungsi Utama", value: "Mengelola pemanfaatan jasa lingkungan air, wisata alam, dan karbon di kawasan konservasi." },
          { label: "Fondasi", value: "Pengelola nilai ekonomi alam tanpa mengorbankan kelestarian ekologis." },
          { label: "Peran Strategis", value: "Mendorong investasi hijau dari wisata alam dan pemanfaatan karbon." },
          { label: "Tonggak Sejarah", value: "Pengembangan standar ecotourism nasional yang diakui secara internasional." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Optimalnya pemanfaatan jasa lingkungan kawasan konservasi untuk sebesar-besarnya kemakmuran rakyat dengan prinsip kelestarian ekologis." },
          { label: "Misi 1", value: "Mengembangkan potensi wisata alam nusantara yang kompetitif dan ramah lingkungan." },
          { label: "Misi 2", value: "Mengelola pemanfaatan jasa lingkungan air dan karbon untuk mendukung ekonomi hijau." },
          { label: "Misi 3", value: "Mendorong investasi konservasi yang inklusif dengan melibatkan partisipasi masyarakat lokal." }
        ]
      },
      "dit_peba": {
        sejarah: [
          { label: "Fungsi Utama", value: "Fokus pada restorasi ekosistem dan pengelolaan areal bernilai konservasi tinggi di luar kawasan hutan." },
          { label: "Fondasi", value: "Restorasi keseimbangan alam pada ekosistem yang mengalami degradasi." },
          { label: "Peran Strategis", value: "Menggerakkan kolaborasi multipihak dalam rehabilitasi hutan dan lahan kritis." },
          { label: "Tonggak Sejarah", value: "Pionir dalam penerapan teknologi restorasi ekosistem berbasis komunitas." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Mewujudkan pemulihan ekosistem yang rusak dan pembinaan areal preservasi untuk keberlanjutan daya dukung lingkungan." },
          { label: "Misi 1", value: "Mengoordinasikan upaya restorasi dan rehabilitasi ekosistem di kawasan konservasi kritis." },
          { label: "Misi 2", value: "Memfasilitasi pembinaan areal bernilai konservasi tinggi (HCV) di luar kawasan hutan." },
          { label: "Misi 3", value: "Mengembangkan kemitraan dalam pemulihan ekosistem melalui skema kolaborasi multipihak." }
        ]
      },
      "u3": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "2006 (Balai Besar KSDA Sulawesi Selatan)" },
          { label: "Wilayah Strategis", value: "Melindungi keanekaragaman hayati dan ekosistem karst Maros-Pangkep serta wilayah perairan laut di Sulawesi Selatan." },
          { label: "Cakupan", value: "Mengelola kawasan konservasi dengan satwa endemik seperti Anoa, Babirusa, dan Burung Rangkong." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya kelestarian sumber daya alam hayati dan ekosistemnya demi kesejahteraan masyarakat Sulawesi Selatan secara berkelanjutan." },
          { label: "Misi 1", value: "Peningkatan pengamanan dan perlindungan kawasan hutan konservasi." },
          { label: "Misi 2", value: "Pengembangan kemitraan konservasi and pemberdayaan masyarakat di sekitar kawasan." }
        ]
      },
      "u10": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "2015 (Balai KSDA Jakarta Barat)" },
          { label: "Wilayah Kerja", value: "Meliputi wilayah administratif DKI Jakarta dengan fokus pengawasan satwa liar urban dan perlindungan kawasan mangrove pesisir Jakarta Barat." },
          { label: "Peran Strategis", value: "Mengawasi peredaran satwa dan mendirikan pos pengamatan penyelundupan tumbuhan dan satwa liar." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Layanan konservasi yang responsif, modern, dan andal di kawasan urban DKI Jakarta." },
          { label: "Misi 1", value: "Penertiban peredaran tumbuhan dan satwa liar di bandara, pelabuhan, dan pasar satwa." },
          { label: "Misi 2", value: "Penyelamatan satwa liar hasil konflik urban dan rehabilitasi medis satwa." }
        ]
      },
      "u11": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1999 (Balai KSDA Sumatra Selatan)" },
          { label: "Wilayah Kerja", value: "Mengelola suaka margasatwa lahan basah dan perlindungan habitat Gajah Sumatra di Sumatra Selatan." },
          { label: "Cakupan", value: "Melindungi lahan basah gambut besar dan wilayah jelajah fauna besar Sumatra." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya perlindungan tangguh dan kelestarian ekosistem rawa gambut secara kolaboratif." },
          { label: "Misi 1", value: "Mencegah kebakaran hutan gambut and pemulihan ekosistem kritis." },
          { label: "Misi 2", value: "Penyelesaian konflik satwa liar dan manusia melalui manajemen koridor satwa." }
        ]
      },
      "u12": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1985 (Balai KSDA Sumatra Barat)" },
          { label: "Wilayah Kerja", value: "Mengelola ekosistem pegunungan Bukit Barisan dan perlindungan spesies ikonik Sumatra Barat." },
          { label: "Kekhasan", value: "Penjaga habitat Harimau Sumatra, Tapir, serta bunga raksasa Rafflesia arnoldii." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Kelestarian warisan alam pegunungan tinggi Sumatra Barat berbasis kearifan lokal." },
          { label: "Misi 1", value: "Perlindungan ketat kawasan konservasi pegunungan dari degradasi ekologi." },
          { label: "Misi 2", value: "Pemberdayaan masyarakat adat Minang dalam pengelolaan pariwisata ramah lingkungan." }
        ]
      },
      "u4": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1997 (Restrukturisasi Balai KSDA Tanah Papua)" },
          { label: "Cakupan Wilayah", value: "Mengelola bentang alam konservasi terluas di Indonesia Timur, mencakup Papua dan sekitarnya." },
          { label: "Keanekaragaman", value: "Rumah bagi Burung Cenderawasih, Kanguru Pohon, dan ekosistem mangrove purba." },
          { label: "Status Balai", value: "Eselon II (Balai Besar) sebagai pengampu koordinasi konservasi regional Papua." },
          { label: "Tonggak Sejarah", value: "KSDA Papua merupakan pilar utama pelestarian 'The Last Frontier' keanekaragaman hayati Indonesia, mengelola Cagar Alam Pegunungan Cycloops dan wilayah pesisir kritis." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya kelestarian sumber daya alam hayati Papua sebagai warisan dunia dan penyangga kehidupan." },
          { label: "Misi 1", value: "Perlindungan habitat spesies endemik Papua melalui patroli berbasis masyarakat (SMART Patrol)." },
          { label: "Misi 2", value: "Pengembangan konservasi berbasis kearifan lokal masyarakat adat Papua." },
          { label: "Misi 3", value: "Restorasi ekosistem hutan hujan tropis dan lahan basah di wilayah kepala burung." }
        ]
      },
      "u5": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1980 (Sub Balai KSDA Maluku)" },
          { label: "Karakteristik", value: "Fokus pada konservasi Wallacea dan spesies burung endemik kepulauan rempah." },
          { label: "Wilayah Kerja", value: "Mencakup gugusan pulau di Maluku dari Halmahera hingga Kepulauan Aru." },
          { label: "Pusat Koordinasi", value: "Berkantor pusat di Kota Ambon, Maluku." },
          { label: "Tonggak Sejarah", value: "BKSDA Maluku mengawal transisi ekologi antara Asia dan Australia, melindungi spesies kunci seperti Burung Nuri Maluku dan Kakatua Seram di habitat aslinya." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Konservasi pulau-pulau kecil yang berkelanjutan untuk kesejahteraan masyarakat Maluku." },
          { label: "Misi 1", value: "Pencegahan perdagangan satwa liar endemik Maluku di jalur pelabuhan laut." },
          { label: "Misi 2", value: "Pemanfaatan jasa lingkungan wisata alam bahari dan pegunungan pulau kecil." },
          { label: "Misi 3", value: "Penguatan kemitraan dengan lembaga adat dalam perlindungan kawasan suaka margasatwa." }
        ]
      },
      "u6": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1982 (UPT Konservasi Kalimantan Timur)" },
          { label: "Fokus Utama", value: "Perlindungan habitat Orangutan Kalimantan dan ekosistem karst Sangkulirang-Mangkalihat." },
          { label: "Lokasi Strategis", value: "Penting dalam pengawasan konservasi di sekitar wilayah IKN (Ibu Kota Nusantara)." },
          { label: "Kawasan Kelola", value: "Termasuk SM Teritip, CA Teluk Adang, dan koridor satwa liar Kaltim." },
          { label: "Tonggak Sejarah", value: "BKSDA Kaltim berperan penting dalam mitigasi konflik manusia dan satwa, serta menjadi garda depan penyelamatan habitat Orangutan di tengah ekspansi pembangunan industri." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Integrasi konservasi hayati dalam pembangunan berkelanjutan di Kalimantan Timur." },
          { label: "Misi 1", value: "Mitigasi konflik satwa gajah dan orangutan dengan pendekatan lanskap." },
          { label: "Misi 2", value: "Pengamanan kawasan konservasi dari ancaman tambang ilegal dan perambahan." },
          { label: "Misi 3", value: "Membangun pangkalan data keanekaragaman hayati untuk mendukung IKN Smart Forest City." }
        ]
      },
      "u7": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1980 (Ditetapkan sebagai Taman Nasional)" },
          { label: "Status Dunia", value: "Cagar Biosfer UNESCO (1977) dan Situs Warisan Dunia UNESCO (1991)." },
          { label: "Spesies Kunci", value: "Habitat asli Komodo (Varanus komodoensis), kadal terbesar di dunia." },
          { label: "Cakupan Kepulauan", value: "Mencakup Pulau Komodo, Rinca, Padar, dan belasan pulau kecil lainnya di NTT." },
          { label: "Tonggak Sejarah", value: "Taman Nasional Komodo didirikan untuk melindungi Komodo dan habitatnya. Keunikan ekosistem darat dan perairannya yang berada di wilayah Wallacea menjadikannya salah satu destinasi konservasi paling ikonik di mata dunia." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya pelestarian populasi Komodo dan ekosistemnya dalam harmoni dengan masyarakat lokal." },
          { label: "Misi 1", value: "Perlindungan ketat terhadap habitat Varanus komodoensis dari ancaman degradasi lingkungan." },
          { label: "Misi 2", value: "Pengelolaan wisata alam berkelanjutan berskala internasional yang berbasis pada kelestarian alam." },
          { label: "Misi 3", value: "Pemberdayaan masyarakat dalam kawasan melalui ekonomi kreatif dan partisipasi konservasi." }
        ]
      },
      "u8": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1996 (Transisi dari Cagar Alam ke Taman Nasional)" },
          { label: "Bentang Alam", value: "Hutan hujan primer terluas di Kalimantan, berbatasan langsung dengan Malaysia." },
          { label: "Kekhasan Budaya", value: "Dikelola bersama masyarakat adat Dayak melalui pola kolaborasi konservasi (Co-management)." },
          { label: "Lokasi", value: "Kabupaten Malinau dan Nunukan, Kalimantan Utara." },
          { label: "Tonggak Sejarah", value: "Kayan Mentarang merupakan jantung dari 'Heart of Borneo', menjadi pelindung hulu sungai-sungai besar di Kalimantan dan pusat plasma nutfah dunia dengan ribuan spesies flora dan fauna." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Pengelolaan kolaboratif hutan hujan Kalimantan untuk kesejahteraan masyarakat adat dan kelestarian global." },
          { label: "Misi 1", value: "Penguatan hak-hak masyarakat adat dalam pengelolaan sumber daya alam tradisional yang berkelanjutan." },
          { label: "Misi 2", value: "Perlindungan keanekaragaman hayati tingkat tinggi di wilayah perbatasan negara." },
          { label: "Misi 3", value: "Penelitian dan pengembangan potensi bio-prospecting hutan hujan tropis." }
        ]
      },
      "u9": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1995 (Status Taman Nasional melalui Kepmenhut)" },
          { label: "Spesies Ikonik", value: "Satu-satunya habitat asli Jalak Bali (Leucopsar rothschildi) yang nyaris punah." },
          { label: "Integrasi Ekosistem", value: "Perpaduan unik antara hutan mangrove, hutan musim, savana, dan terumbu karang di ujung barat Bali." },
          { label: "Pusat Rehabilitasi", value: "Memiliki pusat penangkaran Jalak Bali yang sukses meningkatkan populasi di alam liar." },
          { label: "Tonggak Sejarah", value: "Taman Nasional Bali Barat adalah benteng terakhir perlindungan alam seluas 19.000 hektar di Pulau Bali, menjaga keseimbangan ekologis di tengah pesatnya perkembangan pariwisata." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya integritas ekosistem Taman Nasional Bali Barat sebagai pusat pelestarian Jalak Bali." },
          { label: "Misi 1", value: "Pemulihan populasi Jalak Bali dan spesies endemik lainnya di habitat aslinya." },
          { label: "Misi 2", value: "Pengelolaan jasa lingkungan melalui ekowisata premium yang menghargai nilai-nilai lokal Bali." },
          { label: "Misi 3", value: "Restorasi hutan mangrove dan ekosistem laut untuk mendukung ekonomi biru di Jembrana-Buleleng." }
        ]
      },
      "u13": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1995 (Taman Nasional Betung Kerihun)" },
          { label: "Dua Kawasan", value: "Gabungan ekosistem Betung Kerihun dan Danau Sentarum di Kapuas Hulu." },
          { label: "Keunikan", value: "Kombinasi menakjubkan antara perbukitan hutan tropis tua dan danau rawa air tawar terluas." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Pelestarian bentang biosfer Kapuas Hulu berbasis keanekaragaman hayati dan perlindungan hidrologi." },
          { label: "Misi 1", value: "Melindungi koridor satwa lintas batas dan ekosistem danau rawa." },
          { label: "Misi 2", value: "Mengembangkan riset hayati dan pemberdayaan ramah lingkungan masyarakat adat Dayak." }
        ]
      },
      "u14": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1992 (Taman Nasional Berbak)" },
          { label: "Penggabungan", value: "Disatukan dengan Taman Nasional Sembilang di pesisir Sumatra bagian timur." },
          { label: "Lahan Basah RAMSAR", value: "Hutan rawa gambut dan mangrove terluas di Asia Tenggara yang dilindungi konvensi internasional." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Kelestarian ekosistem lahan basah gambut dan mangrove pesisir timur Sumatra." },
          { label: "Misi 1", value: "Pengawasan habitat penyu, buaya muara, dan burung air migran." },
          { label: "Misi 2", value: "Restorasi hidrologi gambut pasca-kebakaran hutan dan pencegahan karbon emisi." }
        ]
      },
      "u15": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "2004 (Melalui Keputusan Menteri Kehutanan)" },
          { label: "Lokasi", value: "Terletak di Kabupaten Mandailing Natal, Sumatra Utara." },
          { label: "Bentang Alam", value: "Hutan hujan dataran tinggi pegunungan Bukit Barisan." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Menjaga keutuhan ekologi Batang Gadis sebagai zona penyangga air kawasan Mandailing Natal." },
          { label: "Misi 1", value: "Perlindungan habitat Harimau Sumatra, Kucing Emas, dan Tapir." },
          { label: "Misi 2", value: "Pengembangan kemitraan konservasi berbasis masyarakat adat lokal." }
        ]
      },
      "u16": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "2002 (Taman Nasional Bukit Tiga Puluh)" },
          { label: "Lokasi Kerja", value: "Meliputi wilayah Provinsi Riau dan Provinsi Jambi." },
          { label: "Ekosistem", value: "Hutan hujan dataran rendah Sumatra yang tersisa dan bernilai konservasi sangat tinggi." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Pelestarian ekosistem Bukit Tiga Puluh sebagai ruang perlindungan flora endemik dan fauna besar." },
          { label: "Misi 1", value: "Reintroduksi dan perlindungan aktif Orangutan Sumatra serta konservasi Gajah." },
          { label: "Misi 2", value: "Melindungi wilayah adat masyarakat Talang Mamak dan Suku Anak Dalam." }
        ]
      },
      "u17": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1980 (Taman Nasional Gunung Leuser)" },
          { label: "Situs Dunia", value: "Warisan Hutan Hujan Tropis Sumatra UNESCO (Tropical Rainforest Heritage of Sumatra)." },
          { label: "Spesies Kunci", value: "Satu-satunya tempat di bumi dengan Harimau, Gajah, Badak, dan Orangutan hidup berdampingan." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Pelestarian ekosistem Leuser sebagai penyangga paru-paru dunia dan hidrologi Aceh-Sumut." },
          { label: "Misi 1", value: "Perlindungan maksimal habitat fauna megadiversitas dari pemburuan liar." },
          { label: "Misi 2", value: "Ekowisata ilmiah dan edukasi lingkungan berkelanjutan berbasis komunitas." }
        ]
      },
      "u18": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "2004 (Taman Nasional Tesso Nilo)" },
          { label: "Lokasi", value: "Kabupaten Pelalawan dan Indragiri Hulu, Provinsi Riau." },
          { label: "Fokus Utama", value: "Perlindungan habitat kritis Gajah Sumatra (Elephas maximus sumatranus)." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya kelestarian hutan dataran rendah Tesso Nilo dan harmoni perlindungan gajah." },
          { label: "Misi 1", value: "Pemberantasan pembalakan liar, perambahan hutan, serta restorasi lahan kritis." },
          { label: "Misi 2", value: "Pengembangan mitigasi konflik gajah melalui unit patroli gajah (Flying Squad)." }
        ]
      },
      "u19": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "2004 (Taman Nasional Gunung Ciremai)" },
          { label: "Kawasan Gunung", value: "Melindungi gunung tertinggi di Jawa Barat (3.078 mdpl) di wilayah Kuningan dan Majalengka." },
          { label: "Peran Hidrologis", value: "Penjaga tata air utama bagi kota-kota di pantai utara Jawa Barat." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Terwujudnya kelestarian jasa lingkungan air dan ekogenetik keanekaragaman hayati Ciremai." },
          { label: "Misi 1", value: "Restorasi hutan pegunungan terdegradasi dan perlindungan flora edelweis." },
          { label: "Misi 2", value: "Mendorong ekowisata pendakian gunung berbasis keselamatan dan pemberdayaan pemuda lokal." }
        ]
      },
      "u20": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1982 (Taman Nasional Bukit Barisan Selatan)" },
          { label: "Situs Dunia", value: "Warisan Hutan Hujan Tropis Sumatra UNESCO (TRHS)." },
          { label: "Wilayah", value: "Membentang dari Provinsi Lampung hingga Provinsi Bengkulu." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Kelestarian bentang hutan hujan dan perlindungan spesies mamalia besar Sumatra." },
          { label: "Misi 1", value: "Perlindungan intensif Badak Sumatra, Gajah Sumatra, dan Harimau Sumatra (SMART Patrol)." },
          { label: "Misi 2", value: "Membangun pertahanan ekologi perbatasan pesisir dan daratan tinggi." }
        ]
      },
      "u21": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "2002 (Taman Nasional Laut Kepulauan Seribu)" },
          { label: "Kawasan Perairan", value: "Mengelola ekosistem laut, terumbu karang, lamun, dan vegetasi pulau kecil di utara Jakarta." },
          { label: "Keanekaragaman", value: "Situs bertelurnya Penyu Sisik (Eretmochelys imbricata) yang terancam punah." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Ekosistem perairan kepulauan seribu yang sehat, indah, dan berkelanjutan untuk masa depan maritim." },
          { label: "Misi 1", value: "Rehabilitasi terumbu karang melalui teknologi transplantasi dan pelestarian hutan mangrove." },
          { label: "Misi 2", value: "Pengawasan jalur perikanan ramah lingkungan dan penertiban pembuangan sampah pesisir." }
        ]
      },
      "u22": {
        sejarah: [
          { label: "Tahun Pembentukan", value: "1980 (Taman Nasional Baluran)" },
          { label: "Julukan Kawasan", value: "Dikenal luas sebagai 'Africa van Java' karena ekosistem sabana bekol yang spektakuler." },
          { label: "Spesies Ikonik", value: "Habitat utama Banteng Jawa (Bos javanicus) di ujung timur Pulau Jawa (Situbondo-Banyuwangi)." }
        ],
        visiMisi: [
          { label: "Visi Utama", value: "Pelestarian ekosistem sabana dan kelangsungan hidup satwa liar Baluran." },
          { label: "Misi 1", value: "Pengendalian spesies invasif Acacia nilotica untuk menjaga keutuhan savana." },
          { label: "Misi 2", value: "Pengembangan pariwisata alam savana yang mendidik dan bernilai ekonomi kreatif." }
        ]
      }
    },
    notifications: [
      { id: "nt1", unitId: "u1", subject: "Artikel Disetujui", body: "Artikel 'Pelepasan Tukik di Pantai Boom' telah diverifikasi dan dipublish.", date: "2024-03-20", isRead: false },
      { id: "nt2", unitId: "u2", subject: "Menunggu Verifikasi", body: "Laporan 'Patroli Hutan Lindung' sedang dalam tahap review oleh Super Admin.", date: "2024-03-21", isRead: true }
    ]
  };

  // Middleware: Auth
  const authenticateToken = (req: any, res: any, next: any) => {
    const token = req.cookies.auth_token;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ message: "Forbidden" });
      req.user = user;
      next();
    });
  };

  // Middleware: Role Check
  const authorizeRole = (role: string) => {
    return (req: any, res: any, next: any) => {
      if (req.user.role !== role) {
        return res.status(403).json({ message: "Access Denied: Insufficient Permissions" });
      }
      next();
    };
  };

  // API: Info
  app.get("/api/info", authenticateToken, (req, res) => {
    res.json(db.info);
  });

  // API: Contacts
  app.get("/api/contacts", authenticateToken, (req, res) => {
    res.json(db.contacts);
  });

  // API: Login
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.users.find(u => u.username === username && u.password === password);

    if (user) {
      const token = jwt.sign({ id: user.id, username: user.username, role: user.role, name: user.name, unitId: user.unitId }, JWT_SECRET, { expiresIn: "1d" });
      res.cookie("auth_token", token, { 
        httpOnly: true, 
        secure: true, 
        sameSite: "none",
        maxAge: 86400000 // 1 day
      });
      res.json({ user: { id: user.id, username: user.username, role: user.role, name: user.name, unitId: user.unitId } });
    } else {
      res.status(401).json({ message: "Username atau password salah" });
    }
  });

  // API: Logout
  app.post("/api/logout", (req, res) => {
    res.clearCookie("auth_token");
    res.json({ message: "Logged out" });
  });

  app.get("/api/public/news", (req, res) => {
    const activeUnitIds = db.units.filter(u => u.status === "ON").map(u => u.id);
    res.json(db.news.filter(n => n.status === "Verified" && activeUnitIds.includes(n.unitId)));
  });

  app.get("/api/public/gallery", (req, res) => {
    const activeUnitIds = db.units.filter(u => u.status === "ON").map(u => u.id);
    res.json(db.gallery.filter(g => activeUnitIds.includes(g.unitId)));
  });

  app.get("/api/public/profiles", (req, res) => {
    const activeUnitIds = db.units.filter(u => u.status === "ON").map(u => u.id);
    const filteredProfiles: any = {};
    activeUnitIds.forEach(id => {
      if (db.unitProfiles[id]) filteredProfiles[id] = db.unitProfiles[id];
    });
    res.json(filteredProfiles);
  });

  app.get("/api/public/units", (req, res) => {
    const activeUnits = db.units.filter(u => u.status === "ON");
    res.json(activeUnits.map(u => ({ 
      id: u.id, 
      name: u.name, 
      documentUrl: u.documentUrl,
      location: u.location,
      status: u.status,
      stat: "Tim Konservasi",
      desc: u.id === "u1" ? "Mengelola kawasan konservasi di Sumatra Utara dengan keragaman ekosistem hutan tropis pegunungan hingga pesisir." :
            u.id === "u2" ? "Situs Warisan Dunia UNESCO yang menjadi habitat terakhir badak Jawa di ujung barat Pulau Jawa." :
            u.id === "pusat" ? "Pusat komando dan perumusan kebijakan konservasi sumber daya alam hayati nasional." :
            u.id === "setditjen_ksdae" ? "Memberikan pelayanan teknis dan administratif kepada seluruh unit organisasi di lingkungan Ditjen KSDAE." :
            u.id === "dit_renkon" ? "Mengoordinasikan perencanaan konservasi sumber daya alam hayati dan ekosistem secara nasional." :
            u.id === "dit_konwas" ? "Mengelola fungsionalitas dan integritas kawasan konservasi di seluruh Indonesia." :
            u.id === "dit_kksg" ? "Berfokus pada perlindungan dan pengawetan spesies flora dan fauna serta kekayaan genetik nasional." :
            u.id === "dit_pjl" ? "Mengoptimalkan pemanfaatan jasa lingkungan kawasan konservasi untuk sebesar-besarnya kemakmuran rakyat." :
            u.id === "dit_peba" ? "Mengoordinasikan upaya pemulihan ekosistem yang rusak dan pembinaan areal preservasi di luar kawasan hutan." :
            `Unit Pelaksana Teknis yang berdedikasi menjaga kelestarian alam di wilayah ${u.location}.`,
      img: u.id === "u1" ? "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=800" :
            u.id === "u2" ? "https://images.unsplash.com/photo-1501183007986-d0d080b147f9?auto=format&fit=crop&q=80&w=800" :
            u.id === "u3" ? "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&q=80&w=800" :
            u.id === "u4" ? "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800" :
            u.id === "u5" ? "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&q=80&w=800" :
            u.id === "u6" ? "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=800" :
            u.id === "u7" ? "https://images.unsplash.com/photo-1510797215324-95aa89f43c33?auto=format&fit=crop&q=80&w=800" :
            u.id === "u8" ? "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=800" :
            u.id === "u9" ? "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=800" :
            u.id === "pusat" ? "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&q=80&w=800" :
            u.id === "setditjen_ksdae" ? "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=800" :
            u.id === "dit_renkon" ? "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&q=80&w=800" :
            u.id === "dit_konwas" ? "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800" :
            u.id === "dit_kksg" ? "https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&q=80&w=800" :
            u.id === "dit_pjl" ? "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=800" :
            u.id === "dit_peba" ? "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&q=80&w=800" :
           "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800",
    })));
  });

  app.get("/api/public/reports", (req, res) => {
    const activeUnitIds = db.units.filter(u => u.status === "ON").map(u => u.id);
    res.json(db.reports.filter(r => r.status === "Verified" && activeUnitIds.includes(r.unitId)));
  });

  // API: Notifications
  app.get("/api/notifications", authenticateToken, (req: any, res) => {
    const userNotifications = db.notifications.filter((n: any) => n.unitId === req.user.unitId);
    res.json(userNotifications.slice().reverse());
  });

  app.post("/api/notifications/read-all", authenticateToken, (req: any, res) => {
    db.notifications.forEach((n: any) => {
      if (n.unitId === req.user.unitId) n.isRead = true;
    });
    res.json({ success: true });
  });

  app.post("/api/notifications/read/:id", authenticateToken, (req: any, res) => {
    const notif = db.notifications.find((n: any) => n.id === req.params.id && n.unitId === req.user.unitId);
    if (notif) {
      notif.isRead = true;
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Notification not found" });
    }
  });

  // API: Get Current User
  app.get("/api/me", authenticateToken, (req: any, res) => {
    res.json({ user: req.user });
  });

  // API: Units (Super Admin)
  app.get("/api/units", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    res.json(db.units);
  });

  app.post("/api/units", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    const newUnit = { id: `u${db.units.length + 1}`, ...req.body };
    db.units.push(newUnit);
    res.status(201).json(newUnit);
  });

  app.put("/api/units/:id", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    const index = db.units.findIndex(u => u.id === req.params.id);
    if (index !== -1) {
      db.units[index] = { ...db.units[index], ...req.body };
      res.json(db.units[index]);
    } else {
      res.status(404).json({ message: "Unit not found" });
    }
  });

  app.delete("/api/units/:id", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    db.units = db.units.filter(u => u.id !== req.params.id);
    res.json({ message: "Unit deleted" });
  });

  // API: News (Admin Unit or Super Admin)
  app.get("/api/news", authenticateToken, (req: any, res) => {
    if (req.user.role === "super_admin") {
      res.json(db.news);
    } else {
      res.json(db.news.filter(n => n.unitId === req.user.unitId));
    }
  });

  // Extract news article info from a given URL using Gemini API
  app.post("/api/news/extract", authenticateToken, async (req: any, res) => {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ message: "URL wajib diisi" });
    }

    try {
      const responseWeb = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
      });

      if (!responseWeb.ok) {
        throw new Error(`Gagal mengambil konten dari URL: ${responseWeb.statusText}`);
      }

      const html = await responseWeb.text();

      // Basic regex to clean HTML title
      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      let pageTitle = titleMatch ? titleMatch[1].trim() : "";
      // Strip typical portal endings
      pageTitle = pageTitle
        .replace(/\s*-\s*[^-\n]+$/, "")
        .replace(/\s*\|\s*[^|\n]+$/, "")
        .trim();

      // Simple regex to grab p tag texts to provide context to Gemini
      const paragraphs: string[] = [];
      const pMatches = html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi);
      for (const match of pMatches) {
        const pText = match[1].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
        if (pText.length > 40) {
          paragraphs.push(pText);
        }
      }

      const bodyText = paragraphs.slice(0, 15).join("\n\n");

      // Fallback is simple scraper if Gemini isn't initialized or fails
      if (!ai) {
        return res.json({
          title: pageTitle || "Berita dari Link",
          content: bodyText || "Gagal mengambil isi berita secara otomatis. Silakan isi secara manual.",
          category: "Perlindungan",
          imageUrl: ""
        });
      }

      const prompt = `Anda adalah asisten jurnalistik profesional untuk Kementerian Kehutanan Republik Indonesia, khususnya Ditjen KSDAE.
Tugas Anda adalah membaca data teks dari halaman berita berikut, lalu mengekstrak informasi artikel berita tersebut dalam Bahasa Indonesia berkualitas tinggi.

=== DATA TEKS HALAMAN WEB ===
Judul Halaman: ${pageTitle}
Isi Teks Halaman:
${bodyText}
=============================

Silakan ekstraksi komponen berikut dari berita di atas dalam format JSON terstruktur:
1. title: Judul Berita yang rapi, padat, menarik, dan representatif (bersihkan embel-embel nama portal berita seperti "MenLHK", "Detik", dll).
2. content: Isi berita lengkap, rapi, informatif, dan mengalir, dalam 3-5 paragraf yang baik ( Bahasa Indonesia formal, hilangkan iklan/kata-kata non-berita).
3. category: Kategori yang paling sesuai untuk berita tersebut. PILIH SALAH SATU dari: "Perlindungan", "Pengawetan", "Pemanfaatan".
4. imageUrl: Jika ada link gambar utama (.jpg, .png, .jpeg) di dalam teks halaman web, isi kolom ini. Jika tidak ada, kosongkan "".`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              category: { type: Type.STRING },
              imageUrl: { type: Type.STRING }
            },
            required: ["title", "content"]
          }
        }
      });

      const parsedResult = JSON.parse(response.text.trim());
      res.json({
        title: parsedResult.title || pageTitle,
        content: parsedResult.content || bodyText,
        category: parsedResult.category || "Perlindungan",
        imageUrl: parsedResult.imageUrl || ""
      });

    } catch (err: any) {
      console.error("Link extraction error detail:", err);
      // Fail gracefully: let user write manually but suggest error
      res.status(500).json({
        message: "Gagal mengekstrak dari link. Silakan isi berita secara manual.",
        error: err.message
      });
    }
  });

  app.post("/api/news", authenticateToken, (req: any, res) => {
    const newNews = { 
      id: Date.now().toString(), 
      ...req.body, 
      unitId: req.user.role === "super_admin" ? req.body.unitId : req.user.unitId,
      date: new Date().toISOString().split("T")[0],
      status: req.user.role === "super_admin" ? "Verified" : "Pending"
    };

    // Auto-generate notification if submitted by unit admin
    if (req.user.role === "admin_unit") {
      db.notifications.push({
        id: "nt" + Date.now(),
        unitId: req.user.unitId,
        subject: "Artikel Diproses",
        body: `Artikel '${newNews.title}' telah kami terima dan sedang dalam antrian verifikasi oleh Super Admin.`,
        date: newNews.date,
        isRead: false
      });
    }

    db.news.push(newNews);
    res.status(201).json(newNews);
  });

  app.patch("/api/news/:id/verify", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    const { status, message, deadline, isPinned } = req.body; // 'Verified' or 'Rejected', optional message
    const index = db.news.findIndex(n => n.id === req.params.id);
    if (index !== -1) {
      const newsItem = db.news[index];
      newsItem.status = status;
      if (deadline !== undefined) newsItem.deadline = deadline;
      if (isPinned !== undefined) newsItem.isPinned = isPinned;
      
      // Use provided message or default if not available
      const notificationBody = message || (status === "Verified" 
        ? `Artikel '${newsItem.title}' telah diverifikasi dan dipublish ke Portal KSDAE.`
        : `Artikel '${newsItem.title}' ditolak untuk dipublish. Harap tinjau kembali konten Anda.`);

      // Auto-generate notification
      db.notifications.push({
        id: "nt" + Date.now(),
        unitId: newsItem.unitId,
        subject: status === "Verified" ? "Artikel Disetujui" : "Artikel Ditolak",
        body: notificationBody,
        date: new Date().toISOString().split("T")[0],
        isRead: false
      });

      res.json(newsItem);
    } else {
      res.status(404).json({ message: "News not found" });
    }
  });

  app.put("/api/news/:id", authenticateToken, (req: any, res) => {
    const index = db.news.findIndex(n => n.id === req.params.id);
    if (index !== -1) {
      // Security check: only owner or super admin can edit
      if (req.user.role !== "super_admin" && db.news[index].unitId !== req.user.unitId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      // If admin_unit edits, reset status to Pending
      const status = req.user.role === "super_admin" ? (req.body.status || db.news[index].status) : "Pending";
      db.news[index] = { ...db.news[index], ...req.body, status, 
        isPinned: req.user.role === "super_admin" ? (req.body.isPinned !== undefined ? req.body.isPinned : db.news[index].isPinned) : db.news[index].isPinned,
        deadline: req.body.deadline || db.news[index].deadline || ""
      };
      res.json(db.news[index]);
    } else {
      res.status(404).json({ message: "News not found" });
    }
  });

  app.delete("/api/news/:id", authenticateToken, (req: any, res) => {
    const newsItem = db.news.find(n => n.id === req.params.id);
    if (!newsItem) return res.status(404).json({ message: "News not found" });
    
    if (req.user.role !== "super_admin" && newsItem.unitId !== req.user.unitId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    db.news = db.news.filter(n => n.id !== req.params.id);
    res.json({ message: "News deleted" });
  });

  // API: Reports
  app.get("/api/reports", authenticateToken, (req: any, res) => {
    if (req.user.role === "super_admin") {
      res.json(db.reports);
    } else {
      res.json(db.reports.filter(r => r.unitId === req.user.unitId));
    }
  });

  app.post("/api/reports", authenticateToken, (req: any, res) => {
    const newReport = { 
      id: "R" + Date.now().toString(), 
      ...req.body, 
      unitId: req.user.role === "super_admin" ? req.body.unitId : req.user.unitId,
      date: new Date().toISOString().split("T")[0],
      status: req.user.role === "super_admin" ? "Verified" : "Pending"
    };

    // Auto-generate notification if submitted by unit admin 
    if (req.user.role === "admin_unit") {
      db.notifications.push({
        id: "nt" + Date.now(),
        unitId: req.user.unitId,
        subject: "Laporan Diproses",
        body: `Laporan '${newReport.title}' telah dikirimkan untuk divalidasi oleh Pusat.`,
        date: newReport.date,
        isRead: false
      });
    }

    db.reports.push(newReport);
    res.status(201).json(newReport);
  });

  app.patch("/api/reports/:id/verify", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    const { status, message, deadline, isPinned } = req.body;
    const index = db.reports.findIndex(r => r.id === req.params.id);
    if (index !== -1) {
      const reportItem = db.reports[index];
      reportItem.status = status;
      if (deadline !== undefined) reportItem.deadline = deadline;
      if (isPinned !== undefined) reportItem.isPinned = isPinned;

      // Use provided message or default if not available
      const notificationBody = message || (status === "Verified"
        ? `Laporan '${reportItem.title}' telah diperiksa dan dinyatakan valid.`
        : `Laporan '${reportItem.title}' memerlukan revisi tambahan sebelum dapat diterima.`);

      // Auto-generate notification
      db.notifications.push({
        id: "nt" + Date.now(),
        unitId: reportItem.unitId,
        subject: status === "Verified" ? "Laporan Diterima" : "Laporan Perlu Revisi",
        body: notificationBody,
        date: new Date().toISOString().split("T")[0],
        isRead: false
      });

      res.json(reportItem);
    } else {
      res.status(404).json({ message: "Report not found" });
    }
  });

  app.put("/api/reports/:id", authenticateToken, (req: any, res) => {
    const index = db.reports.findIndex(r => r.id === req.params.id);
    if (index !== -1) {
      if (req.user.role !== "super_admin" && db.reports[index].unitId !== req.user.unitId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const status = req.user.role === "super_admin" ? (req.body.status || db.reports[index].status) : "Pending";
      db.reports[index] = { ...db.reports[index], ...req.body, status,
        isPinned: req.user.role === "super_admin" ? (req.body.isPinned !== undefined ? req.body.isPinned : db.reports[index].isPinned) : db.reports[index].isPinned,
        deadline: req.body.deadline || db.reports[index].deadline || ""
      };
      res.json(db.reports[index]);
    } else {
      res.status(404).json({ message: "Report not found" });
    }
  });

  app.delete("/api/reports/:id", authenticateToken, (req: any, res) => {
    const reportItem = db.reports.find(r => r.id === req.params.id);
    if (!reportItem) return res.status(404).json({ message: "Report not found" });

    if (req.user.role !== "super_admin" && reportItem.unitId !== req.user.unitId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    db.reports = db.reports.filter(r => r.id !== req.params.id);
    res.json({ message: "Report deleted" });
  });

  // API: Unit Profiles
  app.get("/api/units/:id/profile", authenticateToken, (req, res) => {
    const profile = db.unitProfiles[req.params.id];
    if (profile) {
      res.json(profile);
    } else {
      res.status(404).json({ message: "Profile not found" });
    }
  });

  app.put("/api/units/:id/profile", authenticateToken, (req: any, res) => {
    // Only super admin or the unit admin can edit
    if (req.user.role !== "super_admin" && req.user.unitId !== req.params.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    db.unitProfiles[req.params.id] = { ...db.unitProfiles[req.params.id], ...req.body };
    res.json(db.unitProfiles[req.params.id]);
  });

  // API: Users (Super Admin)
  app.get("/api/users", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    res.json(db.users);
  });

  app.post("/api/users", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    const newUser = { 
      id: String(db.users.length + 1), 
      ...req.body,
      lastActive: "Baru saja" 
    };
    db.users.push(newUser);
    res.status(201).json(newUser);
  });

  app.put("/api/users/:id", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    const index = db.users.findIndex(u => u.id === req.params.id);
    if (index !== -1) {
      db.users[index] = { ...db.users[index], ...req.body };
      res.json(db.users[index]);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  });

  app.delete("/api/users/:id", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    db.users = db.users.filter(u => u.id !== req.params.id);
    res.json({ message: "User deleted" });
  });

  // API: Gallery
  app.get("/api/gallery", authenticateToken, (req: any, res) => {
    // If unit admin, return only their unit's gallery
    if (req.user.role === "admin_unit") {
      return res.json(db.gallery.filter(g => g.unitId === req.user.unitId));
    }
    res.json(db.gallery);
  });

  app.post("/api/gallery", authenticateToken, (req: any, res) => {
    const newItem = {
      id: String(Date.now()),
      ...req.body,
      unitId: req.user.role === "super_admin" ? req.body.unitId : req.user.unitId
    };
    db.gallery.push(newItem);
    res.status(201).json(newItem);
  });

  app.delete("/api/gallery/:id", authenticateToken, (req: any, res) => {
    const item = db.gallery.find(g => g.id === req.params.id);
    if (!item) return res.status(404).json({ message: "Not found" });
    if (req.user.role !== "super_admin" && item.unitId !== req.user.unitId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    db.gallery = db.gallery.filter(g => g.id !== req.params.id);
    res.json({ message: "Deleted" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      const indexPath = path.join(distPath, "index.html");
      res.sendFile(indexPath);
    });
  }

  app.delete("/api/news/:id", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    const index = db.news.findIndex(n => n.id === req.params.id);
    if (index !== -1) {
      db.news.splice(index, 1);
      res.json({ success: true });
    } else {
      res.status(404).json({ message: "News not found" });
    }
  });

  app.delete("/api/reports/:id", authenticateToken, authorizeRole("super_admin"), (req, res) => {
    const index = db.reports.findIndex(r => r.id === req.params.id);
    if (index !== -1) {
      db.reports.splice(index, 1);
      res.json({ success: true });
    } else {
      res.status(404).json({ message: "Report not found" });
    }
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
