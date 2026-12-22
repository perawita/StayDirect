import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck2,
  BedDouble,
  RefreshCw,
  Calculator,
  Plus,
  Pencil,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Search,
  ExternalLink,
  LogOut,
  Lock,
  Copy,
  Trash2,
} from 'lucide-react';
import { formatCurrency } from '../../utils/format';
import {
  apiFetch,
  clearAuthSession,
  getAuthToken,
  getAuthUser,
  setAuthSession,
  type AuthUser,
} from '../../utils/api';
import { useToast } from '../../hooks/useToast';
import { Button } from '../../components/common/Button';
import { FormInput } from '../../components/common/FormInput';
import { DatePicker } from '../../components/common/DatePicker';
import { FormSelect, FormTextarea } from '../../components/common/FormControls';
import { AdminSideDrawer } from '../../components/admin/AdminSideDrawer';

type AdminTab = 'overview' | 'reservations' | 'rooms' | 'ota-sync';

interface ApiRoomType {
  id: number;
  name: string;
  base_price: string | number;
}

interface ApiRoom {
  id: number;
  room_type_id: number;
  room_number: string;
  floor: number;
  capacity: number;
  price_per_night: string | number;
  room_status: string;
  description?: string | null;
  room_type?: ApiRoomType;
}

interface ApiBooking {
  id: number;
  booking_code: string;
  guest_id: number;
  room_id: number;
  check_in_date: string;
  check_out_date: string;
  total_guests: number;
  total_amount: string | number;
  booking_status: string;
  payment_status: string;
  notes?: string | null;
  guest?: { id: number; name: string; email?: string; phone?: string };
  room?: ApiRoom;
}

interface ApiOtaFeed {
  id: number;
  room_id: number;
  platform: 'airbnb' | 'booking_com' | 'other_ical';
  name: string;
  ical_url: string;
  last_synced_at?: string | null;
  last_status: string;
  last_message?: string | null;
  room?: ApiRoom;
}

interface ApiSyncLog {
  id: number;
  platform: string;
  events_imported: number;
  conflicts_detected: number;
  status: string;
  message: string;
  created_at: string;
  room?: ApiRoom;
}

interface ApiExportUrl {
  room_id: number;
  room_number: string;
  room_type: string;
  export_url: string;
}

const STATUS_BADGE: Record<string, string> = {
  confirmed: 'bg-[#244A3C]/10 text-[#244A3C] border-[#244A3C]/20',
  checked_in: 'bg-sky-50 text-sky-700 border-sky-200',
  checked_out: 'bg-stone-100 text-stone-700 border-stone-200',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export const AdminDashboardPage: React.FC = () => {
  const { showToast } = useToast();
  const [authUser, setAuthUser] = useState<AuthUser | null>(() =>
    getAuthToken() ? getAuthUser() : null
  );
  const [loginEmail, setLoginEmail] = useState('admin@staydirect.test');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Live API Data
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [rooms, setRooms] = useState<ApiRoom[]>([]);
  const [roomTypes, setRoomTypes] = useState<ApiRoomType[]>([]);
  const [otaFeeds, setOtaFeeds] = useState<ApiOtaFeed[]>([]);
  const [syncLogs, setSyncLogs] = useState<ApiSyncLog[]>([]);
  const [exportUrls, setExportUrls] = useState<ApiExportUrl[]>([]);
  const [summaryData, setSummaryData] = useState<{
    total_revenue?: number;
    occupancy_rate?: number;
  }>({});

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // OTA Commission Savings Calculator
  const [otaBookingsMonth, setOtaBookingsMonth] = useState<number>(18);
  const [otaRevenueMonth, setOtaRevenueMonth] = useState<number>(54000000);
  const [otaCommissionPct, setOtaCommissionPct] = useState<number>(18);
  const [directBookingsMonth, setDirectBookingsMonth] = useState<number>(10);

  // Side Drawer: Reservation Add/Edit
  const [resDrawerOpen, setResDrawerOpen] = useState(false);
  const [editingBookingId, setEditingBookingId] = useState<number | null>(null);
  const [isSavingRes, setIsSavingRes] = useState(false);
  const [resForm, setResForm] = useState({
    guestName: '',
    email: '',
    whatsapp: '',
    roomId: '',
    checkIn: '2026-12-28',
    checkOut: '2026-12-30',
    guests: 2,
    notes: '',
  });

  // Side Drawer: Room Add/Edit
  const [roomDrawerOpen, setRoomDrawerOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<number | null>(null);
  const [isSavingRoom, setIsSavingRoom] = useState(false);
  const [roomForm, setRoomForm] = useState({
    roomTypeId: '',
    roomNumber: '',
    floor: 1,
    capacity: 2,
    pricePerNight: 500000,
    roomStatus: 'available',
    description: '',
  });

  // Side Drawer: Add OTA Feed
  const [feedDrawerOpen, setFeedDrawerOpen] = useState(false);
  const [isSavingFeed, setIsSavingFeed] = useState(false);
  const [feedForm, setFeedForm] = useState({
    roomId: '',
    platform: 'airbnb' as 'airbnb' | 'booking_com' | 'other_ical',
    name: '',
    icalUrl: '',
  });

  const loadAllData = useCallback(async () => {
    if (!getAuthToken()) return;
    setIsLoading(true);
    try {
      const [summaryRes, bookingsRes, roomsRes, typesRes, syncRes] = await Promise.all([
        apiFetch<{ data: { total_revenue?: number; occupancy_rate?: number } }>(
          '/dashboard/summary'
        ).catch(() => ({ data: {} })),
        apiFetch<{ data: { items: ApiBooking[] } }>('/bookings?per_page=50'),
        apiFetch<{ data: { items: ApiRoom[] } | ApiRoom[] }>('/rooms?per_page=50'),
        apiFetch<{ data: { items: ApiRoomType[] } | ApiRoomType[] }>('/room-types?per_page=50'),
        apiFetch<{
          data: {
            feeds: ApiOtaFeed[];
            logs: ApiSyncLog[];
            export_urls: ApiExportUrl[];
          };
        }>('/calendar-sync/overview').catch(() => ({
          data: { feeds: [], logs: [], export_urls: [] },
        })),
      ]);

      setSummaryData(summaryRes.data || {});
      setBookings(bookingsRes.data?.items || []);
      const roomList = Array.isArray(roomsRes.data)
        ? roomsRes.data
        : roomsRes.data?.items || [];
      setRooms(roomList);
      const typeList = Array.isArray(typesRes.data)
        ? typesRes.data
        : typesRes.data?.items || [];
      setRoomTypes(typeList);
      setOtaFeeds(syncRes.data?.feeds || []);
      setSyncLogs(syncRes.data?.logs || []);
      setExportUrls(syncRes.data?.export_urls || []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat data';
      if (!getAuthToken()) {
        setAuthUser(null);
      }
      showToast({ type: 'error', title: 'Gagal memuat data admin', message: msg });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authUser) {
      loadAllData();
    }
  }, [authUser, loadAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      const res = await apiFetch<{ data: { token: string; user: AuthUser } }>('/login', {
        method: 'POST',
        auth: false,
        body: { email: loginEmail, password: loginPassword },
      });
      setAuthSession(res.data.token, res.data.user);
      setAuthUser(res.data.user);
      showToast({ type: 'success', title: 'Login Berhasil', message: res.data.user.name });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Login Gagal',
        message: err instanceof Error ? err.message : 'Periksa email dan password.',
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    clearAuthSession();
    setAuthUser(null);
  };

  // Derived metrics
  const metrics = useMemo(() => {
    const active = bookings.filter((b) => b.booking_status !== 'cancelled');
    const computedRevenue = active.reduce(
      (sum, b) => sum + Number(b.total_amount || 0),
      0
    );
    const monthlyOtaFee = Math.round((otaRevenueMonth * otaCommissionPct) / 100);
    const yearlyOtaFee = monthlyOtaFee * 12;
    const potentialSavings = Math.round(yearlyOtaFee * 0.65);

    return {
      totalReservations: active.length,
      totalRevenue: summaryData.total_revenue ?? computedRevenue,
      occupancyRate: summaryData.occupancy_rate ?? 0,
      monthlyOtaFee,
      yearlyOtaFee,
      potentialSavings,
    };
  }, [bookings, summaryData, otaRevenueMonth, otaCommissionPct]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchStatus = statusFilter === 'ALL' || b.booking_status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        (b.guest?.name || '').toLowerCase().includes(q) ||
        b.booking_code.toLowerCase().includes(q) ||
        (b.room?.room_number || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [bookings, statusFilter, searchQuery]);

  // Handlers: Reservation Drawer
  const openAddReservation = () => {
    setEditingBookingId(null);
    setResForm({
      guestName: '',
      email: '',
      whatsapp: '',
      roomId: rooms[0] ? String(rooms[0].id) : '',
      checkIn: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      checkOut: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      guests: 2,
      notes: '',
    });
    setResDrawerOpen(true);
  };

  const openEditReservation = (b: ApiBooking) => {
    setEditingBookingId(b.id);
    setResForm({
      guestName: b.guest?.name || '',
      email: b.guest?.email || '',
      whatsapp: b.guest?.phone || '',
      roomId: String(b.room_id),
      checkIn: String(b.check_in_date).slice(0, 10),
      checkOut: String(b.check_out_date).slice(0, 10),
      guests: b.total_guests,
      notes: b.notes || '',
    });
    setResDrawerOpen(true);
  };

  const handleSaveReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingRes(true);
    try {
      if (editingBookingId) {
        await apiFetch(`/bookings/${editingBookingId}`, {
          method: 'PUT',
          body: {
            room_id: Number(resForm.roomId),
            check_in_date: resForm.checkIn,
            check_out_date: resForm.checkOut,
            total_guests: Number(resForm.guests),
            notes: resForm.notes || null,
          },
        });
        showToast({ type: 'success', title: 'Reservasi Diperbarui' });
      } else {
        const guestRes = await apiFetch<{ data: { id: number } }>('/guests', {
          method: 'POST',
          body: {
            name: resForm.guestName,
            phone: resForm.whatsapp,
            email: resForm.email || null,
          },
        });
        await apiFetch('/bookings', {
          method: 'POST',
          body: {
            guest_id: guestRes.data.id,
            room_id: Number(resForm.roomId),
            check_in_date: resForm.checkIn,
            check_out_date: resForm.checkOut,
            total_guests: Number(resForm.guests),
            notes: resForm.notes || null,
          },
        });
        showToast({
          type: 'success',
          title: 'Reservasi Dibuat',
          message: 'Otomatis tersinkron ke kalender properti.',
        });
      }
      setResDrawerOpen(false);
      await loadAllData();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menyimpan reservasi',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan.',
      });
    } finally {
      setIsSavingRes(false);
    }
  };

  // Handlers: Room Drawer
  const openAddRoom = () => {
    setEditingRoomId(null);
    setRoomForm({
      roomTypeId: roomTypes[0] ? String(roomTypes[0].id) : '',
      roomNumber: '',
      floor: 1,
      capacity: 2,
      pricePerNight: 500000,
      roomStatus: 'available',
      description: '',
    });
    setRoomDrawerOpen(true);
  };

  const openEditRoom = (r: ApiRoom) => {
    setEditingRoomId(r.id);
    setRoomForm({
      roomTypeId: String(r.room_type_id),
      roomNumber: r.room_number,
      floor: r.floor,
      capacity: r.capacity,
      pricePerNight: Number(r.price_per_night),
      roomStatus: r.room_status,
      description: r.description || '',
    });
    setRoomDrawerOpen(true);
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingRoom(true);
    try {
      const body = {
        room_type_id: Number(roomForm.roomTypeId),
        room_number: roomForm.roomNumber,
        floor: Number(roomForm.floor),
        capacity: Number(roomForm.capacity),
        price_per_night: Number(roomForm.pricePerNight),
        room_status: roomForm.roomStatus,
        description: roomForm.description || null,
      };
      if (editingRoomId) {
        await apiFetch(`/rooms/${editingRoomId}`, { method: 'PUT', body });
        showToast({ type: 'success', title: 'Kamar Diperbarui' });
      } else {
        await apiFetch('/rooms', { method: 'POST', body });
        showToast({ type: 'success', title: 'Kamar Ditambahkan' });
      }
      setRoomDrawerOpen(false);
      await loadAllData();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menyimpan kamar',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan.',
      });
    } finally {
      setIsSavingRoom(false);
    }
  };

  // Handlers: OTA Sync
  const handleManualSyncAll = async () => {
    setIsSyncing(true);
    try {
      const res = await apiFetch<{ message?: string }>('/calendar-sync/sync-all', {
        method: 'POST',
      });
      showToast({
        type: 'success',
        title: 'Sinkronisasi Selesai',
        message: res.message || 'Kalender OTA diperbarui.',
      });
      await loadAllData();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal sinkronisasi',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan.',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncSingleFeed = async (id: number) => {
    try {
      await apiFetch(`/calendar-sync/feeds/${id}/sync`, { method: 'POST' });
      showToast({ type: 'success', title: 'Feed OTA disinkronkan' });
      await loadAllData();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal sync feed',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan.',
      });
    }
  };

  const handleSaveFeed = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingFeed(true);
    try {
      await apiFetch('/calendar-sync/feeds', {
        method: 'POST',
        body: {
          room_id: Number(feedForm.roomId),
          platform: feedForm.platform,
          name: feedForm.name,
          ical_url: feedForm.icalUrl,
        },
      });
      setFeedDrawerOpen(false);
      showToast({ type: 'success', title: 'Feed OTA Ditambahkan' });
      await loadAllData();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menambah feed',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan.',
      });
    } finally {
      setIsSavingFeed(false);
    }
  };

  const handleDeleteFeed = async (id: number) => {
    try {
      await apiFetch(`/calendar-sync/feeds/${id}`, { method: 'DELETE' });
      showToast({ type: 'success', title: 'Feed OTA dihapus' });
      await loadAllData();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menghapus feed',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan.',
      });
    }
  };

  // Auth Gate Screen
  if (!authUser) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#D9CEBA] bg-white p-7 sm:p-8 shadow-lg space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#244A3C] text-[#C5A46D] font-serif font-semibold">
                SD
              </div>
              <div>
                <h1 className="font-serif text-xl font-semibold text-[#244A3C]">
                  StayDirect Admin
                </h1>
                <p className="text-xs text-[#777D77]">Masuk untuk terhubung ke Backend API</p>
              </div>
            </div>
            <Link
              to="/"
              className="text-xs font-semibold text-[#244A3C] hover:text-[#C5A46D]"
            >
              &larr; Portal
            </Link>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <FormInput
              label="Email Admin"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
            />
            <FormInput
              label="Password"
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />
            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={isLoggingIn}
              leftIcon={<Lock className="h-4 w-4 text-[#C5A46D]" />}
            >
              Masuk ke Dashboard
            </Button>
          </form>

          <div className="rounded-xl border border-[#E9E1D2] bg-[#FAF9F6] p-3.5 text-xs text-[#777D77]">
            <p className="font-semibold text-[#244A3C]">Akun Demo Backend:</p>
            <p className="mt-1">
              <code>admin@staydirect.test</code> / <code>password123</code>
            </p>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview & Revenue', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'reservations', label: 'Reservasi', icon: <CalendarCheck2 className="h-4 w-4" /> },
    { id: 'rooms', label: 'Kamar & Unit', icon: <BedDouble className="h-4 w-4" /> },
    { id: 'ota-sync', label: 'OTA Calendar Sync', icon: <RefreshCw className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#292D2B] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#E9E1D2] bg-white flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between lg:flex-col lg:items-stretch p-5 lg:p-6 gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#244A3C] text-[#C5A46D] font-serif font-semibold">
                SD
              </div>
              <div>
                <p className="font-serif text-lg font-semibold text-[#244A3C]">StayDirect</p>
                <p className="text-[11px] uppercase tracking-wider text-[#777D77]">
                  {authUser.name}
                </p>
              </div>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9CEBA] px-3.5 py-2 text-xs font-medium text-[#244A3C] hover:border-[#244A3C] transition-colors lg:justify-center"
            >
              <span>Website Portal</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <nav className="flex lg:flex-col overflow-x-auto px-4 pb-3 lg:px-4 lg:py-2 gap-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#244A3C] text-[#FAF9F6]'
                      : 'text-[#292D2B] hover:bg-[#E9E1D2]/40 hover:text-[#244A3C]'
                  }`}
                >
                  <span className={active ? 'text-[#C5A46D]' : 'text-[#777D77]'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-[#E9E1D2]">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={handleLogout}
            leftIcon={<LogOut className="h-4 w-4" />}
          >
            Keluar
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 sm:py-8 space-y-8 max-w-7xl">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E9E1D2] pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
              Terhubung ke Backend Laravel &bull; MySQL Live
            </p>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#244A3C]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              isLoading={isLoading}
              onClick={loadAllData}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh Data
            </Button>
            {activeTab === 'rooms' ? (
              <Button onClick={openAddRoom} leftIcon={<Plus className="h-4 w-4" />}>
                Tambah Kamar
              </Button>
            ) : activeTab === 'ota-sync' ? (
              <Button
                onClick={() => {
                  setFeedForm({
                    roomId: rooms[0] ? String(rooms[0].id) : '',
                    platform: 'airbnb',
                    name: '',
                    icalUrl: '',
                  });
                  setFeedDrawerOpen(true);
                }}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Tambah Feed OTA
              </Button>
            ) : (
              <Button onClick={openAddReservation} leftIcon={<Plus className="h-4 w-4" />}>
                Tambah Reservasi
              </Button>
            )}
          </div>
        </header>

        {/* Compact Metric Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E9E1D2] rounded-2xl border border-[#E9E1D2] bg-white">
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777D77]">
              Total Pendapatan
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#244A3C] tabular-nums">
              {formatCurrency(metrics.totalRevenue)}
            </p>
            <p className="mt-1 text-xs text-[#777D77]">
              {metrics.totalReservations} reservasi aktif
            </p>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777D77]">
              Total Kamar
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#244A3C] tabular-nums">
              {rooms.length} Unit
            </p>
            <p className="mt-1 text-xs text-[#244A3C] font-medium">
              {otaFeeds.length} feed OTA terhubung
            </p>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777D77]">
              Tingkat Okupansi
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#244A3C] tabular-nums">
              {metrics.occupancyRate}%
            </p>
            <p className="mt-1 text-xs text-[#777D77]">Data real-time database</p>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777D77]">
              Potensi Hemat / Thn
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#AD8D57] tabular-nums">
              {formatCurrency(metrics.potentialSavings)}
            </p>
            <p className="mt-1 text-xs text-[#777D77]">Estimasi penghematan OTA</p>
          </div>
        </section>

        {/* TAB 1: OVERVIEW & REVENUE */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-medium text-[#244A3C]">
                  Reservasi Terbaru (Database Live)
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('reservations')}
                  className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#244A3C] hover:text-[#C5A46D] cursor-pointer"
                >
                  <span>Kelola Semua</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#E9E1D2] bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E9E1D2] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-[#777D77]">
                    <tr>
                      <th className="px-4 py-3">Tamu &amp; Kode</th>
                      <th className="px-4 py-3">Kamar</th>
                      <th className="px-4 py-3">Tanggal</th>
                      <th className="px-4 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9E1D2]/70">
                    {bookings.slice(0, 6).map((b) => (
                      <tr key={b.id} className="hover:bg-[#FAF9F6]/80">
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-[#292D2B]">{b.guest?.name || '-'}</p>
                          <p className="text-xs text-[#777D77]">{b.booking_code}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#292D2B]">
                          Kamar {b.room?.room_number || b.room_id}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#777D77]">
                          {String(b.check_in_date).slice(0, 10)} &rarr;{' '}
                          {String(b.check_out_date).slice(0, 10)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                              STATUS_BADGE[b.booking_status] || 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {b.booking_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {bookings.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-xs text-[#777D77]">
                          Belum ada reservasi di database.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[#E9E1D2] bg-white p-6 space-y-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#244A3C] text-[#C5A46D]">
                  <Calculator className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-medium text-[#244A3C]">
                    Kalkulator Komisi OTA
                  </h2>
                  <p className="text-xs text-[#777D77]">
                    Hitung potensi pendapatan yang kembali ke properti Anda.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormInput
                  label="Booking OTA / Bln"
                  type="number"
                  min={0}
                  value={otaBookingsMonth}
                  onChange={(e) => setOtaBookingsMonth(Number(e.target.value) || 0)}
                />
                <FormInput
                  label="Booking Direct / Bln"
                  type="number"
                  min={0}
                  value={directBookingsMonth}
                  onChange={(e) => setDirectBookingsMonth(Number(e.target.value) || 0)}
                />
                <FormInput
                  label="Omzet OTA / Bln (Rp)"
                  type="number"
                  min={0}
                  step={500000}
                  value={otaRevenueMonth}
                  onChange={(e) => setOtaRevenueMonth(Number(e.target.value) || 0)}
                />
                <FormInput
                  label="Komisi OTA (%)"
                  type="number"
                  min={1}
                  max={40}
                  value={otaCommissionPct}
                  onChange={(e) => setOtaCommissionPct(Number(e.target.value) || 0)}
                />
              </div>

              <div className="divide-y divide-[#E9E1D2] rounded-xl border border-[#E9E1D2] bg-[#FAF9F6] text-sm">
                <div className="flex justify-between px-4 py-3">
                  <span className="text-[#777D77]">Biaya Komisi OTA / Bulan</span>
                  <span className="font-semibold text-[#292D2B]">
                    {formatCurrency(metrics.monthlyOtaFee)}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-3">
                  <span className="text-[#777D77]">Biaya Komisi OTA / Tahun</span>
                  <span className="font-semibold text-red-700">
                    {formatCurrency(metrics.yearlyOtaFee)}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-3 bg-[#244A3C] text-[#FAF9F6] rounded-b-xl">
                  <span className="text-[#E9E1D2]">Target Penghematan (65% Direct)</span>
                  <span className="font-serif text-lg font-semibold text-[#C5A46D]">
                    {formatCurrency(metrics.potentialSavings)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RESERVATIONS */}
        {activeTab === 'reservations' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777D77]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama tamu atau kode..."
                  className="w-full rounded-xl border border-[#D9CEBA] bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#244A3C] focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(['ALL', 'pending', 'confirmed', 'checked_in', 'cancelled'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        statusFilter === st
                          ? 'bg-[#244A3C] text-[#FAF9F6] border-[#244A3C]'
                          : 'bg-white text-[#292D2B] border-[#E9E1D2] hover:border-[#244A3C]'
                      }`}
                    >
                      {st === 'ALL' ? 'Semua Status' : st}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E9E1D2] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E9E1D2] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-[#777D77]">
                  <tr>
                    <th className="px-5 py-3.5">Kode &amp; Tamu</th>
                    <th className="px-5 py-3.5">Kamar</th>
                    <th className="px-5 py-3.5">Check-in / Out</th>
                    <th className="px-5 py-3.5">Total &amp; Bayar</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E1D2]/70">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FAF9F6]/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#244A3C]">{b.guest?.name || '-'}</p>
                        <p className="text-xs text-[#777D77]">{b.booking_code}</p>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        Kamar {b.room?.room_number || b.room_id}
                      </td>
                      <td className="px-5 py-4 text-xs text-[#777D77]">
                        {String(b.check_in_date).slice(0, 10)} &rarr;{' '}
                        {String(b.check_out_date).slice(0, 10)}
                      </td>
                      <td className="px-5 py-4 text-xs font-medium">
                        {formatCurrency(Number(b.total_amount || 0))}
                        <span className="block text-[11px] text-[#777D77]">
                          {b.payment_status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                            STATUS_BADGE[b.booking_status] || 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {b.booking_status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => openEditReservation(b)}
                          leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ROOMS & UNITS */}
        {activeTab === 'rooms' && (
          <div className="overflow-x-auto rounded-2xl border border-[#E9E1D2] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E9E1D2] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-[#777D77]">
                <tr>
                  <th className="px-5 py-3.5">Kamar</th>
                  <th className="px-5 py-3.5">Tipe</th>
                  <th className="px-5 py-3.5">Harga / Malam</th>
                  <th className="px-5 py-3.5">Kapasitas</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E1D2]/70">
                {rooms.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAF9F6]/70">
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#244A3C]">Kamar {r.room_number}</p>
                      <p className="text-xs text-[#777D77]">Lantai {r.floor}</p>
                    </td>
                    <td className="px-5 py-4 text-xs">{r.room_type?.name || '-'}</td>
                    <td className="px-5 py-4 font-medium">
                      {formatCurrency(Number(r.price_per_night))}
                    </td>
                    <td className="px-5 py-4 text-xs">{r.capacity} Tamu</td>
                    <td className="px-5 py-4">
                      <span className="inline-block rounded-full border border-[#E9E1D2] bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-medium text-[#244A3C]">
                        {r.room_status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openEditRoom(r)}
                        leftIcon={<Pencil className="h-3.5 w-3.5" />}
                      >
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: OTA CALENDAR SYNC */}
        {activeTab === 'ota-sync' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#E9E1D2] bg-white p-5">
              <div>
                <h2 className="font-serif text-lg font-medium text-[#244A3C]">
                  Sinkronisasi iCal (Airbnb &amp; Booking.com)
                </h2>
                <p className="text-xs text-[#777D77]">
                  Terhubung ke endpoint <code>/api/v1/calendar-sync</code> Laravel.
                </p>
              </div>
              <Button
                variant="accent"
                isLoading={isSyncing}
                onClick={handleManualSyncAll}
                leftIcon={<RefreshCw className="h-4 w-4" />}
              >
                Sync Semua Kalender
              </Button>
            </div>

            {/* Export iCal URLs List */}
            <div className="divide-y divide-[#E9E1D2] rounded-2xl border border-[#E9E1D2] bg-white">
              <div className="bg-[#FAF9F6] px-5 py-3 rounded-t-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#244A3C]">
                  URL Export Kalender StayDirect (.ics)
                </p>
              </div>
              {exportUrls.map((item) => (
                <div
                  key={item.room_id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#244A3C]">
                      Kamar {item.room_number} &bull; {item.room_type}
                    </p>
                    <p className="text-xs font-mono text-[#777D77] truncate">
                      {item.export_url}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      navigator.clipboard?.writeText(item.export_url);
                      showToast({ type: 'success', title: 'URL iCal disalin' });
                    }}
                    leftIcon={<Copy className="h-3.5 w-3.5" />}
                  >
                    Salin
                  </Button>
                </div>
              ))}
            </div>

            {/* Connected OTA Feeds List */}
            <div className="divide-y divide-[#E9E1D2] rounded-2xl border border-[#E9E1D2] bg-white">
              {otaFeeds.map((feed) => (
                <div
                  key={feed.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#244A3C]">
                        {feed.platform}
                      </span>
                      <span className="text-xs font-medium text-[#292D2B]">{feed.name}</span>
                      <span className="text-xs text-[#777D77]">
                        &bull; Kamar {feed.room?.room_number || feed.room_id}
                      </span>
                    </div>
                    <p className="text-xs text-[#777D77] font-mono break-all">
                      {feed.ical_url}
                    </p>
                    {feed.last_message && (
                      <p className="text-xs text-[#777D77]">{feed.last_message}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium ${
                        feed.last_status === 'synced'
                          ? 'border-[#244A3C]/20 bg-[#244A3C]/10 text-[#244A3C]'
                          : 'border-amber-300 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {feed.last_status === 'synced' ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {feed.last_status}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleSyncSingleFeed(feed.id)}
                      leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                    >
                      Sync
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDeleteFeed(feed.id)}
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
              ))}
              {otaFeeds.length === 0 && (
                <div className="p-6 text-center text-xs text-[#777D77]">
                  Belum ada feed OTA eksternal. Klik &ldquo;Tambah Feed OTA&rdquo; untuk menghubungkan.
                </div>
              )}
            </div>

            {/* Sync Logs Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#E9E1D2] bg-white">
              <div className="border-b border-[#E9E1D2] bg-[#FAF9F6] px-5 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#244A3C]">
                  Riwayat Log Sinkronisasi
                </p>
              </div>
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E9E1D2] text-[11px] font-semibold uppercase tracking-wider text-[#777D77]">
                  <tr>
                    <th className="px-5 py-3">Waktu</th>
                    <th className="px-5 py-3">Platform</th>
                    <th className="px-5 py-3">Event</th>
                    <th className="px-5 py-3">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E1D2]/70">
                  {syncLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-5 py-3 text-xs text-[#777D77]">
                        {String(log.created_at).slice(0, 16).replace('T', ' ')}
                      </td>
                      <td className="px-5 py-3 text-xs font-medium">{log.platform}</td>
                      <td className="px-5 py-3 text-xs">{log.events_imported}</td>
                      <td className="px-5 py-3 text-xs text-[#292D2B]">{log.message}</td>
                    </tr>
                  ))}
                  {syncLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-6 text-center text-xs text-[#777D77]">
                        Belum ada log sinkronisasi.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* SIDE DRAWER: TAMBAH / EDIT RESERVASI */}
      <AdminSideDrawer
        isOpen={resDrawerOpen}
        onClose={() => setResDrawerOpen(false)}
        title={editingBookingId ? 'Edit Reservasi' : 'Tambah Reservasi Baru'}
        subtitle="Perubahan langsung disimpan ke MySQL dan tersinkron ke kalender."
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setResDrawerOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="admin-reservation-form" isLoading={isSavingRes}>
              {editingBookingId ? 'Simpan Perubahan' : 'Buat Reservasi'}
            </Button>
          </div>
        }
      >
        <form
          id="admin-reservation-form"
          onSubmit={handleSaveReservation}
          className="space-y-5"
        >
          {!editingBookingId && (
            <>
              <FormInput
                label="Nama Lengkap Tamu"
                required
                value={resForm.guestName}
                onChange={(e) => setResForm({ ...resForm, guestName: e.target.value })}
                placeholder="Contoh: Nadya Kusuma"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  label="Email"
                  type="email"
                  value={resForm.email}
                  onChange={(e) => setResForm({ ...resForm, email: e.target.value })}
                  placeholder="tamu@email.com"
                />
                <FormInput
                  label="WhatsApp"
                  required
                  value={resForm.whatsapp}
                  onChange={(e) => setResForm({ ...resForm, whatsapp: e.target.value })}
                  placeholder="0812..."
                />
              </div>
            </>
          )}

          <FormSelect
            label="Kamar"
            value={resForm.roomId}
            onChange={(val) => setResForm({ ...resForm, roomId: val })}
            options={rooms.map((r) => ({
              value: String(r.id),
              label: `Kamar ${r.room_number} — ${r.room_type?.name || 'Unit'}`,
              hint: `${formatCurrency(Number(r.price_per_night))}/mlm`,
            }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DatePicker
              label="Check-in"
              value={resForm.checkIn}
              onChange={(val) => setResForm({ ...resForm, checkIn: val })}
            />
            <DatePicker
              label="Check-out"
              value={resForm.checkOut}
              min={resForm.checkIn}
              onChange={(val) => setResForm({ ...resForm, checkOut: val })}
            />
          </div>

          <FormInput
            label="Jumlah Tamu"
            type="number"
            min={1}
            value={resForm.guests}
            onChange={(e) => setResForm({ ...resForm, guests: Number(e.target.value) || 1 })}
          />

          <FormTextarea
            label="Catatan"
            rows={3}
            value={resForm.notes}
            onChange={(e) => setResForm({ ...resForm, notes: e.target.value })}
          />
        </form>
      </AdminSideDrawer>

      {/* SIDE DRAWER: TAMBAH / EDIT KAMAR */}
      <AdminSideDrawer
        isOpen={roomDrawerOpen}
        onClose={() => setRoomDrawerOpen(false)}
        title={editingRoomId ? 'Edit Kamar' : 'Tambah Kamar Baru'}
        subtitle="Data kamar tersimpan langsung ke database Laravel."
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setRoomDrawerOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="admin-room-form" isLoading={isSavingRoom}>
              {editingRoomId ? 'Simpan Kamar' : 'Tambah Kamar'}
            </Button>
          </div>
        }
      >
        <form id="admin-room-form" onSubmit={handleSaveRoom} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect
              label="Tipe Kamar"
              value={roomForm.roomTypeId}
              onChange={(val) => setRoomForm({ ...roomForm, roomTypeId: val })}
              options={roomTypes.map((t) => ({
                value: String(t.id),
                label: t.name,
              }))}
            />
            <FormInput
              label="Nomor Kamar"
              required
              value={roomForm.roomNumber}
              onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
              placeholder="Contoh: 302"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <FormInput
              label="Lantai"
              type="number"
              min={1}
              value={roomForm.floor}
              onChange={(e) => setRoomForm({ ...roomForm, floor: Number(e.target.value) || 1 })}
            />
            <FormInput
              label="Kapasitas"
              type="number"
              min={1}
              value={roomForm.capacity}
              onChange={(e) =>
                setRoomForm({ ...roomForm, capacity: Number(e.target.value) || 1 })
              }
            />
            <FormInput
              label="Tarif / Malam"
              type="number"
              min={0}
              step={50000}
              value={roomForm.pricePerNight}
              onChange={(e) =>
                setRoomForm({ ...roomForm, pricePerNight: Number(e.target.value) || 0 })
              }
            />
          </div>

          <FormSelect
            label="Status Kamar"
            value={roomForm.roomStatus}
            onChange={(val) => setRoomForm({ ...roomForm, roomStatus: val })}
            options={[
              { value: 'available', label: 'Available' },
              { value: 'occupied', label: 'Occupied' },
              { value: 'cleaning', label: 'Cleaning' },
              { value: 'maintenance', label: 'Maintenance' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />

          <FormTextarea
            label="Deskripsi"
            rows={3}
            value={roomForm.description}
            onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
          />
        </form>
      </AdminSideDrawer>

      {/* SIDE DRAWER: TAMBAH FEED OTA */}
      <AdminSideDrawer
        isOpen={feedDrawerOpen}
        onClose={() => setFeedDrawerOpen(false)}
        title="Tambah Feed Kalender OTA"
        subtitle="Hubungkan URL iCal (.ics) dari Airbnb atau Booking.com."
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setFeedDrawerOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="admin-feed-form" isLoading={isSavingFeed}>
              Simpan Feed
            </Button>
          </div>
        }
      >
        <form id="admin-feed-form" onSubmit={handleSaveFeed} className="space-y-5">
          <FormSelect
            label="Kamar"
            value={feedForm.roomId}
            onChange={(val) => setFeedForm({ ...feedForm, roomId: val })}
            options={rooms.map((r) => ({
              value: String(r.id),
              label: `Kamar ${r.room_number} — ${r.room_type?.name || 'Unit'}`,
            }))}
          />
          <FormSelect
            label="Platform OTA"
            value={feedForm.platform}
            onChange={(val) =>
              setFeedForm({
                ...feedForm,
                platform: val as 'airbnb' | 'booking_com' | 'other_ical',
              })
            }
            options={[
              { value: 'airbnb', label: 'Airbnb' },
              { value: 'booking_com', label: 'Booking.com' },
              { value: 'other_ical', label: 'iCal Lainnya' },
            ]}
          />
          <FormInput
            label="Nama Label"
            required
            value={feedForm.name}
            onChange={(e) => setFeedForm({ ...feedForm, name: e.target.value })}
            placeholder="Contoh: Airbnb Kamar 101"
          />
          <FormInput
            label="URL iCal (.ics)"
            type="url"
            required
            value={feedForm.icalUrl}
            onChange={(e) => setFeedForm({ ...feedForm, icalUrl: e.target.value })}
            placeholder="https://www.airbnb.com/calendar/ical/..."
          />
        </form>
      </AdminSideDrawer>
    </div>
  );
};
