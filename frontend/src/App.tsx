import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ToastProvider } from './hooks/useToast';
import { BookingProvider } from './hooks/useBooking';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ScrollToTop } from './components/common/ScrollToTop';
import { WhatsAppFloatingButton } from './components/common/WhatsAppFloatingButton';
import { ScrollProgressBar } from './components/common/MotionPrimitives';
import { Preloader } from './components/common/Preloader';
import { HomePage } from './pages/HomePage';
import { AccommodationPage } from './pages/AccommodationPage';
import { RoomDetailPage } from './pages/RoomDetailPage';
import { BookingPage } from './pages/BookingPage';
import { GalleryPage } from './pages/GalleryPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { FAQPage } from './pages/FAQPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Routes location={location} key={location.pathname}>
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/*" element={<AdminDashboardPage />} />
      </Routes>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#292D2B]">
      <ScrollProgressBar />
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/accommodation" element={<AccommodationPage />} />
            <Route path="/accommodation/:slug" element={<RoomDetailPage />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
      <WhatsAppFloatingButton />
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <BookingProvider>
        <BrowserRouter>
          <Preloader />
          <ScrollToTop />
          <AppShell />
        </BrowserRouter>
      </BookingProvider>
    </ToastProvider>
  );
}

export default App;
