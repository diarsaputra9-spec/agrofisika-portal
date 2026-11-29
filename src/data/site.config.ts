export interface SocialLink {
  id: 'youtube' | 'instagram' | 'facebook';
  name: string;
  handle: string;
  /** Kosongkan jika tautan resmi belum diisi agar tidak mengarah ke 404 */
  url: string;
}

export interface SocialFeedItem {
  id: string;
  platform: 'youtube' | 'instagram' | 'facebook';
  title: string;
  excerpt: string;
  url: string;
  publishedAt: string;
  thumbnail?: string;
  tag: string;
}

export interface CultureGalleryItem {
  id: string;
  title: string;
  category: string;
  location: string;
  caption: string;
  imagePath: string;
  metric: string;
}

export const SITE_CONFIG = {
  brandName: 'AGROFISIKA',
  domain: 'agrofisika.pages.dev',
  tagline: 'Bantuan Tugas & Analisis Data, Servis Perangkat, dan Instalasi Sistem.',
  subTagline:
    'Konsultasi penyelesaian tugas, olah data SPSS & Excel, desain/animasi promosi, cek harga komponen resmi Shopee untuk servis laptop/HP, hingga instalasi sistem dan otomasi.',
  location: 'Bali, Indonesia · 851 mdpl',
  creator: {
    name: 'Mandala Putra',
    role: 'Praktisi Riset, Rekayasa Terapan & Kreator Digital',
    bio: 'Berfokus pada pengembangan solusi praktis di bidang pertanian presisi, pengolahan data penelitian, visualisasi 3D, serta rekayasa perangkat keras. Portal ini hadir sebagai ruang dokumentasi karya sekaligus jembatan konsultasi terbuka bagi rekan kolaborasi, praktisi lapangan, maupun pelaku usaha.',
    availabilityNote:
      'Setiap proyek dan konsultasi dijalankan secara terstruktur, transparan, dan berorientasi pada hasil yang dapat diverifikasi. Kebutuhan khusus di luar daftar layanan tetap terbuka untuk didiskusikan terlebih dahulu lewat WhatsApp.',
  },
  whatsappNumber:
    (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_WA_NUMBER) ||
    '6285168956056',
  whatsappDisplay: '0851-6895-6056',
  /** Isi URL profil persis YouTube, Instagram, dan Facebook Anda di sini saat siap */
  socials: [
    {
      id: 'youtube',
      name: 'YouTube',
      handle: '@agrophysics',
      url: 'https://www.youtube.com/@agrophysics',
    },
    {
      id: 'instagram',
      name: 'Instagram',
      handle: '@agrofisika.id',
      url: 'https://www.instagram.com/agrofisika.id/',
    },
    {
      id: 'facebook',
      name: 'Facebook',
      handle: 'Agrophysics',
      url: 'https://www.facebook.com/profile.php?id=61596696404988',
    },
  ] as SocialLink[],
  fallbackSocialFeed: [
    {
      id: 'seed-yt-1',
      platform: 'youtube',
      title: 'Irigasi Tetes 2 Tandon di Lereng Gunung Agung',
      excerpt:
        'Membedah keseragaman debit emiter dan efisiensi air untuk 864 tanaman cabai di ketinggian 851 mdpl.',
      url: '/blueprint-bhuana-giri',
      publishedAt: 'November 2026',
      thumbnail: '/images/hero-drip-irrigation.jpg',
      tag: 'EcoOnField',
    },
    {
      id: 'seed-ig-1',
      platform: 'instagram',
      title: 'Visualisasi 3D Sistem 2 Tandon & Irigasi Cabai',
      excerpt:
        'Cuplikan karya animasi edukasi sains bergaya miniatur 3D yang diproduksi di EcoStudio.',
      url: '/#karya',
      publishedAt: 'November 2026',
      thumbnail: '/images/showcase-ecostudio.jpg',
      tag: 'EcoStudio',
    },
    {
      id: 'seed-fb-1',
      platform: 'facebook',
      title: 'Panduan Aman Memilih SSD NVMe & RAM Laptop Resmi',
      excerpt:
        'Cara membaca soket M.2 2280 serta membandingkan harga toko resmi Shopee sebelum melakukan upgrade.',
      url: '/ecofixit',
      publishedAt: 'November 2026',
      thumbnail: '/images/portal-ecofixit.jpg',
      tag: 'EcoFixit',
    },
  ] as SocialFeedItem[],
  cultureGallery: [
    {
      id: 'gal-1',
      title: 'Irigasi Tetes Cabai 4 Are',
      category: 'Lapangan',
      location: 'Desa Bhuana Giri, Karangasem',
      caption: 'Pengukuran debit emiter, kontur lereng, dan kalibrasi sistem dua tandon untuk 864 titik tanam.',
      imagePath: '/images/hero-drip-irrigation.jpg',
      metric: '864 Titik · EU 93%',
    },
    {
      id: 'gal-2',
      title: 'Visualisasi 3D Menara 2 Tandon',
      category: 'EcoStudio 3D',
      location: 'Produksi Animasi Sains',
      caption: 'Cuplikan asli produksi animasi vertikal 3D untuk edukasi hidrolika dan promosi produk.',
      imagePath: '/images/studio-2tandon.jpg',
      metric: '3D · 9:16 Reels',
    },
    {
      id: 'gal-3',
      title: 'Klinik Upgrade & Servis Perangkat',
      category: 'EcoFixit',
      location: 'Meja Kerja Hardware',
      caption: 'Instalasi sistem bersih, upgrade SSD NVMe & RAM laptop bisnis, hingga penggantian layar dan baterai ponsel.',
      imagePath: '/images/portal-ecofixit.jpg',
      metric: 'Laptop · Smartphone',
    },
    {
      id: 'gal-4',
      title: 'Otomasi Riset & Sistem Cerdas',
      category: 'Jarvis & Smart Farm',
      location: 'Laboratorium Riset',
      caption: 'Eksperimen sistem otomasi kerja, sensor lingkungan budidaya, dan pemantauan data presisi.',
      imagePath: '/images/showcase-jarvis.jpg',
      metric: 'IoT · Otomasi',
    },
  ] as CultureGalleryItem[],
};

export function buildWhatsAppUrl(message: string, customNumber?: string): string {
  const num = (customNumber || SITE_CONFIG.whatsappNumber).replace(/[^\d]/g, '');
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}
