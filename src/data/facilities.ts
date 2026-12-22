import type { Facility } from '../types';

export const FACILITIES: Facility[] = [
  {
    id: 'swimming-pool',
    name: 'Private Swimming Pool',
    description:
      'Kolam renang outdoor privat dengan pemandangan langsung ke hamparan sawah Desa Mas, Ubud dan kursi santai kayu.',
    iconName: 'Waves',
    category: 'Recreation',
    hours: '24 Jam',
  },
  {
    id: 'free-wifi',
    name: 'Free Wi-Fi',
    description:
      'Koneksi internet nirkabel gratis berkecepatan stabil yang menjangkau seluruh area kamar, ruang tamu, hingga teras kolam.',
    iconName: 'Wifi',
    category: 'Connectivity',
    hours: '24 Jam',
  },
  {
    id: 'air-conditioning',
    name: 'Air Conditioning',
    description:
      'Setiap kamar tidur dilengkapi pendingin ruangan modern yang sejuk dan senyap untuk kenyamanan istirahat di iklim tropis Ubud.',
    iconName: 'Wind',
    category: 'In-Room Comfort',
    hours: '24 Jam',
  },
  {
    id: 'private-bathroom',
    name: 'Private Bathrooms',
    description:
      'Tiga kamar mandi pribadi bernuansa bambu alami dengan shower air panas, wastafel batu, handuk lembut, dan perlengkapan mandi.',
    iconName: 'Bath',
    category: 'In-Room Comfort',
    hours: '24 Jam',
  },
  {
    id: 'parking-area',
    name: 'Free Parking Area',
    description:
      'Area parkir gratis di lokasi properti yang aman dan mudah diakses bagi tamu yang membawa kendaraan pribadi.',
    iconName: 'Car',
    category: 'Convenience',
    hours: '24 Jam',
  },
  {
    id: 'restaurant',
    name: 'Kitchen & Dining',
    description:
      'Dapur terbuka lengkap dengan kulkas, peralatan masak, area makan kayu, serta opsi sajian sarapan atau floating breakfast.',
    iconName: 'Utensils',
    category: 'Dining',
    hours: '24 Jam',
  },
  {
    id: 'garden',
    name: 'Tropical Garden',
    description:
      'Taman tropis asri dengan jalur batu alam dan suasana pedesaan Bali yang tenang di sekitar area villa.',
    iconName: 'Trees',
    category: 'Environment',
    hours: '24 Jam',
  },
  {
    id: 'room-service',
    name: 'Concierge & Shuttle',
    description:
      'Layanan tata graha harian, penyimpanan bagasi, sewa sepeda/mobil, serta layanan antar-jemput bandara (dengan biaya tambahan).',
    iconName: 'Bell',
    category: 'Service',
    hours: 'Sesuai Permintaan',
  },
];
