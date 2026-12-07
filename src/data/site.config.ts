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
  brandName: 'Agrofisika',
  domain: 'agrofisika.pages.dev',
  tagline: 'Rekayasa terapan, olah data riset, dan servis perangkat di Denpasar, Bali.',
  subTagline:
    'Portal pribadi Yuda Prawira (Agrofisika) untuk konsultasi pengolahan data SPSS/Excel, servis serta upgrade laptop/ponsel, dan perancangan sistem distribusi maupun animasi produk.',
  location: 'Denpasar, Bali',
  creator: {
    name: 'Yuda Prawira',
    role: 'Praktisi Rekayasa Terapan & Olah Data',
    bio: 'Menangani pengolahan data penelitian (SPSS & Excel), perancangan sistem irigasi dan otomasi skala lapangan, pembuatan visual edukasi 3D, serta perbaikan perangkat keras di Denpasar, Bali.',
    availabilityNote:
      'Setiap pekerjaan disepakati ruang lingkup, estimasi waktu, dan biayanya di awal sebelum dikerjakan.',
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
        'Membedah keseragaman debit emiter dan efisiensi air untuk 864 titik distribusi tanaman.',
      url: '/blueprint-bhuana-giri',
      publishedAt: 'November 2026',
      thumbnail: '/images/ekofismartfarm-live.png',
      tag: 'Smart Farm',
    },
    {
      id: 'seed-ig-1',
      platform: 'instagram',
      title: 'Visualisasi 3D Sistem 2 Tandon & Irigasi Cabai',
      excerpt:
        'Cuplikan karya animasi edukasi sains bergaya miniatur 3D yang diproduksi di EcoStudio.',
      url: '/#karya',
      publishedAt: 'November 2026',
      thumbnail: '/images/reel-subak.jpg',
      tag: 'Agrophysics',
    },
    {
      id: 'seed-fb-1',
      platform: 'facebook',
      title: 'Panduan Aman Memilih SSD NVMe & RAM Laptop Resmi',
      excerpt:
        'Cara membaca soket M.2 2280 serta membandingkan harga toko resmi Shopee sebelum melakukan upgrade.',
      url: '/ecofixit',
      publishedAt: 'November 2026',
      thumbnail: '/images/ekofismartfarm-live.png',
      tag: 'Servis & Part',
    },
  ] as SocialFeedItem[],
  cultureGallery: [
    {
      id: 'gal-1',
      title: 'Dashboard Sensor Ekofismartfarm',
      category: 'Web & IoT',
      location: 'Lab Ekofisiologi KPFP UNUD',
      caption: 'Tangkapan layar antarmuka pemantauan suhu, kelembaban udara, intensitas cahaya, dan kelembaban media tanam.',
      imagePath: '/images/ekofismartfarm-live.png',
      metric: 'Live Telemetry',
    },
    {
      id: 'gal-2',
      title: 'Seri Video Sains 3D (Agrophysics)',
      category: 'Video 3D',
      location: 'YouTube @agrophysics',
      caption: 'Cuplikan video vertikal 3D membahas hidrolika Subak Bali, kopi Kintamani, dan irigasi dua tandon.',
      imagePath: '/images/reel-subak.jpg',
      metric: '9:16 Reels',
    },
  ] as CultureGalleryItem[],
};

export function buildWhatsAppUrl(message: string, customNumber?: string): string {
  const num = (customNumber || SITE_CONFIG.whatsappNumber).replace(/[^\d]/g, '');
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}
