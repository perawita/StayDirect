export interface Room {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: 'Suite' | 'Private Villa' | 'Residence';
  pricePerNight: number;
  capacity: number;
  beds: number;
  bedType: string;
  sizeSqm: number;
  featured: boolean;
  shortDescription: string;
  fullDescription: string;
  images: string[];
  amenities: string[];
  highlights: string[];
  checkInTime: string;
  checkOutTime: string;
}

export interface Facility {
  id: string;
  name: string;
  description: string;
  iconName:
    | 'Waves'
    | 'Wifi'
    | 'Wind'
    | 'Bath'
    | 'Car'
    | 'Utensils'
    | 'Trees'
    | 'Bell';
  category: string;
  hours?: string;
}

export type GalleryCategory =
  | 'All'
  | 'Exterior'
  | 'Interior'
  | 'Bedroom'
  | 'Pool'
  | 'Facilities';

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  imageUrl: string;
  caption: string;
  span?: 'tall' | 'wide' | 'normal';
}

export interface Testimonial {
  id: string;
  guestName: string;
  origin: string;
  rating: number;
  stayType: string;
  comment: string;
  date: string;
}

export interface FAQItem {
  id: string;
  category:
    | 'Reservasi'
    | 'Pembayaran'
    | 'Check-in dan Check-out'
    | 'Fasilitas'
    | 'Pembatalan'
    | 'Kebijakan menginap';
  question: string;
  answer: string;
}

export interface BookingDraft {
  checkIn: string;
  checkOut: string;
  guests: number;
  roomId: string;
  fullName: string;
  email: string;
  whatsapp: string;
  notes: string;
}

export interface ConfirmedBooking extends BookingDraft {
  bookingCode: string;
  createdAt: string;
  status: 'Confirmed (Simulated)';
  nights: number;
  roomPricePerNight: number;
  subtotal: number;
  serviceFee: number;
  tax: number;
  totalPrice: number;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}
