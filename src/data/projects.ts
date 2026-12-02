export interface ShowcaseProject {
  id: string;
  name: string;
  status: 'Pratinjau Karya' | 'Terbuka untuk Diskusi' | 'Menerima Kolaborasi';
  category: string;
  tagline: string;
  summary: string;
  highlights: string[];
  stackTags: string[];
  imagePath: string;
  waTopic: string;
  liveUrl?: string;
  liveLinks?: Array<{ label: string; url: string }>;
}

export interface PortalSummary {
  id: 'ecofreetask' | 'ecofixit' | 'ecoonfield';
  name: string;
  href: string;
  label: string;
  title: string;
  description: string;
  bullets: string[];
  imagePath: string;
  ctaLabel: string;
}

export const INTERACTIVE_PORTALS: PortalSummary[] = [
  {
    id: 'ecofreetask',
    name: 'Olah Data & Statistik',
    href: '/ecofreetask',
    label: 'Analisis Data & Visual',
    title: 'Analisis Data SPSS/Excel, Pendampingan Riset & Animasi Produk',
    description:
      'Layanan pengolahan data statistik terstruktur, pendampingan penyusunan karya ilmiah, serta pembuatan desain dan video animasi untuk promosi produk.',
    bullets: [
      'Olah data SPSS & Excel ber-rumus (RAK/RAL, ANOVA, BNT/DMRT, Regresi)',
      'Konsultasi metode & penyusunan tabel pembahasan hasil secara rapi',
      'Desain visual & video animasi promosi bagi pelaku usaha maupun kreator',
    ],
    imagePath: '/images/showcase-ecostudio.jpg',
    ctaLabel: 'Susun Kebutuhan',
  },
  {
    id: 'ecofixit',
    name: 'Servis & Upgrade Perangkat',
    href: '/ecofixit',
    label: 'Hardware & Referensi Shopee',
    title: 'Servis Laptop/HP, Upgrade SSD-RAM & Cek Harga Shopee Resmi',
    description:
      'Bantuan instalasi Windows, diagnosa laptop, upgrade SSD/RAM/keyboard, ganti layar dan baterai HP — dilengkapi pencocokan harga toko terpercaya di Shopee.',
    bullets: [
      'Cek kecocokan SSD NVMe, RAM, & keyboard sesuai tipe laptop (mis. HP EliteBook 845 G8)',
      'Tautan langsung perbandingan harga resmi di Shopee tanpa salah spesifikasi',
      'Pemasangan layar/baterai smartphone & pencarian komponen IoT',
    ],
    imagePath: '/images/ekofismartfarm-live.png',
    ctaLabel: 'Cek Harga Part',
  },
  {
    id: 'ecoonfield',
    name: 'Sistem Irigasi & Otomasi',
    href: '/ecoonfield',
    label: 'Irigasi & Lapangan',
    title: 'Konsultasi Irigasi Tetes Cabai, Mist/Flow & Simulasi Lahan',
    description:
      'Berbagi pengalaman lapangan dalam instalasi irigasi tetes, kalkulasi dua tandon semi-otomatis, sistem kabut (mist), dan diskusi prototipe otomasi kebun.',
    bullets: [
      'Simulasi interaktif Irigasi Tetes Cabai 4 Are (Desa Bhuana Giri)',
      'Perhitungan jalur pipa, emiter tahan lereng, dan kapasitas tandon',
      'Ruang diskusi terbuka untuk pengembangan otomasi kebun',
    ],
    imagePath: '/images/ekofismartfarm-live.png',
    ctaLabel: 'Buka Kalkulator',
  },
];

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'ekofismartfarm',
    name: 'Ekofismartfarm',
    status: 'Terbuka untuk Diskusi',
    category: 'Smart Farm & Plant Factory',
    tagline: 'Dashboard web pemantauan mikroklimat dan kendali irigasi rumah kaca berbasis sensor.',
    summary:
      'Aplikasi web nyata untuk memantau suhu udara (DS18B20, AHT10, DHT11), kelembaban, intensitas cahaya (BH1750), dan kelembaban tanah secara berkala.',
    highlights: [
      'Pemantauan suhu, kelembaban, nutrisi, dan kondisi air terpadu',
      'Integrasi log berkala ke Google Sheets dan kontrol relay perangkat',
      'Terbuka untuk diskusi pemilihan sensor dan rangkaian komponen',
    ],
    stackTags: ['Ekofismartfarm', 'Sensor', 'IoT'],
    imagePath: '/images/ekofismartfarm-live.png',
    waTopic: 'Halo Yuda, saya ingin berdiskusi mengenai proyek Ekofismartfarm.',
    liveUrl: 'https://ekofismartfarm.vercel.app',
  },
  {
    id: 'ecostudio-video',
    name: 'EcoStudio — Video & Animasi 3D',
    status: 'Menerima Kolaborasi',
    category: 'Studio Visual & Iklan',
    tagline: 'Produksi video edukasi sains 3D bergaya miniatur serta animasi promosi produk.',
    summary:
      'Lini kreatif untuk memvisualisasikan konsep sains, cara kerja alat, hingga iklan produk modern dalam format vertikal yang tajam dan mudah dicerna audiens media sosial.',
    highlights: [
      'Gaya visual miniatur 3D ekspresif dengan penyampaian yang jernih',
      'Terbuka untuk pembuatan video promosi dan iklan produk komersial',
      'Tata suara bersih dan ritme penyuntingan siap tayang di media sosial',
    ],
    stackTags: ['Animasi 3D', 'Iklan Produk', 'Video Vertikal'],
    imagePath: '/images/showcase-ecostudio.jpg',
    waTopic: 'Halo, saya tertarik bekerja sama membuat animasi atau iklan produk melalui EcoStudio.',
    liveLinks: [
      { label: 'YouTube', url: 'https://www.youtube.com/@agrophysics' },
      { label: 'Instagram', url: 'https://www.instagram.com/agrofisika.id/' },
      { label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61596696404988' },
    ],
  },
];

export const ECOFREETASK_SERVICES = [
  {
    id: 'analisis-data',
    badge: 'Paling Banyak Dicari',
    title: 'Analisis Data SPSS & Microsoft Excel',
    description:
      'Pengolahan data rancangan percobaan (RAK/RAL tunggal & faktorial), ANOVA, KK%, uji lanjut BNT/DMRT 5% & 1%, regresi, dan korelasi lengkap dengan buku kerja Excel ber-rumus serta tabel siap Bab IV.',
    deliverables: ['Workbook Excel ber-rumus transparan', 'Output SPSS terverifikasi', 'Tabel ringkasan & interpretasi lugas'],
  },
  {
    id: 'pendampingan-skripsi',
    badge: 'Pendampingan Riset',
    title: 'Konsultasi & Pendampingan Karya Ilmiah',
    description:
      'Pendampingan bertahap mulai dari pemetaan metode penelitian, tabulasi data pengamatan, struktur pembahasan hasil, hingga perapian tata letak naskah ilmiah.',
    deliverables: ['Bedah rancangan & alur metode hingga hasil', 'Peninjauan tabel, grafik & kesimpulan', 'Diskusi konsep agar siap saat presentasi'],
  },
  {
    id: 'desain-animasi',
    badge: 'Kreatif & Promosi',
    title: 'Desain Visual & Animasi Iklan Produk',
    description:
      'Pembuatan materi presentasi, infografis, hingga video animasi 3D pendek bagi Anda yang ingin memperkenalkan produk atau gagasan secara lebih berkesan.',
    deliverables: ['Konsep naskah & alur visual', 'Animasi 3D / desain promosi', 'Format siap unggah media sosial'],
  },
  {
    id: 'opsi-kustom',
    badge: 'Opsional · Diskusi Dulu',
    title: 'Kebutuhan Khusus di Luar Daftar',
    description:
      'Memiliki kebutuhan olah data, otomasi spreadsheet, atau tugas teknis lainnya? Sifatnya opsional — silakan komunikasikan terlebih dahulu agar kita selaraskan dengan ketersediaan waktu.',
    deliverables: ['Evaluasi kecocokan bidang keahlian', 'Estimasi waktu pengerjaan yang realistis', 'Kesepakatan transparan lewat WhatsApp'],
  },
];
