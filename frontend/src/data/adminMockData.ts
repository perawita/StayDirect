export type ReservationChannel = 'Direct Website' | 'WhatsApp' | 'Airbnb' | 'Booking.com';
export type ReservationStatus = 'Confirmed' | 'Pending' | 'Checked-in' | 'Cancelled';
export type PaymentStatus = 'Paid' | 'DP 50%' | 'Unpaid';

export interface AdminReservation {
  id: string;
  bookingCode: string;
  guestName: string;
  email: string;
  whatsapp: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  channel: ReservationChannel;
  status: ReservationStatus;
  paymentStatus: PaymentStatus;
  totalPrice: number;
  airportPickup: boolean;
  notes?: string;
}

export interface AdminRoomUnit {
  id: string;
  name: string;
  category: 'Suite' | 'Private Villa' | 'Residence';
  pricePerNight: number;
  capacity: number;
  totalUnits: number;
  status: 'Available' | 'Occupied' | 'Maintenance';
  sizeSqm: number;
}

export interface OTACalendarFeed {
  id: string;
  platform: 'Airbnb' | 'Booking.com';
  roomName: string;
  icalUrl: string;
  lastSynced: string;
  status: 'Synced' | 'Conflict' | 'Warning';
  conflictNote?: string;
}

export interface OTASyncLog {
  id: string;
  timestamp: string;
  platform: 'Airbnb' | 'Booking.com';
  roomName: string;
  eventsImported: number;
  result: 'Success' | 'Conflict Detected';
  message: string;
}

export const INITIAL_ADMIN_RESERVATIONS: AdminReservation[] = [
  {
    id: 'res-1',
    bookingCode: 'GM-2026-1042',
    guestName: 'Nadya Kusuma',
    email: 'nadya.kusuma@email.com',
    whatsapp: '+62 812-3456-7890',
    roomId: 'garden-pool-villa',
    roomName: 'Garden Pool Villa',
    checkIn: '2026-12-24',
    checkOut: '2026-12-27',
    guests: 2,
    channel: 'Direct Website',
    status: 'Confirmed',
    paymentStatus: 'Paid',
    totalPrice: 9600000,
    airportPickup: true,
    notes: 'Honeymoon setup dengan bunga di kamar.',
  },
  {
    id: 'res-2',
    bookingCode: 'GM-2026-1043',
    guestName: 'Marcus Vance',
    email: 'marcus.v@example.com',
    whatsapp: '+61 412-908-112',
    roomId: 'two-bedroom-residence',
    roomName: 'Two-Bedroom Tropical Residence',
    checkIn: '2026-12-25',
    checkOut: '2026-12-29',
    guests: 4,
    channel: 'Airbnb',
    status: 'Checked-in',
    paymentStatus: 'Paid',
    totalPrice: 19200000,
    airportPickup: false,
  },
  {
    id: 'res-3',
    bookingCode: 'GM-2026-1044',
    guestName: 'Raka Pratama',
    email: 'raka.p@email.com',
    whatsapp: '+62 813-7788-9900',
    roomId: 'deluxe-canopy-suite',
    roomName: 'Deluxe Canopy Suite',
    checkIn: '2026-12-26',
    checkOut: '2026-12-28',
    guests: 2,
    channel: 'WhatsApp',
    status: 'Pending',
    paymentStatus: 'DP 50%',
    totalPrice: 3900000,
    airportPickup: false,
    notes: 'Permintaan early check-in pukul 12:30.',
  },
  {
    id: 'res-4',
    bookingCode: 'GM-2026-1045',
    guestName: 'Elena Rostova',
    email: 'elena.r@example.com',
    whatsapp: '+44 7700-900412',
    roomId: 'grand-estate-villa',
    roomName: 'Grand Gesing Estate',
    checkIn: '2026-12-28',
    checkOut: '2027-01-02',
    guests: 6,
    channel: 'Booking.com',
    status: 'Confirmed',
    paymentStatus: 'Unpaid',
    totalPrice: 37500000,
    airportPickup: true,
  },
];

export const INITIAL_OTA_FEEDS: OTACalendarFeed[] = [
  {
    id: 'feed-1',
    platform: 'Airbnb',
    roomName: 'Garden Pool Villa',
    icalUrl: 'https://www.airbnb.com/calendar/ical/90412831.ics?s=staydirect',
    lastSynced: '10 menit lalu',
    status: 'Synced',
  },
  {
    id: 'feed-2',
    platform: 'Booking.com',
    roomName: 'Grand Gesing Estate',
    icalUrl: 'https://admin.booking.com/hotel/hoteladmin/ical.html?t=gesing88',
    lastSynced: '12 menit lalu',
    status: 'Conflict',
    conflictNote: 'Tanggal 28–29 Des bertabrakan dengan blokir manual.',
  },
  {
    id: 'feed-3',
    platform: 'Airbnb',
    roomName: 'Two-Bedroom Tropical Residence',
    icalUrl: 'https://www.airbnb.com/calendar/ical/90412999.ics?s=staydirect',
    lastSynced: '10 menit lalu',
    status: 'Synced',
  },
];

export const INITIAL_SYNC_LOGS: OTASyncLog[] = [
  {
    id: 'log-1',
    timestamp: '23 Des 2026, 03:40',
    platform: 'Airbnb',
    roomName: 'Garden Pool Villa',
    eventsImported: 4,
    result: 'Success',
    message: '4 blokir kalender berhasil disinkronkan.',
  },
  {
    id: 'log-2',
    timestamp: '23 Des 2026, 03:38',
    platform: 'Booking.com',
    roomName: 'Grand Gesing Estate',
    eventsImported: 2,
    result: 'Conflict Detected',
    message: 'Overlap terdeteksi pada 28–29 Des 2026. Perlu tinjauan admin.',
  },
  {
    id: 'log-3',
    timestamp: '23 Des 2026, 03:35',
    platform: 'Airbnb',
    roomName: 'Two-Bedroom Tropical Residence',
    eventsImported: 3,
    result: 'Success',
    message: 'Kalender up-to-date tanpa konflik.',
  },
];
