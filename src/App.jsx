import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Wallet,
  Heart,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Sparkles,
  Trash2,
  Edit3,
  ArrowRight,
  Copy,
  ExternalLink,
  RotateCcw,
  MapPin,
  Coffee,
  Film,
  ShoppingBag,
  MoreHorizontal,
  X,
  Check,
  TrendingDown,
  TrendingUp,
  User,
  Users,
  Filter,
  Cloud,
  HardDrive,
  Printer,
  Image as ImageIcon,
  FileText,
  Receipt,
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';

// ============================================================================
// KONFIGURASI FIREBASE (Mendukung .env Vite & Konfigurasi Langsung)
// ============================================================================

const getEnvVar = (key) => {
  try {
    return (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) || '';
  } catch {
    return '';
  }
};

const FIREBASE_CONFIG = {
  apiKey: getEnvVar('VITE_FIREBASE_API_KEY') || '',
  authDomain: getEnvVar('VITE_FIREBASE_AUTH_DOMAIN') || '',
  projectId: getEnvVar('VITE_FIREBASE_PROJECT_ID') || '',
  storageBucket: getEnvVar('VITE_FIREBASE_STORAGE_BUCKET') || '',
  messagingSenderId: getEnvVar('VITE_FIREBASE_MESSAGING_SENDER_ID') || '',
  appId: getEnvVar('VITE_FIREBASE_APP_ID') || '',
};

let db = null;
try {
  if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId) {
    const firebaseApp = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
    db = getFirestore(firebaseApp);
  }
} catch (error) {
  console.warn('Inisialisasi Firebase dilewati, beralih ke mode penyimpanan lokal:', error);
}

// ============================================================================
// KONSTANTA & DATA AWAL (SEED DATA)
// ============================================================================

const WORKSPACE_ID = getEnvVar('VITE_WORKSPACE_ID') || 'couple-kitamain-rahasia-01';
const STORAGE_KEY = 'kitamain_app_state_v5';

const getCurrentMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const generateMonthsList = (startYear = 2026, endYear = 2028) => {
  const monthNames = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const list = [];
  for (let y = startYear; y <= endYear; y++) {
    for (let m = 1; m <= 12; m++) {
      list.push({
        value: `${y}-${String(m).padStart(2, '0')}`,
        label: `${monthNames[m - 1]} ${y}`,
      });
    }
  }
  return list;
};

const AVAILABLE_MONTHS = generateMonthsList(2026, 2028);

const WEEKS = [
  { id: 1, label: 'Minggu 1', rangeHint: 'Tgl 1 – 7' },
  { id: 2, label: 'Minggu 2', rangeHint: 'Tgl 8 – 14' },
  { id: 3, label: 'Minggu 3', rangeHint: 'Tgl 15 – 21' },
  { id: 4, label: 'Minggu 4', rangeHint: 'Tgl 22 – 28' },
  { id: 5, label: 'Minggu 5', rangeHint: 'Tgl 29 – Akhir Bulan' },
];

const CATEGORIES = [
  { id: 'Wisata', label: 'Wisata', icon: MapPin, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { id: 'Staycation', label: 'Staycation', icon: Sparkles, color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  { id: 'Kuliner', label: 'Kuliner', icon: Coffee, color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { id: 'Hiburan', label: 'Hiburan', icon: Film, color: 'bg-purple-100 text-purple-700 border-purple-200' },
  { id: 'Belanja', label: 'Belanja', icon: ShoppingBag, color: 'bg-pink-100 text-pink-700 border-pink-200' },
  { id: 'Lainnya', label: 'Lainnya', icon: MoreHorizontal, color: 'bg-slate-100 text-slate-700 border-slate-200' },
];

const PRIORITIES = [
  { id: 'Tinggi', label: 'Prioritas Tinggi', color: 'bg-rose-100 text-rose-700 border-rose-200' },
  { id: 'Sedang', label: 'Prioritas Sedang', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { id: 'Santai', label: 'Santai / Kapan-kapan', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
];

const INITIAL_STATE = {
  selectedMonth: getCurrentMonthKey(),
  budgets: {
    '2026-10': 1500000,
    '2026-11': 1500000,
    '2026-12': 2000000,
    '2027-01': 1500000,
  },
  plans: [
    // Data Oktober 2026 (untuk fitur Salin Bulan Lalu)
    {
      id: 'plan-oct-1',
      monthYear: '2026-10',
      weekNumber: 2,
      title: 'Belanja Bulanan & Jajan Es Krim',
      category: 'Belanja',
      estimatedCost: 250000,
      plannedDate: '2026-10-10',
      plannedTime: '10:00',
      status: 'completed',
      notes: 'Stok camilan rumah',
      isSpontaneous: false,
    },
    {
      id: 'plan-oct-2',
      monthYear: '2026-10',
      weekNumber: 4,
      title: 'Movie Date Akhir Pekan',
      category: 'Hiburan',
      estimatedCost: 160000,
      plannedDate: '2026-10-24',
      plannedTime: '19:30',
      status: 'completed',
      notes: 'Tiket + Popcorn Caramel',
      isSpontaneous: false,
    },
    // Data November 2026 (Bulan Berjalan)
    {
      id: 'plan-nov-1',
      monthYear: '2026-11',
      weekNumber: 2,
      title: 'Ngopi Sore & Beli Buku',
      category: 'Kuliner',
      estimatedCost: 150000,
      plannedDate: '2026-11-08',
      plannedTime: '16:00',
      status: 'completed',
      notes: 'Kopi susu gula aren + 1 novel istri',
      isSpontaneous: false,
    },
    {
      id: 'plan-nov-2',
      monthYear: '2026-11',
      weekNumber: 4,
      title: 'Nonton Bioskop Weekend',
      category: 'Hiburan',
      estimatedCost: 180000,
      plannedDate: '2026-11-28',
      plannedTime: '19:00',
      status: 'planned',
      notes: 'Nonton film baru + makan ringan',
      isSpontaneous: false,
    },
    {
      id: 'plan-nov-3',
      monthYear: '2026-11',
      weekNumber: 5,
      title: 'Dinner Anniversary',
      category: 'Kuliner',
      estimatedCost: 450000,
      plannedDate: '2026-11-30',
      plannedTime: '19:30',
      status: 'planned',
      notes: 'Reservasi meja dekat jendela',
      isSpontaneous: false,
    },
  ],
  expenses: [
    {
      id: 'exp-nov-1',
      planId: 'plan-nov-1',
      monthYear: '2026-11',
      weekNumber: 2,
      title: 'Ngopi Sore & Beli Buku',
      category: 'Kuliner',
      estimatedCost: 150000,
      actualCost: 135000,
      actualDate: '2026-11-08',
      paidBy: 'Rekening Bersama',
      notes: 'Dapat promo bundling kopi & croissant',
      isSpontaneous: false,
    },
  ],
  wishlists: [
    {
      id: 'wish-1',
      title: 'Kafe Rooftop Senja',
      category: 'Kuliner',
      estimatedCost: 200000,
      priority: 'Tinggi',
      referenceLink: 'https://maps.google.com',
      notes: 'Datang jam 16.30 biar dapat spot sunset terbaik',
      isScheduled: false,
    },
    {
      id: 'wish-2',
      title: 'Staycation Vila Pegunungan',
      category: 'Staycation',
      estimatedCost: 950000,
      priority: 'Sedang',
      referenceLink: 'https://instagram.com',
      notes: 'Tunggu promo weekday atau akhir tahun',
      isScheduled: false,
    },
    {
      id: 'wish-3',
      title: 'Piknik Sore di Kebun Raya',
      category: 'Wisata',
      estimatedCost: 85000,
      priority: 'Santai',
      referenceLink: '',
      notes: 'Bawa bekal buah & tikar sendiri',
      isScheduled: false,
    },
  ],
  husbandExpenses: [
    {
      id: 'hexp-1',
      monthYear: '2026-11',
      title: 'Kopi Pagi & Sarapan Kantor',
      category: 'Makan & Minum',
      amount: 35000,
      date: '2026-11-30',
      notes: '',
    },
    {
      id: 'hexp-2',
      monthYear: '2026-11',
      title: 'Isi Pertalite Motor',
      category: 'Transportasi',
      amount: 40000,
      date: '2026-11-29',
      notes: '',
    },
  ],
  husbandIncomes: [
    {
      id: 'hinc-1',
      monthYear: '2026-11',
      title: 'Uang Saku / Jatah Bulanan',
      amount: 1500000,
      date: '2026-11-01',
    },
  ],
};

const HUSBAND_CATEGORIES = [
  'Makan & Minum',
  'Transportasi',
  'Nafkah Istri',
  'Tabungan',
  'Lainnya',
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

const formatThousandsInput = (rawValue) => {
  const digits = String(rawValue ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const parseDigitsToNumber = (formattedValue) => {
  const digits = String(formattedValue ?? '').replace(/\D/g, '');
  return digits ? Number(digits) : 0;
};

const formatDateShort = (dateStr) => {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr + 'T00:00:00');
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
    }).format(date);
  } catch {
    return dateStr;
  }
};

const formatDayDateFull = (dateStr) => {
  if (!dateStr) return 'Tentatif';
  try {
    const date = new Date(dateStr + 'T00:00:00');
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
};

const getPreviousMonthKey = (currentMonthKey) => {
  const [year, month] = currentMonthKey.split('-').map(Number);
  if (month === 1) {
    return `${year - 1}-12`;
  }
  return `${year}-${String(month - 1).padStart(2, '0')}`;
};

const getWeekFromDateString = (dateStr) => {
  if (!dateStr) return 4;
  const day = Number(dateStr.split('-')[2]);
  if (!day || isNaN(day)) return 1;
  return Math.min(5, Math.ceil(day / 7));
};

const sortPlansChronologically = (plansList) => {
  return [...plansList].sort((a, b) => {
    const dateA = a.plannedDate || '9999-12-31';
    const dateB = b.plannedDate || '9999-12-31';
    if (dateA !== dateB) return dateA.localeCompare(dateB);

    const timeA = a.plannedTime || '99:99';
    const timeB = b.plannedTime || '99:99';
    if (timeA !== timeB) return timeA.localeCompare(timeB);

    return (a.createdAt || 0) - (b.createdAt || 0);
  });
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const isFirebaseReady = Boolean(db);

  const [appState, setAppState] = useState(() => {
    const activeMonthKey = getCurrentMonthKey();
    if (isFirebaseReady) {
      return {
        selectedMonth: activeMonthKey,
        budgets: { [activeMonthKey]: 1500000 },
        plans: [],
        expenses: [],
        wishlists: [],
        husbandExpenses: [],
        husbandIncomes: [],
      };
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_STATE,
          ...parsed,
          selectedMonth: activeMonthKey,
          husbandExpenses: parsed.husbandExpenses || INITIAL_STATE.husbandExpenses,
          husbandIncomes: parsed.husbandIncomes || INITIAL_STATE.husbandIncomes,
        };
      }
    } catch (e) {
      console.error('Gagal memuat data dari localStorage:', e);
    }
    return { ...INITIAL_STATE, selectedMonth: activeMonthKey };
  });

  const [isSyncing, setIsSyncing] = useState(isFirebaseReady);

  const [activeTab, setActiveTab] = useState('plans');
  const [toast, setToast] = useState(null);

  // Modal Edit Budget
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');

  // Modal Tambah / Edit Rencana Rutin
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [newPlanForm, setNewPlanForm] = useState({
    weekNumber: 1,
    title: '',
    category: 'Wisata',
    estimatedCost: '',
    plannedDate: '',
    plannedTime: '',
    notes: '',
  });

  // Modal Realisasi / Edit Pengeluaran Riil
  const [realizeModal, setRealizeModal] = useState({
    isOpen: false,
    editingExpenseId: null,
    isSpontaneous: false,
    planId: null,
    weekNumber: 4,
    title: '',
    category: 'Wisata',
    estimatedCost: 0,
    actualCost: '',
    actualDate: '2026-11-23',
    paidBy: 'Rekening Bersama',
    notes: '',
  });

  // Modal Tambah Wishlist
  const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
  const [newWishlistForm, setNewWishlistForm] = useState({
    title: '',
    category: 'Wisata',
    estimatedCost: '',
    priority: 'Tinggi',
    referenceLink: '',
    notes: '',
  });

  // Modal Promosi Wishlist -> Pilih Minggu Rencana
  const [promoteModal, setPromoteModal] = useState({
    isOpen: false,
    wish: null,
    weekNumber: 1,
  });

  // Filter Wishlist ('all' | 'affordable')
  const [wishlistFilter, setWishlistFilter] = useState('all');

  // Form Cepat Pengeluaran & Pendapatan Harian Suami
  const [husbandTxType, setHusbandTxType] = useState('expense'); // 'expense' | 'income'
  const [husbandForm, setHusbandForm] = useState({
    title: '',
    amount: '',
    category: 'Makan & Minum',
    date: new Date().toISOString().split('T')[0],
  });

  // Modal Edit Catatan Harian Suami
  const [editHusbandModal, setEditHusbandModal] = useState({
    isOpen: false,
    id: null,
    txType: 'expense',
    title: '',
    amount: '',
    category: 'Makan & Minum',
    date: '',
  });

  // Modal Cetak Laporan Debet & Kredit Bulanan Suami
  const [isHusbandPrintModalOpen, setIsHusbandPrintModalOpen] = useState(false);
  const [isExportingHusbandImg, setIsExportingHusbandImg] = useState(false);
  // Modal Cetak Jadwal Mingguan (Image PNG & Itinerary Teks WA)
  const [exportModal, setExportModal] = useState({
    isOpen: false,
    week: null,
  });
  const [exportFormat, setExportFormat] = useState('image'); // 'image' | 'itinerary'
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState(null);
  const [copiedItinerary, setCopiedItinerary] = useState(false);

  // Custom Confirmation Dialog
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Hapus',
    isDanger: true,
    onConfirm: null,
  });

  // Sinkronisasi Real-Time ke Firebase Firestore (Tanpa Login)
  useEffect(() => {
    if (!isFirebaseReady) return;

    setIsSyncing(true);
    const workspaceRef = doc(db, 'workspaces', WORKSPACE_ID);

    const unsubBudgets = onSnapshot(
      collection(workspaceRef, 'budgets'),
      (snapshot) => {
        const budgetsMap = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          budgetsMap[docSnap.id] = Number(data.limitAmount) || 0;
        });
        setAppState((prev) => ({
          ...prev,
          budgets: { ...prev.budgets, ...budgetsMap },
        }));
        setIsSyncing(false);
      },
      (err) => {
        console.error('Error listener budgets:', err);
        setIsSyncing(false);
      }
    );

    const unsubPlans = onSnapshot(
      collection(workspaceRef, 'plans'),
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAppState((prev) => ({ ...prev, plans: items }));
      },
      (err) => console.error('Error listener plans:', err)
    );

    const unsubExpenses = onSnapshot(
      collection(workspaceRef, 'expenses'),
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAppState((prev) => ({ ...prev, expenses: items }));
      },
      (err) => console.error('Error listener expenses:', err)
    );

    const unsubWishlists = onSnapshot(
      collection(workspaceRef, 'wishlists'),
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAppState((prev) => ({ ...prev, wishlists: items }));
      },
      (err) => console.error('Error listener wishlists:', err)
    );

    const unsubHusbandExpenses = onSnapshot(
      collection(workspaceRef, 'husbandExpenses'),
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAppState((prev) => ({ ...prev, husbandExpenses: items }));
      },
      (err) => console.error('Error listener husbandExpenses:', err)
    );

    const unsubHusbandIncomes = onSnapshot(
      collection(workspaceRef, 'husbandIncomes'),
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAppState((prev) => ({ ...prev, husbandIncomes: items }));
      },
      (err) => console.error('Error listener husbandIncomes:', err)
    );

    return () => {
      unsubBudgets();
      unsubPlans();
      unsubExpenses();
      unsubWishlists();
      unsubHusbandExpenses();
      unsubHusbandIncomes();
    };
  }, [isFirebaseReady]);

  // Fallback penyimpanan localStorage jika Firebase belum dikonfigurasi
  useEffect(() => {
    if (isFirebaseReady) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) {
      console.error('Gagal menyimpan data ke localStorage:', e);
    }
  }, [appState, isFirebaseReady]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  // ==========================================================================
  // KALKULASI BUDGET & DATA BULAN BERJALAN
  // ==========================================================================

  const currentMonth = appState.selectedMonth;
  const monthlyBudget = appState.budgets[currentMonth] ?? 1500000;

  const monthlyPlans = useMemo(
    () => appState.plans.filter((p) => p.monthYear === currentMonth),
    [appState.plans, currentMonth]
  );

  const monthlyExpenses = useMemo(
    () => appState.expenses.filter((e) => e.monthYear === currentMonth),
    [appState.expenses, currentMonth]
  );

  const monthlyHusbandExpenses = useMemo(
    () => (appState.husbandExpenses || []).filter((e) => e.monthYear === currentMonth),
    [appState.husbandExpenses, currentMonth]
  );

  const monthlyHusbandIncomes = useMemo(
    () => (appState.husbandIncomes || []).filter((i) => i.monthYear === currentMonth),
    [appState.husbandIncomes, currentMonth]
  );

  const totalHusbandIncome = useMemo(
    () => monthlyHusbandIncomes.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [monthlyHusbandIncomes]
  );

  const totalHusbandExpense = useMemo(
    () => monthlyHusbandExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [monthlyHusbandExpenses]
  );

  const husbandBalance = totalHusbandIncome - totalHusbandExpense;

  const husbandLedgerEntries = useMemo(() => {
    const debits = monthlyHusbandIncomes.map((inc) => ({
      ...inc,
      txType: 'debit',
    }));
    const credits = monthlyHusbandExpenses.map((exp) => ({
      ...exp,
      txType: 'credit',
    }));
    return [...debits, ...credits].sort((a, b) => {
      const dateA = a.date || '9999-12-31';
      const dateB = b.date || '9999-12-31';
      if (dateA !== dateB) return dateA.localeCompare(dateB);
      return (a.createdAt || 0) - (b.createdAt || 0);
    });
  }, [monthlyHusbandIncomes, monthlyHusbandExpenses]);

  const totalEstimatedPlan = useMemo(
    () => monthlyPlans.reduce((sum, item) => sum + (Number(item.estimatedCost) || 0), 0),
    [monthlyPlans]
  );

  const totalActualExpense = useMemo(
    () => monthlyExpenses.reduce((sum, item) => sum + (Number(item.actualCost) || 0), 0),
    [monthlyExpenses]
  );

  const remainingSafeBudget = monthlyBudget - totalActualExpense;
  const remainingPlanBudget = monthlyBudget - totalEstimatedPlan;
  const usagePercentage = monthlyBudget > 0 ? Math.round((totalActualExpense / monthlyBudget) * 100) : 0;
  const planUsagePercentage = monthlyBudget > 0 ? Math.round((totalEstimatedPlan / monthlyBudget) * 100) : 0;
  const isPlanOverBudget = totalEstimatedPlan > monthlyBudget;

  const budgetStatus = useMemo(() => {
    if (usagePercentage >= 100) {
      return {
        label: 'Overbudget!',
        barColor: 'bg-rose-500',
        badgeBg: 'bg-rose-100 text-rose-700 border-rose-200',
      };
    }
    if (usagePercentage >= 75) {
      return {
        label: 'Waspada',
        barColor: 'bg-amber-500',
        badgeBg: 'bg-amber-100 text-amber-700 border-amber-200',
      };
    }
    return {
      label: 'Aman',
      barColor: 'bg-emerald-500',
      badgeBg: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    };
  }, [usagePercentage]);

  const displayedWishlists = useMemo(() => {
    if (wishlistFilter === 'affordable') {
      return appState.wishlists.filter((w) => (Number(w.estimatedCost) || 0) <= Math.max(0, remainingSafeBudget));
    }
    return appState.wishlists;
  }, [appState.wishlists, wishlistFilter, remainingSafeBudget]);

  const expenseCategorySummary = useMemo(() => {
    if (totalActualExpense <= 0) return [];
    const grouped = {};
    monthlyExpenses.forEach((exp) => {
      const cat = exp.category || 'Lainnya';
      grouped[cat] = (grouped[cat] || 0) + (Number(exp.actualCost) || 0);
    });
    return Object.entries(grouped)
      .map(([category, total]) => ({
        category,
        total,
        percent: Math.round((total / totalActualExpense) * 100),
      }))
      .sort((a, b) => b.total - a.total);
  }, [monthlyExpenses, totalActualExpense]);

  const husbandCategorySummary = useMemo(() => {
    if (totalHusbandExpense <= 0) return [];
    const grouped = {};
    monthlyHusbandExpenses.forEach((exp) => {
      const cat = exp.category || 'Lainnya';
      grouped[cat] = (grouped[cat] || 0) + (Number(exp.amount) || 0);
    });
    return Object.entries(grouped)
      .map(([category, total]) => ({
        category,
        total,
        percent: Math.round((total / totalHusbandExpense) * 100),
      }))
      .sort((a, b) => b.total - a.total);
  }, [monthlyHusbandExpenses, totalHusbandExpense]);

  // ==========================================================================
  // HANDLERS: MENU 4 - PENGELUARAN & PENDAPATAN HARIAN SUAMI
  // ==========================================================================

  const handleAddHusbandTransaction = async (e) => {
    e.preventDefault();
    const parsedAmount = parseDigitsToNumber(husbandForm.amount);
    if (!husbandForm.title.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;

    const isIncome = husbandTxType === 'income';
    const basePayload = {
      monthYear: currentMonth,
      title: husbandForm.title.trim(),
      amount: parsedAmount,
      date: husbandForm.date || new Date().toISOString().split('T')[0],
      createdAt: Date.now(),
    };

    if (isIncome) {
      if (isFirebaseReady) {
        try {
          await addDoc(collection(db, 'workspaces', WORKSPACE_ID, 'husbandIncomes'), basePayload);
          setHusbandForm((prev) => ({ ...prev, title: '', amount: '' }));
          showToast('Pendapatan (Debet) suami dicatat!');
        } catch (err) {
          console.error('Gagal menyimpan pendapatan suami:', err);
          showToast('Gagal menyimpan pendapatan.', 'warning');
        }
        return;
      }

      const newInc = { id: `hinc-${Date.now()}`, ...basePayload };
      setAppState((prev) => ({
        ...prev,
        husbandIncomes: [newInc, ...(prev.husbandIncomes || [])],
      }));
      setHusbandForm((prev) => ({ ...prev, title: '', amount: '' }));
      showToast('Pendapatan (Debet) suami dicatat!');
      return;
    }

    const expensePayload = {
      ...basePayload,
      category: husbandForm.category,
    };

    if (isFirebaseReady) {
      try {
        await addDoc(collection(db, 'workspaces', WORKSPACE_ID, 'husbandExpenses'), expensePayload);
        setHusbandForm((prev) => ({ ...prev, title: '', amount: '' }));
        showToast('Pengeluaran (Kredit) suami dicatat!');
      } catch (err) {
        console.error('Gagal menyimpan pengeluaran harian suami:', err);
        showToast('Gagal menyimpan pengeluaran harian.', 'warning');
      }
      return;
    }

    const newEntry = {
      id: `hexp-${Date.now()}`,
      ...expensePayload,
    };

    setAppState((prev) => ({
      ...prev,
      husbandExpenses: [newEntry, ...(prev.husbandExpenses || [])],
    }));
    setHusbandForm((prev) => ({ ...prev, title: '', amount: '' }));
    showToast('Pengeluaran (Kredit) suami dicatat!');
  };

  const openEditHusbandModal = (item) => {
    setEditHusbandModal({
      isOpen: true,
      id: item.id,
      txType: item.txType,
      title: item.title,
      amount: formatThousandsInput(item.amount),
      category: item.category || 'Makan & Minum',
      date: item.date || new Date().toISOString().split('T')[0],
    });
  };

  const handleSaveEditHusbandTransaction = async (e) => {
    e.preventDefault();
    const parsedAmount = parseDigitsToNumber(editHusbandModal.amount);
    if (!editHusbandModal.title.trim() || parsedAmount <= 0) return;

    const isDebit = editHusbandModal.txType === 'debit';
    const updatedFields = isDebit
      ? {
          title: editHusbandModal.title.trim(),
          amount: parsedAmount,
          date: editHusbandModal.date,
        }
      : {
          title: editHusbandModal.title.trim(),
          amount: parsedAmount,
          category: editHusbandModal.category,
          date: editHusbandModal.date,
        };

    if (isFirebaseReady) {
      try {
        const colName = isDebit ? 'husbandIncomes' : 'husbandExpenses';
        await updateDoc(doc(db, 'workspaces', WORKSPACE_ID, colName, editHusbandModal.id), updatedFields);
        setEditHusbandModal((prev) => ({ ...prev, isOpen: false }));
        showToast('Catatan suami berhasil diperbarui!');
      } catch (err) {
        console.error('Gagal mengedit catatan suami:', err);
        showToast('Gagal mengedit catatan.', 'warning');
      }
      return;
    }

    if (isDebit) {
      setAppState((prev) => ({
        ...prev,
        husbandIncomes: (prev.husbandIncomes || []).map((x) =>
          x.id === editHusbandModal.id ? { ...x, ...updatedFields } : x
        ),
      }));
    } else {
      setAppState((prev) => ({
        ...prev,
        husbandExpenses: (prev.husbandExpenses || []).map((x) =>
          x.id === editHusbandModal.id ? { ...x, ...updatedFields } : x
        ),
      }));
    }
    setEditHusbandModal((prev) => ({ ...prev, isOpen: false }));
    showToast('Catatan suami berhasil diperbarui!');
  };

  const handleCarryOverHusbandBalance = async () => {
    const prevMonthKey = getPreviousMonthKey(currentMonth);
    const prevMonthLabel =
      AVAILABLE_MONTHS.find((m) => m.value === prevMonthKey)?.label || prevMonthKey;

    const prevIncomes = (appState.husbandIncomes || [])
      .filter((i) => i.monthYear === prevMonthKey)
      .reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
    const prevExpenses = (appState.husbandExpenses || [])
      .filter((e) => e.monthYear === prevMonthKey)
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const prevSurplus = prevIncomes - prevExpenses;

    if (prevSurplus <= 0) {
      showToast(`Tidak ada sisa saldo positif dari ${prevMonthLabel}.`, 'warning');
      return;
    }

    const carryPayload = {
      monthYear: currentMonth,
      title: `Sisa Saldo ${prevMonthLabel}`,
      amount: prevSurplus,
      date: `${currentMonth}-01`,
      createdAt: Date.now(),
    };

    if (isFirebaseReady) {
      try {
        await addDoc(collection(db, 'workspaces', WORKSPACE_ID, 'husbandIncomes'), carryPayload);
        showToast(`Sisa saldo ${formatRupiah(prevSurplus)} berhasil dibawa ke bulan ini!`);
      } catch (err) {
        console.error('Gagal membawa sisa saldo:', err);
        showToast('Gagal membawa sisa saldo.', 'warning');
      }
      return;
    }

    setAppState((prev) => ({
      ...prev,
      husbandIncomes: [{ id: `hinc-carry-${Date.now()}`, ...carryPayload }, ...(prev.husbandIncomes || [])],
    }));
    showToast(`Sisa saldo ${formatRupiah(prevSurplus)} berhasil dibawa ke bulan ini!`);
  };

  const handleDeleteHusbandTransaction = (item) => {
    const isDebit = item.txType === 'debit';
    setConfirmDialog({
      isOpen: true,
      title: isDebit ? 'Hapus Catatan Pendapatan?' : 'Hapus Catatan Pengeluaran?',
      message: `Yakin ingin menghapus "${item.title}" (${formatRupiah(item.amount)})?`,
      confirmText: 'Hapus',
      isDanger: true,
      onConfirm: async () => {
        if (isFirebaseReady) {
          try {
            const colName = isDebit ? 'husbandIncomes' : 'husbandExpenses';
            await deleteDoc(doc(db, 'workspaces', WORKSPACE_ID, colName, item.id));
            setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            showToast('Catatan berhasil dihapus.');
          } catch (err) {
            console.error('Gagal menghapus catatan suami:', err);
            showToast('Gagal menghapus catatan.', 'warning');
          }
          return;
        }

        if (isDebit) {
          setAppState((prev) => ({
            ...prev,
            husbandIncomes: (prev.husbandIncomes || []).filter((x) => x.id !== item.id),
          }));
        } else {
          setAppState((prev) => ({
            ...prev,
            husbandExpenses: (prev.husbandExpenses || []).filter((x) => x.id !== item.id),
          }));
        }
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        showToast('Catatan berhasil dihapus.');
      },
    });
  };

  const handleDownloadHusbandLedgerImage = async () => {
    setIsExportingHusbandImg(true);
    try {
      const monthLabel =
        AVAILABLE_MONTHS.find((m) => m.value === currentMonth)?.label || currentMonth;

      const scale = 2;
      const width = 840;
      const rowHeight = 52;
      const headerHeight = 165;
      const tableHeaderHeight = 44;
      const footerHeight = 115;
      const bodyRowsCount = Math.max(1, husbandLedgerEntries.length);
      const height = headerHeight + tableHeaderHeight + bodyRowsCount * rowHeight + footerHeight;

      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(0, 0, width, height);

      // Card
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(24, 24, width - 48, height - 48, 24);
      } else {
        ctx.rect(24, 24, width - 48, height - 48);
      }
      ctx.fill();
      ctx.stroke();

      // Header Banner
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(24, 24, width - 48, 108, [24, 24, 0, 0]);
      } else {
        ctx.rect(24, 24, width - 48, 108);
      }
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 23px sans-serif';
      ctx.fillText('Laporan Debet & Kredit Harian Suami', 52, 68);

      ctx.fillStyle = '#e0f2fe';
      ctx.font = '14px sans-serif';
      ctx.fillText(`Periode: ${monthLabel} • KitaMain Personal Ledger`, 52, 96);

      // Table Header
      const tableTop = 152;
      const colX = {
        date: 48,
        desc: 165,
        debit: 470,
        credit: 635,
      };

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(40, tableTop, width - 80, tableHeaderHeight);

      ctx.fillStyle = '#475569';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('TANGGAL', colX.date, tableTop + 27);
      ctx.fillText('KETERANGAN / KATEGORI', colX.desc, tableTop + 27);
      ctx.fillText('DEBET (MASUK)', colX.debit, tableTop + 27);
      ctx.fillText('KREDIT (KELUAR)', colX.credit, tableTop + 27);

      if (husbandLedgerEntries.length === 0) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'italic 13px sans-serif';
        ctx.fillText(
          `Belum ada catatan debet / kredit pada ${monthLabel}.`,
          48,
          tableTop + tableHeaderHeight + 34
        );
      } else {
        husbandLedgerEntries.forEach((entry, idx) => {
          const y = tableTop + tableHeaderHeight + idx * rowHeight;

          ctx.strokeStyle = '#f1f5f9';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(40, y + rowHeight);
          ctx.lineTo(width - 40, y + rowHeight);
          ctx.stroke();

          ctx.fillStyle = '#475569';
          ctx.font = '600 12px sans-serif';
          ctx.fillText(formatDateShort(entry.date), colX.date, y + 31);

          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 13px sans-serif';
          const titleStr =
            entry.title.length > 32 ? entry.title.slice(0, 31) + '…' : entry.title;
          ctx.fillText(titleStr, colX.desc, y + 25);

          ctx.fillStyle = entry.txType === 'debit' ? '#059669' : '#0284c7';
          ctx.font = '600 10px sans-serif';
          ctx.fillText(
            entry.txType === 'debit' ? 'Pendapatan' : entry.category || 'Pengeluaran',
            colX.desc,
            y + 41
          );

          if (entry.txType === 'debit') {
            ctx.fillStyle = '#059669';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText(formatRupiah(entry.amount), colX.debit, y + 31);
            ctx.fillStyle = '#94a3b8';
            ctx.fillText('-', colX.credit, y + 31);
          } else {
            ctx.fillStyle = '#94a3b8';
            ctx.fillText('-', colX.debit, y + 31);
            ctx.fillStyle = '#e11d48';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText(formatRupiah(entry.amount), colX.credit, y + 31);
          }
        });
      }

      // Summary Footer
      const footerTop = height - 98;
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(40, footerTop, width - 80, 62, 14);
      } else {
        ctx.rect(40, footerTop, width - 80, 62);
      }
      ctx.fill();

      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(`Total Debet: ${formatRupiah(totalHusbandIncome)}`, 56, footerTop + 24);
      ctx.fillStyle = '#be123c';
      ctx.fillText(`Total Kredit: ${formatRupiah(totalHusbandExpense)}`, 56, footerTop + 46);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(
        `Sisa Saldo: ${formatRupiah(husbandBalance)}`,
        colX.debit + 20,
        footerTop + 36
      );

      const fileName = `Debet-Kredit-Suami-${currentMonth}.png`;
      const dataUrl = canvas.toDataURL('image/png');
      setHusbandLedgerImageUrl(dataUrl);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob && navigator.canShare && navigator.share) {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: `Laporan Debet Kredit Suami - ${monthLabel}`,
            });
            showToast('Laporan Debet & Kredit siap disimpan!');
            return;
          } catch (shareErr) {
            if (shareErr?.name === 'AbortError') return;
          }
        }
      }

      const isIOS =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

      if (!isIOS) {
        const link = document.createElement('a');
        link.download = fileName;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('Gambar laporan berhasil diunduh!');
      } else {
        showToast('Tekan & tahan gambar di bawah lalu pilih "Simpan ke Foto".');
      }
    } catch (err) {
      console.error('Gagal export laporan suami:', err);
      showToast('Gagal membuat gambar laporan.', 'warning');
    } finally {
      setIsExportingHusbandImg(false);
    }
  };

  // ==========================================================================
  // HANDLERS: BUDGET, RENCANA RUTIN, PENGELUARAN RIIL, WISHLIST & RESET DEMO
  // ==========================================================================

  const handleResetDemoData = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Reset Data ke Contoh Awal?',
      message:
        'Tindakan ini akan mengisi ulang data contoh bawaan. Lanjutkan hanya jika ingin mengulang simulasi.',
      confirmText: 'Ya, Isi Contoh',
      isDanger: true,
      onConfirm: async () => {
        if (isFirebaseReady) {
          try {
            const batch = writeBatch(db);
            const workspaceRef = doc(db, 'workspaces', WORKSPACE_ID);

            Object.entries(INITIAL_STATE.budgets).forEach(([monthKey, limitAmount]) => {
              batch.set(doc(workspaceRef, 'budgets', monthKey), { limitAmount });
            });

            INITIAL_STATE.plans.forEach((p) => {
              const { id, ...rest } = p;
              batch.set(doc(workspaceRef, 'plans', id), { ...rest, createdAt: Date.now() });
            });

            INITIAL_STATE.expenses.forEach((e) => {
              const { id, ...rest } = e;
              batch.set(doc(workspaceRef, 'expenses', id), { ...rest, createdAt: Date.now() });
            });

            INITIAL_STATE.wishlists.forEach((w) => {
              const { id, ...rest } = w;
              batch.set(doc(workspaceRef, 'wishlists', id), { ...rest, createdAt: Date.now() });
            });

            (INITIAL_STATE.husbandExpenses || []).forEach((he) => {
              const { id, ...rest } = he;
              batch.set(doc(workspaceRef, 'husbandExpenses', id), {
                ...rest,
                createdAt: Date.now(),
              });
            });

            (INITIAL_STATE.husbandIncomes || []).forEach((hi) => {
              const { id, ...rest } = hi;
              batch.set(doc(workspaceRef, 'husbandIncomes', id), {
                ...rest,
                createdAt: Date.now(),
              });
            });

            await batch.commit();
            setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            showToast('Data contoh berhasil disinkronkan ke Firebase!');
          } catch (err) {
            console.error('Gagal reset data Firebase:', err);
            showToast('Gagal mereset data Firebase.', 'warning');
          }
          return;
        }

        localStorage.removeItem(STORAGE_KEY);
        setAppState(INITIAL_STATE);
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        showToast('Data lokal berhasil direset ke contoh awal!');
      },
    });
  };

  const handleOpenBudgetModal = () => {
    setBudgetInput(formatThousandsInput(monthlyBudget));
    setIsBudgetModalOpen(true);
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    const parsed = parseDigitsToNumber(budgetInput);
    if (isNaN(parsed) || parsed < 0) return;

    if (isFirebaseReady) {
      try {
        await setDoc(doc(db, 'workspaces', WORKSPACE_ID, 'budgets', currentMonth), {
          limitAmount: parsed,
        });
        setIsBudgetModalOpen(false);
        showToast('Anggaran bulanan diperbarui!');
      } catch (err) {
        console.error('Gagal menyimpan anggaran:', err);
        showToast('Gagal menyimpan anggaran.', 'warning');
      }
      return;
    }

    setAppState((prev) => ({
      ...prev,
      budgets: {
        ...prev.budgets,
        [currentMonth]: parsed,
      },
    }));
    setIsBudgetModalOpen(false);
    showToast('Anggaran bulanan diperbarui!');
  };

  const openAddPlanModal = (defaultWeek = 1) => {
    setEditingPlanId(null);
    setNewPlanForm({
      weekNumber: defaultWeek,
      title: '',
      category: 'Wisata',
      estimatedCost: '',
      plannedDate: '',
      plannedTime: '',
      notes: '',
    });
    setIsPlanModalOpen(true);
  };

  const openEditPlanModal = (plan) => {
    setEditingPlanId(plan.id);
    setNewPlanForm({
      weekNumber: plan.weekNumber || 1,
      title: plan.title || '',
      category: plan.category || 'Wisata',
      estimatedCost: formatThousandsInput(plan.estimatedCost),
      plannedDate: plan.plannedDate || '',
      plannedTime: plan.plannedTime || '',
      notes: plan.notes || '',
    });
    setIsPlanModalOpen(true);
  };

  const handleAddPlan = async (e) => {
    e.preventDefault();
    if (!newPlanForm.title.trim()) return;

    const selectedWeek = Number(newPlanForm.weekNumber) || 1;
    const parsedEst = parseDigitsToNumber(newPlanForm.estimatedCost);

    if (editingPlanId) {
      const updatedFields = {
        weekNumber: selectedWeek,
        title: newPlanForm.title.trim(),
        category: newPlanForm.category,
        estimatedCost: parsedEst,
        plannedDate: newPlanForm.plannedDate || '',
        plannedTime: newPlanForm.plannedTime || '',
        notes: newPlanForm.notes.trim(),
      };

      if (isFirebaseReady) {
        try {
          await updateDoc(doc(db, 'workspaces', WORKSPACE_ID, 'plans', editingPlanId), updatedFields);
          setIsPlanModalOpen(false);
          setEditingPlanId(null);
          showToast('Rencana main berhasil diperbarui!');
        } catch (err) {
          console.error('Gagal mengedit rencana:', err);
          showToast('Gagal mengedit rencana.', 'warning');
        }
        return;
      }

      setAppState((prev) => ({
        ...prev,
        plans: prev.plans.map((p) => (p.id === editingPlanId ? { ...p, ...updatedFields } : p)),
      }));
      setIsPlanModalOpen(false);
      setEditingPlanId(null);
      showToast('Rencana main berhasil diperbarui!');
      return;
    }

    const planPayload = {
      monthYear: currentMonth,
      weekNumber: selectedWeek,
      title: newPlanForm.title.trim(),
      category: newPlanForm.category,
      estimatedCost: parsedEst,
      plannedDate: newPlanForm.plannedDate || '',
      plannedTime: newPlanForm.plannedTime || '',
      status: 'planned',
      notes: newPlanForm.notes.trim(),
      isSpontaneous: false,
      createdAt: Date.now(),
    };

    if (isFirebaseReady) {
      try {
        await addDoc(collection(db, 'workspaces', WORKSPACE_ID, 'plans'), planPayload);
        setIsPlanModalOpen(false);
        showToast(`Rencana ditambahkan ke Minggu ${selectedWeek}!`);
      } catch (err) {
        console.error('Gagal menambah rencana:', err);
        showToast('Gagal menambah rencana.', 'warning');
      }
      return;
    }

    const newPlan = { id: `plan-${Date.now()}`, ...planPayload };
    setAppState((prev) => ({
      ...prev,
      plans: [newPlan, ...prev.plans],
    }));
    setIsPlanModalOpen(false);
    showToast(`Rencana ditambahkan ke Minggu ${selectedWeek}!`);
  };

  const handleCopyFromPreviousMonth = async () => {
    const prevMonthKey = getPreviousMonthKey(currentMonth);
    const prevPlans = appState.plans.filter(
      (p) => p.monthYear === prevMonthKey && !p.isSpontaneous
    );

    if (prevPlans.length === 0) {
      showToast('Tidak ada rencana rutin di bulan sebelumnya untuk disalin.', 'warning');
      return;
    }

    if (isFirebaseReady) {
      try {
        const batch = writeBatch(db);
        const plansCol = collection(db, 'workspaces', WORKSPACE_ID, 'plans');
        prevPlans.forEach((p, idx) => {
          const newDocRef = doc(plansCol);
          batch.set(newDocRef, {
            monthYear: currentMonth,
            weekNumber: p.weekNumber || 1,
            title: p.title,
            category: p.category,
            estimatedCost: Number(p.estimatedCost) || 0,
            plannedDate: '',
            plannedTime: p.plannedTime || '',
            status: 'planned',
            notes: p.notes || '',
            isSpontaneous: false,
            createdAt: Date.now() + idx,
          });
        });
        await batch.commit();
        showToast(`${prevPlans.length} rencana rutin disalin ke bulan ini!`);
      } catch (err) {
        console.error('Gagal menyalin rencana bulan lalu:', err);
        showToast('Gagal menyalin rencana.', 'warning');
      }
      return;
    }

    const copied = prevPlans.map((p, idx) => ({
      ...p,
      id: `plan-copy-${Date.now()}-${idx}`,
      monthYear: currentMonth,
      plannedDate: '',
      status: 'planned',
      createdAt: Date.now() + idx,
    }));

    setAppState((prev) => ({
      ...prev,
      plans: [...copied, ...prev.plans],
    }));
    showToast(`${copied.length} rencana rutin disalin ke bulan ini!`);
  };

  const handleDeletePlan = (plan) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Hapus Rencana Main?',
      message: `Yakin ingin menghapus "${plan.title}" dari daftar rencana?`,
      confirmText: 'Hapus',
      isDanger: true,
      onConfirm: async () => {
        if (isFirebaseReady) {
          try {
            await deleteDoc(doc(db, 'workspaces', WORKSPACE_ID, 'plans', plan.id));
            setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            showToast('Rencana berhasil dihapus.');
          } catch (err) {
            console.error('Gagal menghapus rencana:', err);
            showToast('Gagal menghapus rencana.', 'warning');
          }
          return;
        }

        setAppState((prev) => ({
          ...prev,
          plans: prev.plans.filter((p) => p.id !== plan.id),
        }));
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        showToast('Rencana berhasil dihapus.');
      },
    });
  };

  const openRealizeFromPlan = (plan) => {
    setRealizeModal({
      isOpen: true,
      editingExpenseId: null,
      isSpontaneous: false,
      planId: plan.id,
      weekNumber: plan.weekNumber || 1,
      title: plan.title,
      category: plan.category,
      estimatedCost: Number(plan.estimatedCost) || 0,
      actualCost: formatThousandsInput(plan.estimatedCost),
      actualDate: plan.plannedDate || new Date().toISOString().split('T')[0],
      paidBy: 'Rekening Bersama',
      notes: plan.notes || '',
    });
  };

  const openSpontaneousExpenseModal = () => {
    const today = new Date().toISOString().split('T')[0];
    setRealizeModal({
      isOpen: true,
      editingExpenseId: null,
      isSpontaneous: true,
      planId: null,
      weekNumber: getWeekFromDateString(today),
      title: '',
      category: 'Wisata',
      estimatedCost: 0,
      actualCost: '',
      actualDate: today,
      paidBy: 'Rekening Bersama',
      notes: '',
    });
  };

  const openEditExpenseModal = (exp) => {
    setRealizeModal({
      isOpen: true,
      editingExpenseId: exp.id,
      isSpontaneous: Boolean(exp.isSpontaneous),
      planId: exp.planId || null,
      weekNumber: exp.weekNumber || 1,
      title: exp.title || '',
      category: exp.category || 'Wisata',
      estimatedCost: Number(exp.estimatedCost) || 0,
      actualCost: formatThousandsInput(exp.actualCost),
      actualDate: exp.actualDate || new Date().toISOString().split('T')[0],
      paidBy: exp.paidBy || 'Rekening Bersama',
      notes: exp.notes || '',
    });
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    const parsedActual = parseDigitsToNumber(realizeModal.actualCost);
    if (!realizeModal.title.trim() || isNaN(parsedActual) || parsedActual < 0) return;

    const weekNum =
      Number(realizeModal.weekNumber) || getWeekFromDateString(realizeModal.actualDate);

    if (realizeModal.editingExpenseId) {
      const updatedFields = {
        weekNumber: weekNum,
        title: realizeModal.title.trim(),
        category: realizeModal.category,
        actualCost: parsedActual,
        actualDate: realizeModal.actualDate,
        paidBy: realizeModal.paidBy,
        notes: realizeModal.notes.trim(),
      };

      if (isFirebaseReady) {
        try {
          await updateDoc(
            doc(db, 'workspaces', WORKSPACE_ID, 'expenses', realizeModal.editingExpenseId),
            updatedFields
          );
          setRealizeModal((prev) => ({ ...prev, isOpen: false, editingExpenseId: null }));
          showToast('Pengeluaran riil berhasil diperbarui!');
        } catch (err) {
          console.error('Gagal mengedit pengeluaran riil:', err);
          showToast('Gagal mengedit pengeluaran.', 'warning');
        }
        return;
      }

      setAppState((prev) => ({
        ...prev,
        expenses: prev.expenses.map((item) =>
          item.id === realizeModal.editingExpenseId ? { ...item, ...updatedFields } : item
        ),
      }));
      setRealizeModal((prev) => ({ ...prev, isOpen: false, editingExpenseId: null }));
      showToast('Pengeluaran riil berhasil diperbarui!');
      return;
    }

    if (isFirebaseReady) {
      try {
        const batch = writeBatch(db);
        const workspaceRef = doc(db, 'workspaces', WORKSPACE_ID);
        let linkedPlanId = realizeModal.planId;

        if (realizeModal.isSpontaneous) {
          const newPlanRef = doc(collection(workspaceRef, 'plans'));
          linkedPlanId = newPlanRef.id;
          batch.set(newPlanRef, {
            monthYear: currentMonth,
            weekNumber: weekNum,
            title: realizeModal.title.trim(),
            category: realizeModal.category,
            estimatedCost: parsedActual,
            plannedDate: realizeModal.actualDate,
            plannedTime: '',
            status: 'completed',
            notes: realizeModal.notes.trim(),
            isSpontaneous: true,
            createdAt: Date.now(),
          });
        } else if (linkedPlanId) {
          batch.update(doc(workspaceRef, 'plans', linkedPlanId), {
            status: 'completed',
          });
        }

        const newExpRef = doc(collection(workspaceRef, 'expenses'));
        batch.set(newExpRef, {
          planId: linkedPlanId || null,
          monthYear: currentMonth,
          weekNumber: weekNum,
          title: realizeModal.title.trim(),
          category: realizeModal.category,
          estimatedCost: Number(realizeModal.estimatedCost) || 0,
          actualCost: parsedActual,
          actualDate: realizeModal.actualDate,
          paidBy: realizeModal.paidBy,
          notes: realizeModal.notes.trim(),
          isSpontaneous: Boolean(realizeModal.isSpontaneous),
          createdAt: Date.now(),
        });

        await batch.commit();
        setRealizeModal((prev) => ({ ...prev, isOpen: false }));
        setActiveTab('expenses');
        showToast('Pengeluaran riil berhasil dicatat!');
      } catch (err) {
        console.error('Gagal menyimpan pengeluaran riil:', err);
        showToast('Gagal mencatat pengeluaran riil.', 'warning');
      }
      return;
    }

    let linkedPlanId = realizeModal.planId;
    let updatedPlans = [...appState.plans];

    if (realizeModal.isSpontaneous) {
      linkedPlanId = `plan-spont-${Date.now()}`;
      updatedPlans = [
        {
          id: linkedPlanId,
          monthYear: currentMonth,
          weekNumber: weekNum,
          title: realizeModal.title.trim(),
          category: realizeModal.category,
          estimatedCost: parsedActual,
          plannedDate: realizeModal.actualDate,
          plannedTime: '',
          status: 'completed',
          notes: realizeModal.notes.trim(),
          isSpontaneous: true,
          createdAt: Date.now(),
        },
        ...updatedPlans,
      ];
    } else if (linkedPlanId) {
      updatedPlans = updatedPlans.map((p) =>
        p.id === linkedPlanId ? { ...p, status: 'completed' } : p
      );
    }

    const newExpense = {
      id: `exp-${Date.now()}`,
      planId: linkedPlanId || null,
      monthYear: currentMonth,
      weekNumber: weekNum,
      title: realizeModal.title.trim(),
      category: realizeModal.category,
      estimatedCost: Number(realizeModal.estimatedCost) || 0,
      actualCost: parsedActual,
      actualDate: realizeModal.actualDate,
      paidBy: realizeModal.paidBy,
      notes: realizeModal.notes.trim(),
      isSpontaneous: Boolean(realizeModal.isSpontaneous),
      createdAt: Date.now(),
    };

    setAppState((prev) => ({
      ...prev,
      plans: updatedPlans,
      expenses: [newExpense, ...prev.expenses],
    }));
    setRealizeModal((prev) => ({ ...prev, isOpen: false }));
    setActiveTab('expenses');
    showToast('Pengeluaran riil berhasil dicatat!');
  };

  const handleDeleteExpense = (exp) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Hapus Pengeluaran Riil?',
      message: `Hapus transaksi "${exp.title}" sebesar ${formatRupiah(exp.actualCost)}?`,
      confirmText: 'Hapus',
      isDanger: true,
      onConfirm: async () => {
        if (isFirebaseReady) {
          try {
            const batch = writeBatch(db);
            const workspaceRef = doc(db, 'workspaces', WORKSPACE_ID);
            batch.delete(doc(workspaceRef, 'expenses', exp.id));

            if (exp.planId && !exp.isSpontaneous) {
              batch.update(doc(workspaceRef, 'plans', exp.planId), {
                status: 'planned',
              });
            }
            await batch.commit();
            setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            showToast('Pengeluaran dihapus & rencana dikembalikan ke Terjadwal.');
          } catch (err) {
            console.error('Gagal menghapus pengeluaran:', err);
            showToast('Gagal menghapus pengeluaran.', 'warning');
          }
          return;
        }

        setAppState((prev) => ({
          ...prev,
          expenses: prev.expenses.filter((e) => e.id !== exp.id),
          plans:
            exp.planId && !exp.isSpontaneous
              ? prev.plans.map((p) => (p.id === exp.planId ? { ...p, status: 'planned' } : p))
              : prev.plans,
        }));
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        showToast('Pengeluaran berhasil dihapus.');
      },
    });
  };

  const handleAddWishlist = async (e) => {
    e.preventDefault();
    if (!newWishlistForm.title.trim()) return;

    const wishPayload = {
      title: newWishlistForm.title.trim(),
      category: newWishlistForm.category,
      estimatedCost: parseDigitsToNumber(newWishlistForm.estimatedCost),
      priority: newWishlistForm.priority,
      referenceLink: newWishlistForm.referenceLink.trim(),
      notes: newWishlistForm.notes.trim(),
      isScheduled: false,
      createdAt: Date.now(),
    };

    if (isFirebaseReady) {
      try {
        await addDoc(collection(db, 'workspaces', WORKSPACE_ID, 'wishlists'), wishPayload);
        setNewWishlistForm({
          title: '',
          category: 'Wisata',
          estimatedCost: '',
          priority: 'Tinggi',
          referenceLink: '',
          notes: '',
        });
        setIsWishlistModalOpen(false);
        showToast('Ide baru tersimpan di Wishlist!');
      } catch (err) {
        console.error('Gagal menambah wishlist:', err);
        showToast('Gagal menambah wishlist.', 'warning');
      }
      return;
    }

    const newWish = { id: `wish-${Date.now()}`, ...wishPayload };
    setAppState((prev) => ({
      ...prev,
      wishlists: [newWish, ...prev.wishlists],
    }));
    setNewWishlistForm({
      title: '',
      category: 'Wisata',
      estimatedCost: '',
      priority: 'Tinggi',
      referenceLink: '',
      notes: '',
    });
    setIsWishlistModalOpen(false);
    showToast('Ide baru tersimpan di Wishlist!');
  };

  const handleConfirmPromoteWishlist = async (e) => {
    e.preventDefault();
    if (!promoteModal.wish) return;

    const wish = promoteModal.wish;
    const selectedWeek = Number(promoteModal.weekNumber) || 1;
    const planPayload = {
      monthYear: currentMonth,
      weekNumber: selectedWeek,
      title: wish.title,
      category: wish.category,
      estimatedCost: Number(wish.estimatedCost) || 0,
      plannedDate: '',
      plannedTime: '',
      status: 'planned',
      notes: wish.notes || '',
      isSpontaneous: false,
      createdAt: Date.now(),
    };

    if (isFirebaseReady) {
      try {
        await addDoc(collection(db, 'workspaces', WORKSPACE_ID, 'plans'), planPayload);
        setPromoteModal({ isOpen: false, wish: null, weekNumber: 1 });
        setActiveTab('plans');
        showToast(`"${wish.title}" masuk ke Rencana Minggu ${selectedWeek}!`);
      } catch (err) {
        console.error('Gagal menjadwalkan wishlist:', err);
        showToast('Gagal menjadwalkan wishlist.', 'warning');
      }
      return;
    }

    const newPlan = { id: `plan-wish-${Date.now()}`, ...planPayload };
    setAppState((prev) => ({
      ...prev,
      plans: [newPlan, ...prev.plans],
    }));
    setPromoteModal({ isOpen: false, wish: null, weekNumber: 1 });
    setActiveTab('plans');
    showToast(`"${wish.title}" masuk ke Rencana Minggu ${selectedWeek}!`);
  };

  const handleDeleteWishlist = (wish) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Hapus Ide Wishlist?',
      message: `Yakin ingin menghapus "${wish.title}" dari daftar impian?`,
      confirmText: 'Hapus',
      isDanger: true,
      onConfirm: async () => {
        if (isFirebaseReady) {
          try {
            await deleteDoc(doc(db, 'workspaces', WORKSPACE_ID, 'wishlists', wish.id));
            setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            showToast('Ide wishlist dihapus.');
          } catch (err) {
            console.error('Gagal menghapus wishlist:', err);
            showToast('Gagal menghapus wishlist.', 'warning');
          }
          return;
        }

        setAppState((prev) => ({
          ...prev,
          wishlists: prev.wishlists.filter((w) => w.id !== wish.id),
        }));
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        showToast('Ide wishlist dihapus.');
      },
    });
  };

  const handlePrintHusbandLedgerPDF = () => {
    const isStandalone =
      window.navigator.standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches;

    if (isStandalone) {
      window.print();
      return;
    }

    const monthLabel =
      AVAILABLE_MONTHS.find((m) => m.value === currentMonth)?.label || currentMonth;

    const rowsHtml =
      husbandLedgerEntries.length === 0
        ? `<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:20px;">Belum ada transaksi debet/kredit di ${monthLabel}.</td></tr>`
        : husbandLedgerEntries
            .map(
              (entry) => `
          <tr>
            <td>${formatDateShort(entry.date)}</td>
            <td>
              <strong>${entry.title}</strong><br/>
              <span style="font-size:11px;color:${entry.txType === 'debit' ? '#059669' : '#0284c7'};">
                ${entry.txType === 'debit' ? 'Pendapatan (Debet)' : entry.category}
              </span>
            </td>
            <td style="text-align:right;color:#059669;font-weight:700;">
              ${entry.txType === 'debit' ? formatRupiah(entry.amount) : '-'}
            </td>
            <td style="text-align:right;color:#e11d48;font-weight:700;">
              ${entry.txType === 'credit' ? formatRupiah(entry.amount) : '-'}
            </td>
          </tr>`
            )
            .join('');

    const printWindow = window.open('', '_blank', 'width=820,height=650');
    if (!printWindow) {
      window.print();
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Debet Kredit Suami - ${monthLabel}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 32px; color: #1e293b; }
            .header { background: #0284c7; color: #fff; padding: 20px 24px; border-radius: 14px; margin-bottom: 20px; }
            .header h1 { margin: 0 0 4px 0; font-size: 20px; }
            .header p { margin: 0; font-size: 13px; opacity: 0.9; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th { background: #f8fafc; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; padding: 12px; border-bottom: 2px solid #e2e8f0; }
            td { padding: 11px 12px; border-bottom: 1px solid #f1f5f9; font-size: 13px; }
            .summary { margin-top: 18px; background: #f0f9ff; border: 1px solid #bae6fd; padding: 14px 18px; border-radius: 12px; display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Laporan Debet & Kredit Harian Suami</h1>
            <p>Periode: ${monthLabel}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th style="width:16%;">Tanggal</th>
                <th style="width:40%;">Keterangan</th>
                <th style="width:22%;text-align:right;">Debet (Masuk)</th>
                <th style="width:22%;text-align:right;">Kredit (Keluar)</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="summary">
            <span style="color:#059669;">Total Debet: ${formatRupiah(totalHusbandIncome)}</span>
            <span style="color:#e11d48;">Total Kredit: ${formatRupiah(totalHusbandExpense)}</span>
            <span style="color:#0f172a;">Saldo Akhir: ${formatRupiah(husbandBalance)}</span>
          </div>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // ==========================================================================
  // HANDLERS: EXPORT & CETAK JADWAL MINGGUAN (IMAGE PNG & PDF PRINT)
  // ==========================================================================

  const handleDownloadWeeklyImage = async () => {
    if (!exportModal.week) return;
    setIsExportingImage(true);

    try {
      const week = exportModal.week;
      const weekPlans = sortPlansChronologically(
        monthlyPlans.filter((p) => (p.weekNumber || 1) === week.id)
      );
      const monthLabel =
        AVAILABLE_MONTHS.find((m) => m.value === currentMonth)?.label || currentMonth;
      const totalWeekEst = weekPlans.reduce(
        (sum, item) => sum + (Number(item.estimatedCost) || 0),
        0
      );

      const scale = 2;
      const width = 820;
      const rowHeight = 64;
      const headerHeight = 165;
      const tableHeaderHeight = 46;
      const footerHeight = 95;
      const bodyRowsCount = Math.max(1, weekPlans.length);
      const height =
        headerHeight + tableHeaderHeight + bodyRowsCount * rowHeight + footerHeight;

      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = '#fff1f2';
      ctx.fillRect(0, 0, width, height);

      // Main Card Container
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#fecdd3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(24, 24, width - 48, height - 48, 24);
      } else {
        ctx.rect(24, 24, width - 48, height - 48);
      }
      ctx.fill();
      ctx.stroke();

      // Header Banner
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(24, 24, width - 48, 108, [24, 24, 0, 0]);
      } else {
        ctx.rect(24, 24, width - 48, 108);
      }
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`KitaMain — Jadwal ${week.label}`, 52, 68);

      ctx.fillStyle = '#ffe4e6';
      ctx.font = '14px sans-serif';
      ctx.fillText(`${monthLabel} (${week.rangeHint}) • Quality Time Bareng`, 52, 96);

      // Table Header
      const tableTop = 152;
      const colX = {
        dayDate: 52,
        agenda: 245,
        time: 525,
        cost: 635,
      };

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(40, tableTop, width - 80, tableHeaderHeight);

      ctx.fillStyle = '#475569';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('HARI / TANGGAL', colX.dayDate, tableTop + 28);
      ctx.fillText('AGENDA MAIN', colX.agenda, tableTop + 28);
      ctx.fillText('JAM', colX.time, tableTop + 28);
      ctx.fillText('ESTIMASI BIAYA', colX.cost, tableTop + 28);

      // Table Rows
      if (weekPlans.length === 0) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'italic 14px sans-serif';
        ctx.fillText(
          `Belum ada agenda main terjadwal untuk ${week.label}.`,
          52,
          tableTop + tableHeaderHeight + 38
        );
      } else {
        weekPlans.forEach((plan, index) => {
          const y = tableTop + tableHeaderHeight + index * rowHeight;

          // Row separator
          ctx.strokeStyle = '#f1f5f9';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(40, y + rowHeight);
          ctx.lineTo(width - 40, y + rowHeight);
          ctx.stroke();

          // Hari / Tanggal
          ctx.fillStyle = '#334155';
          ctx.font = '600 13px sans-serif';
          const dayDateText = formatDayDateFull(plan.plannedDate);
          ctx.fillText(dayDateText.slice(0, 24), colX.dayDate, y + 36);

          // Agenda Main + Kategori
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 14px sans-serif';
          const titleText =
            plan.title.length > 30 ? plan.title.slice(0, 29) + '…' : plan.title;
          ctx.fillText(titleText, colX.agenda, y + 29);

          ctx.fillStyle = '#e11d48';
          ctx.font = '600 11px sans-serif';
          ctx.fillText(plan.category, colX.agenda, y + 48);

          // Jam
          ctx.fillStyle = '#334155';
          ctx.font = '600 13px sans-serif';
          ctx.fillText(
            plan.plannedTime ? `${plan.plannedTime} WIB` : '-',
            colX.time,
            y + 36
          );

          // Estimasi Biaya
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText(formatRupiah(plan.estimatedCost), colX.cost, y + 36);
        });
      }

      // Footer Total
      const footerTop = height - 82;
      ctx.fillStyle = '#fff1f2';
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(40, footerTop, width - 80, 44, 12);
      } else {
        ctx.rect(40, footerTop, width - 80, 44);
      }
      ctx.fill();

      ctx.fillStyle = '#881337';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(`Total Estimasi ${week.label}:`, 56, footerTop + 27);

      ctx.fillStyle = '#e11d48';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(formatRupiah(totalWeekEst), colX.cost - 10, footerTop + 27);

      const fileName = `Jadwal-KitaMain-${week.label.replace(/\s+/g, '-')}-${currentMonth}.png`;
      const dataUrl = canvas.toDataURL('image/png');
      setGeneratedImageUrl(dataUrl);

      // 1. Prioritaskan Web Share API (Sangat optimal untuk iOS Safari / Add to Home Screen)
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob && navigator.canShare && navigator.share) {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: `Jadwal ${week.label} - KitaMain`,
            });
            showToast(`Jadwal ${week.label} siap disimpan / dibagikan!`);
            return;
          } catch (shareErr) {
            if (shareErr?.name === 'AbortError') return;
          }
        }
      }

      // 2. Fallback untuk browser desktop / Android standar
      const isIOS =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

      if (!isIOS) {
        const link = document.createElement('a');
        link.download = fileName;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`Gambar jadwal ${week.label} berhasil diunduh!`);
      } else {
        showToast('Tekan & tahan gambar di bawah lalu pilih "Simpan ke Foto".');
      }
    } catch (err) {
      console.error('Gagal membuat gambar jadwal:', err);
      showToast('Gagal mengekspor gambar jadwal.', 'warning');
    } finally {
      setIsExportingImage(false);
    }
  };

  const buildWeeklyItineraryText = (week, weekPlans) => {
    const monthLabel =
      AVAILABLE_MONTHS.find((m) => m.value === currentMonth)?.label || currentMonth;
    const totalWeekEst = weekPlans.reduce(
      (sum, item) => sum + (Number(item.estimatedCost) || 0),
      0
    );

    const header = [
      `✨ *RENCANA QUALITY TIME — ${week.label.toUpperCase()}* ✨`,
      `🗓️ Periode: ${monthLabel} (${week.rangeHint})`,
      ``,
    ];

    if (weekPlans.length === 0) {
      return [
        ...header,
        `_Belum ada agenda main terjadwal untuk ${week.label}._`,
      ].join('\n');
    }

    const itemsText = weekPlans.map((plan, idx) => {
      const dateStr = formatDayDateFull(plan.plannedDate);
      const lines = [
        `${idx + 1}. *${plan.title}* (${plan.category})`,
        `   📅 ${dateStr}`,
      ];
      if (plan.plannedTime) {
        lines.push(`   ⏰ ${plan.plannedTime} WIB`);
      }
      lines.push(`   💰 Estimasi: ${formatRupiah(plan.estimatedCost)}`);
      if (plan.notes) {
        lines.push(`   📝 _${plan.notes}_`);
      }
      return lines.join('\n');
    });

    const footer = [
      `━━━━━━━━━━━━━━━━━━━━`,
      `💵 *Total Estimasi ${week.label}:* ${formatRupiah(totalWeekEst)}`,
      `❤️ _Disusun via KitaMain_`,
    ];

    return [...header, itemsText.join('\n\n'), '', ...footer].join('\n');
  };

  const handleCopyItineraryToClipboard = async (text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiedItinerary(true);
      showToast('Teks itinerary berhasil disalin! Siap paste ke WhatsApp.');
      setTimeout(() => setCopiedItinerary(false), 2500);
    } catch (err) {
      console.error('Gagal menyalin itinerary:', err);
      showToast('Gagal menyalin teks itinerary.', 'warning');
    }
  };

  const renderCategoryBadge = (categoryId) => {
    const found = CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[5];
    const Icon = found.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${found.color}`}>
        <Icon className="w-3 h-3" />
        {found.label}
      </span>
    );
  };

  // ==========================================================================
  // RENDER UI (MOBILE-FIRST CONTAINER)
  // ==========================================================================

  return (
    <div className="h-dvh bg-stone-100 flex justify-center font-sans text-slate-800 overflow-hidden">
      <style>{`
        html, body {
          height: 100%;
          overflow: hidden;
          overscroll-behavior-y: none;
        }
        html, body, input, select, textarea, button {
          touch-action: manipulation;
          -webkit-text-size-adjust: 100%;
        }
      `}</style>
      <div className="w-full max-w-md bg-rose-50/30 h-full flex flex-col shadow-2xl border-x border-rose-100 relative overflow-hidden">
        
        {/* ====================================================================
            TOP FIXED HEADER & BUDGET MONITORING WIDGET
        ==================================================================== */}
        <header
          className={`shrink-0 z-30 bg-white/95 backdrop-blur-md border-b border-rose-100 px-4 pt-3 ${
            activeTab === 'plans' || activeTab === 'expenses' ? 'pb-3.5' : 'pb-3'
          } shadow-sm`}
        >
          <div
            className={`flex items-center justify-between ${
              activeTab === 'plans' || activeTab === 'expenses' ? 'mb-3' : 'mb-0'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white shadow-sm">
                <Heart className="w-4 h-4 fill-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-base font-bold tracking-tight text-slate-900 leading-none">
                    KitaMain
                  </h1>
                  {isFirebaseReady ? (
                    <span
                      title={`Terhubung Real-Time (${WORKSPACE_ID})`}
                      className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700"
                    >
                      <Cloud className="w-2.5 h-2.5" />
                      {isSyncing ? 'Sync...' : 'Live'}
                    </span>
                  ) : (
                    <span
                      title="Mode Lokal (Preview)"
                      className="inline-flex items-center gap-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600"
                    >
                      <HardDrive className="w-2.5 h-2.5" />
                      Lokal
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">Quality Time & Budget Bareng</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <select
                aria-label="Pilih Bulan"
                value={currentMonth}
                onChange={(e) => setAppState((prev) => ({ ...prev, selectedMonth: e.target.value }))}
                className="text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-rose-400 cursor-pointer shrink-0"
              >
                {AVAILABLE_MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>

              <button
                onClick={handleResetDemoData}
                title="Reset Data Demo"
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {(activeTab === 'plans' || activeTab === 'expenses') && (
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-3.5 text-white shadow-md">
              <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/10">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                    Total Anggaran Bulan Ini
                  </span>
                  <span className="text-base font-extrabold text-white">
                    {formatRupiah(monthlyBudget)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${budgetStatus.badgeBg}`}>
                    {budgetStatus.label} ({usagePercentage}%)
                  </span>
                  <button
                    onClick={handleOpenBudgetModal}
                    className="inline-flex items-center gap-1 text-[11px] bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-lg transition-colors"
                  >
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {/* Kartu 1: Anggaran vs Rencana Main */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-semibold text-amber-200/90">
                        Sisa vs Rencana
                      </span>
                      <span className="text-[10px] font-bold text-slate-300">
                        {planUsagePercentage}%
                      </span>
                    </div>
                    <div
                      className={`text-sm sm:text-base font-extrabold tracking-tight mb-1.5 ${
                        remainingPlanBudget < 0 ? 'text-rose-400' : 'text-amber-300'
                      }`}
                    >
                      {formatRupiah(remainingPlanBudget)}
                    </div>
                  </div>

                  <div>
                    <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden mb-1.5">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${
                          planUsagePercentage > 100
                            ? 'bg-rose-500'
                            : planUsagePercentage >= 80
                            ? 'bg-amber-400'
                            : 'bg-sky-400'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, planUsagePercentage))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Terencana:</span>
                      <span className="font-semibold text-slate-200">
                        {formatRupiah(totalEstimatedPlan)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Kartu 2: Anggaran vs Pengeluaran Riil */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-semibold text-emerald-200/90">
                        Sisa vs Riil
                      </span>
                      <span className="text-[10px] font-bold text-slate-300">
                        {usagePercentage}%
                      </span>
                    </div>
                    <div
                      className={`text-sm sm:text-base font-extrabold tracking-tight mb-1.5 ${
                        remainingSafeBudget < 0 ? 'text-rose-400' : 'text-emerald-300'
                      }`}
                    >
                      {formatRupiah(remainingSafeBudget)}
                    </div>
                  </div>

                  <div>
                    <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden mb-1.5">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${budgetStatus.barColor}`}
                        style={{ width: `${Math.min(100, Math.max(0, usagePercentage))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Terpakai:</span>
                      <span className="font-semibold text-slate-200">
                        {formatRupiah(totalActualExpense)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {isPlanOverBudget && (
                <div className="mt-2.5 bg-amber-500/20 border border-amber-400/40 rounded-xl px-2.5 py-1.5 flex items-center gap-2 text-[11px] text-amber-200">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>
                    Total estimasi rencana ({formatRupiah(totalEstimatedPlan)}) melebihi anggaran sebesar{' '}
                    <strong>{formatRupiah(Math.abs(remainingPlanBudget))}</strong>!
                  </span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'husband' && (
            <div className="mt-3 bg-gradient-to-br from-sky-700 via-blue-700 to-slate-900 rounded-2xl p-3 text-white shadow-sm space-y-2">
              <div className="flex items-center justify-between border-b border-white/15 pb-1.5">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-sky-200 block">
                    Sisa Saldo Bulan Ini
                  </span>
                  <span
                    className={`text-base font-extrabold tracking-tight ${
                      husbandBalance < 0 ? 'text-rose-300' : 'text-white'
                    }`}
                  >
                    {formatRupiah(husbandBalance)}
                  </span>
                </div>
                <span className="text-[10px] font-semibold bg-white/15 px-2.5 py-1 rounded-full">
                  {AVAILABLE_MONTHS.find((m) => m.value === currentMonth)?.label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-white/10 rounded-xl px-2.5 py-1.5">
                  <span className="text-[10px] text-emerald-200 block">
                    Pendapatan (Debet)
                  </span>
                  <span className="text-xs font-extrabold text-emerald-300">
                    +{formatRupiah(totalHusbandIncome)}
                  </span>
                </div>
                <div className="bg-white/10 rounded-xl px-2.5 py-1.5">
                  <span className="text-[10px] text-rose-200 block">
                    Pengeluaran (Kredit)
                  </span>
                  <span className="text-xs font-extrabold text-rose-300">
                    -{formatRupiah(totalHusbandExpense)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </header>

        {/* ====================================================================
            MAIN SCROLLABLE CONTENT AREA
        ==================================================================== */}
        <main className="flex-1 min-h-0 px-4 pt-4 pb-24 overflow-y-auto overscroll-contain">
          
          {/* ------------------------------------------------------------------
              TAB 1: RENCANA RUTIN (WEEKLY BREAKDOWN: MINGGU 1 - 5 + JAM)
          ------------------------------------------------------------------ */}
          {activeTab === 'plans' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Rencana Rutin</h2>
                  <p className="text-xs text-slate-500">
                    {monthlyPlans.length} agenda • Breakdown per minggu
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleCopyFromPreviousMonth}
                    title="Salin rencana rutin dari bulan sebelumnya"
                    className="inline-flex items-center gap-1 text-xs font-medium bg-white hover:bg-rose-50 text-slate-700 border border-slate-200 px-2.5 py-2 rounded-xl shadow-xs transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 text-rose-500" />
                    <span>Salin Bulan Lalu</span>
                  </button>
                  <button
                    onClick={() => openAddPlanModal(1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white px-3 py-2 rounded-xl shadow-sm transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Rencana
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {WEEKS.map((week) => {
                  const weekPlans = sortPlansChronologically(
                    monthlyPlans.filter((p) => (p.weekNumber || 1) === week.id)
                  );
                  const weekSubtotal = weekPlans.reduce(
                    (sum, item) => sum + (Number(item.estimatedCost) || 0),
                    0
                  );

                  return (
                    <section
                      key={week.id}
                      className="bg-white/90 rounded-2xl border border-rose-100/90 shadow-xs overflow-hidden"
                    >
                      <div className="bg-gradient-to-r from-rose-50/90 to-pink-50/60 px-3.5 py-2.5 border-b border-rose-100 flex items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-slate-900">
                              {week.label}
                            </span>
                            <span className="text-[10px] font-medium text-slate-500 bg-white/80 px-2 py-0.5 rounded-full border border-rose-100">
                              {week.rangeHint}
                            </span>
                          </div>
                          <div className="text-[11px] font-semibold text-rose-600 mt-0.5">
                            Subtotal Estimasi: {formatRupiah(weekSubtotal)}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setGeneratedImageUrl(null);
                              setCopiedItinerary(false);
                              setExportFormat('image');
                              setExportModal({ isOpen: true, week });
                            }}
                            title={`Cetak Image PNG / Itinerary WA ${week.label}`}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-white hover:bg-rose-50 hover:text-rose-600 border border-slate-200 px-2.5 py-1.5 rounded-xl transition-colors"
                          >
                            <Printer className="w-3.5 h-3.5 text-rose-500" />
                            <span>Cetak</span>
                          </button>

                          <button
                            onClick={() => openAddPlanModal(week.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-white hover:bg-rose-100 border border-rose-200 px-2.5 py-1.5 rounded-xl transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Tambah</span>
                          </button>
                        </div>
                      </div>

                      {weekPlans.length === 0 ? (
                        <div className="px-4 py-4 text-center text-xs text-slate-400">
                          Belum ada agenda main di {week.label}.
                        </div>
                      ) : (
                        <div className="divide-y divide-rose-50">
                          {weekPlans.map((plan) => (
                            <div key={plan.id} className="p-3.5 space-y-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {renderCategoryBadge(plan.category)}
                                    {plan.isSpontaneous && (
                                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                                        Spontan
                                      </span>
                                    )}
                                    {plan.status === 'completed' ? (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                                        <CheckCircle2 className="w-3 h-3" />
                                        Terlaksana
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                        <Clock className="w-3 h-3" />
                                        Terjadwal
                                      </span>
                                    )}
                                  </div>

                                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                                    {plan.title}
                                  </h3>

                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                                    {plan.plannedDate && (
                                      <span>📅 {formatDayDateFull(plan.plannedDate)}</span>
                                    )}
                                    {plan.plannedTime && (
                                      <span>⏰ {plan.plannedTime} WIB</span>
                                    )}
                                  </div>

                                  {plan.notes && (
                                    <p className="text-[11px] text-slate-500 italic">
                                      "{plan.notes}"
                                    </p>
                                  )}
                                </div>

                                <div className="text-right shrink-0">
                                  <span className="text-[10px] text-slate-400 block">Estimasi</span>
                                  <span className="text-xs font-extrabold text-slate-900">
                                    {formatRupiah(plan.estimatedCost)}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => openEditPlanModal(plan)}
                                    className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-sky-600 px-2 py-1 rounded-lg transition-colors"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeletePlan(plan)}
                                    className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600 px-2 py-1 rounded-lg transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Hapus
                                  </button>
                                </div>

                                {plan.status === 'planned' ? (
                                  <button
                                    onClick={() => openRealizeFromPlan(plan)}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl shadow-xs transition-colors"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    Catat Riil
                                  </button>
                                ) : (
                                  <span className="text-[11px] font-semibold text-emerald-600">
                                    Sudah masuk Pengeluaran Riil ✓
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------------
              TAB 2: PENGELUARAN RIIL MAIN BARENG
          ------------------------------------------------------------------ */}
          {activeTab === 'expenses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Pengeluaran Riil</h2>
                  <p className="text-xs text-slate-500">
                    {monthlyExpenses.length} transaksi • Total {formatRupiah(totalActualExpense)}
                  </p>
                </div>
                <button
                  onClick={openSpontaneousExpenseModal}
                  className="inline-flex items-center gap-1 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white px-3 py-2 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Dadakan
                </button>
              </div>

              {expenseCategorySummary.length > 0 && (
                <div className="bg-white rounded-2xl p-3 border border-rose-100 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700">
                      Ringkasan per Kategori
                    </span>
                    <span className="text-[10px] text-slate-400">Bulan ini</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {expenseCategorySummary.map((item) => (
                      <span
                        key={item.category}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold bg-rose-50/80 text-rose-800 border border-rose-100 px-2.5 py-1 rounded-full"
                      >
                        <span>{item.category}:</span>
                        <span className="font-extrabold">{item.percent}%</span>
                        <span className="text-rose-500">({formatRupiah(item.total)})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {monthlyExpenses.length === 0 ? (
                <div className="bg-white border border-dashed border-rose-200 rounded-2xl p-8 text-center space-y-2">
                  <Wallet className="w-8 h-8 text-rose-300 mx-auto" />
                  <p className="text-xs font-semibold text-slate-600">
                    Belum ada pengeluaran riil bulan ini
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Klik "Catat Riil" pada Rencana Rutin atau tambah pengeluaran dadakan.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {monthlyExpenses.map((exp) => {
                    const diff = (Number(exp.actualCost) || 0) - (Number(exp.estimatedCost) || 0);
                    return (
                      <div
                        key={exp.id}
                        className="bg-white rounded-2xl p-3.5 border border-rose-100 shadow-xs space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {renderCategoryBadge(exp.category)}
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                Minggu {exp.weekNumber || 1}
                              </span>
                              {exp.isSpontaneous && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                                  Spontan
                                </span>
                              )}
                            </div>
                            <h3 className="text-sm font-bold text-slate-900">{exp.title}</h3>
                            <div className="text-[11px] text-slate-500">
                              📅 {formatDayDateFull(exp.actualDate)} • 💳 {exp.paidBy}
                            </div>
                            {exp.notes && (
                              <p className="text-[11px] text-slate-500 italic">"{exp.notes}"</p>
                            )}
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-[10px] text-slate-400 block">Biaya Riil</span>
                            <span className="text-sm font-extrabold text-slate-900">
                              {formatRupiah(exp.actualCost)}
                            </span>
                            {!exp.isSpontaneous && exp.estimatedCost > 0 && (
                              <span
                                className={`inline-flex items-center gap-0.5 text-[10px] font-bold mt-0.5 ${
                                  diff <= 0 ? 'text-emerald-600' : 'text-rose-600'
                                }`}
                              >
                                {diff <= 0 ? (
                                  <>
                                    <TrendingDown className="w-3 h-3" />
                                    Hemat {formatRupiah(Math.abs(diff))}
                                  </>
                                ) : (
                                  <>
                                    <TrendingUp className="w-3 h-3" />
                                    +{formatRupiah(diff)}
                                  </>
                                )}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span className="text-[10px] text-slate-400">
                            {exp.isSpontaneous
                              ? 'Transaksi di luar rencana rutin'
                              : `Estimasi awal: ${formatRupiah(exp.estimatedCost)}`}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditExpenseModal(exp)}
                              className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-sky-600 px-2 py-1 rounded-lg transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteExpense(exp)}
                              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600 px-2 py-1 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ------------------------------------------------------------------
              TAB 3: WISHLIST IDE QUALITY TIME
          ------------------------------------------------------------------ */}
          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Wishlist Bareng</h2>
                  <p className="text-xs text-slate-500">
                    Kumpulan ide tempat & aktivitas impian berdua
                  </p>
                </div>
                <button
                  onClick={() => setIsWishlistModalOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white px-3 py-2 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Ide Baru
                </button>
              </div>

              {/* Filter Sesuai Sisa Budget */}
              <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-rose-100">
                <button
                  onClick={() => setWishlistFilter('all')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
                    wishlistFilter === 'all'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-rose-50'
                  }`}
                >
                  Semua Ide ({appState.wishlists.length})
                </button>
                <button
                  onClick={() => setWishlistFilter('affordable')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1 ${
                    wishlistFilter === 'affordable'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-emerald-50'
                  }`}
                >
                  <Filter className="w-3 h-3" />
                  Muat Sisa Budget
                </button>
              </div>

              {displayedWishlists.length === 0 ? (
                <div className="bg-white border border-dashed border-rose-200 rounded-2xl p-8 text-center space-y-2">
                  <Heart className="w-8 h-8 text-rose-300 mx-auto" />
                  <p className="text-xs font-semibold text-slate-600">
                    {wishlistFilter === 'affordable'
                      ? 'Belum ada wishlist yang pas dengan sisa budget bulan ini'
                      : 'Belum ada daftar wishlist'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {displayedWishlists.map((wish) => {
                    const prio = PRIORITIES.find((p) => p.id === wish.priority) || PRIORITIES[1];
                    return (
                      <div
                        key={wish.id}
                        className="bg-white rounded-2xl p-3.5 border border-rose-100 shadow-xs space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {renderCategoryBadge(wish.category)}
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${prio.color}`}
                              >
                                {prio.label}
                              </span>
                            </div>
                            <h3 className="text-sm font-bold text-slate-900">{wish.title}</h3>
                            {wish.notes && (
                              <p className="text-[11px] text-slate-500">{wish.notes}</p>
                            )}
                            {wish.referenceLink && (
                              <a
                                href={wish.referenceLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline pt-0.5"
                              >
                                <ExternalLink className="w-3 h-3" />
                                Lihat Referensi
                              </a>
                            )}
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-[10px] text-slate-400 block">Perkiraan</span>
                            <span className="text-xs font-extrabold text-slate-900">
                              {formatRupiah(wish.estimatedCost)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <button
                            onClick={() => handleDeleteWishlist(wish)}
                            className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600 px-2 py-1 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Hapus
                          </button>

                          <button
                            onClick={() =>
                              setPromoteModal({ isOpen: true, wish, weekNumber: 1 })
                            }
                            className="inline-flex items-center gap-1 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-xl transition-colors"
                          >
                            <span>Jadwalkan</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ------------------------------------------------------------------
              TAB 4: PENGELUARAN & PENDAPATAN HARIAN SUAMI (DEBET / KREDIT)
          ------------------------------------------------------------------ */}
          {activeTab === 'husband' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Harian Suami
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Monitoring Debet & Kredit pribadi
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={handleCarryOverHusbandBalance}
                    title="Bawa sisa saldo bulan sebelumnya ke bulan ini"
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 py-2 px-3 rounded-xl transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span>Bawa Saldo Lalu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHusbandLedgerImageUrl(null);
                      setIsHusbandPrintModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 py-2 px-3 rounded-xl transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5 shrink-0" />
                    <span>Cetak Laporan</span>
                  </button>
                </div>
              </div>

              {husbandCategorySummary.length > 0 && (
                <div className="bg-white rounded-2xl p-3.5 border border-sky-100 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700">
                      Proporsi Pengeluaran Suami
                    </span>
                    <span className="text-[10px] text-slate-400">Bulan ini</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {husbandCategorySummary.map((item) => (
                      <span
                        key={item.category}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold bg-sky-50 text-sky-800 border border-sky-100 px-2.5 py-1 rounded-full"
                      >
                        <span>{item.category}:</span>
                        <span className="font-extrabold">{item.percent}%</span>
                        <span className="text-sky-600">({formatRupiah(item.total)})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Form Input Cepat (Toggle Pengeluaran / Pendapatan) */}
              <form
                onSubmit={handleAddHusbandTransaction}
                className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-3"
              >
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setHusbandTxType('expense')}
                    className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                      husbandTxType === 'expense'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    − Pengeluaran (Kredit)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHusbandTxType('income')}
                    className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                      husbandTxType === 'income'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    + Pendapatan (Debet)
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {husbandTxType === 'income' ? 'Sumber Pendapatan' : 'Keterangan Pengeluaran'}
                  </label>
                  <input
                    type="text"
                    required
                    value={husbandForm.title}
                    onChange={(e) => setHusbandForm({ ...husbandForm, title: e.target.value })}
                    placeholder={
                      husbandTxType === 'income'
                        ? 'Contoh: Gaji Bulanan, Bonus, Sisa Proyek'
                        : 'Contoh: Kopi Pagi, Pertalite, Makan Siang'
                    }
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Nominal (Rp)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={husbandForm.amount}
                    onChange={(e) =>
                      setHusbandForm({
                        ...husbandForm,
                        amount: formatThousandsInput(e.target.value),
                      })
                    }
                    placeholder="Contoh: 50.000"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Kategori
                    </label>
                    {husbandTxType === 'expense' ? (
                      <select
                        value={husbandForm.category}
                        onChange={(e) =>
                          setHusbandForm({ ...husbandForm, category: e.target.value })
                        }
                        className="w-full px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
                      >
                        {HUSBAND_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="w-full px-2.5 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-700 text-center">
                        Kas Masuk (Debet)
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Tanggal
                    </label>
                    <input
                      type="date"
                      required
                      value={husbandForm.date}
                      onChange={(e) => setHusbandForm({ ...husbandForm, date: e.target.value })}
                      className="w-full px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className={`w-full text-white text-xs font-bold rounded-xl py-2.5 px-3 shadow-xs transition-colors ${
                    husbandTxType === 'income'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-sky-600 hover:bg-sky-700'
                  }`}
                >
                  Simpan Catatan
                </button>
              </form>

              {/* Mutasi Debet & Kredit Bulan Ini */}
              {husbandLedgerEntries.length === 0 ? (
                <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-7 text-center">
                  <p className="text-xs text-slate-400">
                    Belum ada catatan pendapatan maupun pengeluaran suami di bulan ini.
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden shadow-xs">
                  {[...husbandLedgerEntries].reverse().map((item) => {
                    const isDebit = item.txType === 'debit';
                    return (
                      <div
                        key={`${item.txType}-${item.id}`}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50/70"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {item.title}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
                            <span
                              className={`font-semibold px-1.5 py-0.5 rounded-md ${
                                isDebit
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-sky-50 text-sky-700'
                              }`}
                            >
                              {isDebit ? 'Debet • Pendapatan' : item.category}
                            </span>
                            <span>{formatDateShort(item.date)}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-xs font-extrabold ${
                              isDebit ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {isDebit ? '+' : '-'}
                            {formatRupiah(item.amount)}
                          </span>
                          <button
                            onClick={() => openEditHusbandModal(item)}
                            aria-label="Edit catatan"
                            className="p-1 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteHusbandTransaction(item)}
                            aria-label="Hapus catatan"
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>

        {/* ====================================================================
            MODAL 6: CETAK / EKSPOR JADWAL MINGGUAN (IMAGE PNG & ITINERARY WA)
        ==================================================================== */}
        {exportModal.isOpen && exportModal.week && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                    Cetak & Bagikan Jadwal
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    Jadwal {exportModal.week.label}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setGeneratedImageUrl(null);
                    setCopiedItinerary(false);
                    setExportModal({ isOpen: false, week: null });
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Pilihan 2 Versi Cetak */}
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl mb-4">
                <button
                  type="button"
                  onClick={() => setExportFormat('image')}
                  className={`py-2 px-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                    exportFormat === 'image'
                      ? 'bg-white text-rose-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Kartu Gambar (PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExportFormat('itinerary')}
                  className={`py-2 px-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                    exportFormat === 'itinerary'
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Itinerary Teks WA</span>
                </button>
              </div>

              {(() => {
                const week = exportModal.week;
                const weekPlans = sortPlansChronologically(
                  monthlyPlans.filter((p) => (p.weekNumber || 1) === week.id)
                );
                const monthLabel =
                  AVAILABLE_MONTHS.find((m) => m.value === currentMonth)?.label || currentMonth;
                const totalWeekEst = weekPlans.reduce(
                  (sum, item) => sum + (Number(item.estimatedCost) || 0),
                  0
                );
                const itineraryText = buildWeeklyItineraryText(week, weekPlans);

                if (exportFormat === 'itinerary') {
                  return (
                    <div className="space-y-3.5">
                      <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-emerald-800">
                            Pratinjau Poin Itinerary (Siap Copy ke WA)
                          </span>
                          <span className="text-[10px] text-emerald-600 font-medium">
                            Urut Tgl & Jam
                          </span>
                        </div>
                        <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 bg-white border border-emerald-100 rounded-xl p-3 leading-relaxed max-h-64 overflow-y-auto">
                          {itineraryText}
                        </pre>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyItineraryToClipboard(itineraryText)}
                        className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-colors"
                      >
                        {copiedItinerary ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Tersalin! Silakan Paste di WhatsApp</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Salin Teks Itinerary ke Clipboard</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    <div className="border border-rose-200 rounded-2xl overflow-hidden bg-white shadow-xs">
                      <div className="bg-gradient-to-r from-rose-600 to-pink-600 px-4 py-3 text-white">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold">KitaMain — {week.label}</h4>
                          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-medium">
                            {monthLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-rose-100 mt-0.5">
                          Periode {week.rangeHint} • Quality Time Bareng
                        </p>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              <th className="py-2.5 px-3">Hari / Tgl</th>
                              <th className="py-2.5 px-3">Agenda Main</th>
                              <th className="py-2.5 px-3">Jam</th>
                              <th className="py-2.5 px-3 text-right">Estimasi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[11px]">
                            {weekPlans.length === 0 ? (
                              <tr>
                                <td
                                  colSpan="4"
                                  className="py-6 px-3 text-center text-slate-400 italic"
                                >
                                  Belum ada agenda main terjadwal untuk {week.label}.
                                </td>
                              </tr>
                            ) : (
                              weekPlans.map((plan) => (
                                <tr key={plan.id}>
                                  <td className="py-2.5 px-3 font-medium text-slate-700 align-top">
                                    {formatDayDateFull(plan.plannedDate)}
                                  </td>
                                  <td className="py-2.5 px-3 align-top">
                                    <div className="font-bold text-slate-900">{plan.title}</div>
                                    <span className="text-[10px] font-semibold text-rose-600">
                                      {plan.category}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap align-top">
                                    {plan.plannedTime ? `${plan.plannedTime}` : '-'}
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-bold text-slate-900 whitespace-nowrap align-top">
                                    {formatRupiah(plan.estimatedCost)}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      <div className="bg-rose-50/80 px-3.5 py-2.5 border-t border-rose-100 flex items-center justify-between text-xs font-bold">
                        <span className="text-rose-900">Total Estimasi {week.label}</span>
                        <span className="text-rose-600">{formatRupiah(totalWeekEst)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isExportingImage}
                      onClick={handleDownloadWeeklyImage}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm transition-colors"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>{isExportingImage ? 'Memproses Gambar...' : 'Simpan / Bagikan Gambar (PNG)'}</span>
                    </button>

                    {generatedImageUrl && (
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-700">
                            Hasil Gambar Siap Simpan
                          </span>
                          <span className="text-[10px] font-semibold text-rose-600">
                            Tekan & tahan → Simpan ke Foto
                          </span>
                        </div>
                        <img
                          src={generatedImageUrl}
                          alt={`Jadwal ${week.label}`}
                          className="w-full rounded-xl border border-slate-200 shadow-xs"
                        />
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* ====================================================================
            MODAL 7: CETAK LAPORAN DEBET & KREDIT SUAMI (PDF & IMAGE PNG)
        ==================================================================== */}
        {isHusbandPrintModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 block">
                    Laporan Mutasi Bulanan
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    Debet & Kredit Harian Suami
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setHusbandLedgerImageUrl(null);
                    setIsHusbandPrintModalOpen(false);
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {(() => {
                const monthLabel =
                  AVAILABLE_MONTHS.find((m) => m.value === currentMonth)?.label || currentMonth;

                return (
                  <div className="space-y-4">
                    <div className="border border-sky-200 rounded-2xl overflow-hidden bg-white shadow-xs">
                      <div className="bg-gradient-to-r from-sky-600 to-blue-700 px-4 py-3 text-white">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold">Mutasi Harian Suami</h4>
                          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-medium">
                            {monthLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-sky-100 mt-0.5">
                          Sisa Saldo: <strong>{formatRupiah(husbandBalance)}</strong>
                        </p>
                      </div>

                      <div className="overflow-x-auto max-h-64">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              <th className="py-2 px-2.5">Tgl</th>
                              <th className="py-2 px-2.5">Keterangan</th>
                              <th className="py-2 px-2.5 text-right">Debet</th>
                              <th className="py-2 px-2.5 text-right">Kredit</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[11px]">
                            {husbandLedgerEntries.length === 0 ? (
                              <tr>
                                <td
                                  colSpan="4"
                                  className="py-6 px-3 text-center text-slate-400 italic"
                                >
                                  Belum ada mutasi debet/kredit di {monthLabel}.
                                </td>
                              </tr>
                            ) : (
                              husbandLedgerEntries.map((entry) => (
                                <tr key={`${entry.txType}-${entry.id}`}>
                                  <td className="py-2 px-2.5 text-slate-500 whitespace-nowrap align-top">
                                    {formatDateShort(entry.date)}
                                  </td>
                                  <td className="py-2 px-2.5 align-top">
                                    <div className="font-bold text-slate-900">{entry.title}</div>
                                    <span
                                      className={`text-[10px] font-semibold ${
                                        entry.txType === 'debit'
                                          ? 'text-emerald-600'
                                          : 'text-sky-600'
                                      }`}
                                    >
                                      {entry.txType === 'debit' ? 'Pendapatan' : entry.category}
                                    </span>
                                  </td>
                                  <td className="py-2 px-2.5 text-right font-bold text-emerald-600 whitespace-nowrap align-top">
                                    {entry.txType === 'debit' ? formatRupiah(entry.amount) : '-'}
                                  </td>
                                  <td className="py-2 px-2.5 text-right font-bold text-rose-600 whitespace-nowrap align-top">
                                    {entry.txType === 'credit' ? formatRupiah(entry.amount) : '-'}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      <div className="bg-sky-50/80 px-3.5 py-2.5 border-t border-sky-100 space-y-1 text-[11px] font-bold">
                        <div className="flex justify-between text-emerald-700">
                          <span>Total Debet (Pendapatan):</span>
                          <span>+{formatRupiah(totalHusbandIncome)}</span>
                        </div>
                        <div className="flex justify-between text-rose-700">
                          <span>Total Kredit (Pengeluaran):</span>
                          <span>-{formatRupiah(totalHusbandExpense)}</span>
                        </div>
                        <div className="flex justify-between text-slate-900 pt-1 border-t border-sky-200/70 text-xs">
                          <span>Sisa Saldo Akhir:</span>
                          <span>{formatRupiah(husbandBalance)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={isExportingHusbandImg}
                        onClick={handleDownloadHusbandLedgerImage}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors"
                      >
                        <ImageIcon className="w-4 h-4" />
                        <span>{isExportingHusbandImg ? 'Memproses...' : 'Simpan Image'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handlePrintHusbandLedgerPDF}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-sm transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Cetak / PDF</span>
                      </button>
                    </div>

                    {husbandLedgerImageUrl && (
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-700">
                            Gambar Laporan Siap Simpan
                          </span>
                          <span className="text-[10px] font-semibold text-sky-600">
                            Tekan & tahan → Simpan ke Foto
                          </span>
                        </div>
                        <img
                          src={husbandLedgerImageUrl}
                          alt={`Debet Kredit Suami ${monthLabel}`}
                          className="w-full rounded-xl border border-slate-200 shadow-xs"
                        />
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* ====================================================================
            MODAL 8: EDIT CATATAN HARIAN SUAMI
        ==================================================================== */}
        {editHusbandModal.isOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 block">
                    {editHusbandModal.txType === 'debit'
                      ? 'Edit Pendapatan (Debet)'
                      : 'Edit Pengeluaran (Kredit)'}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Edit Catatan Suami</h3>
                </div>
                <button
                  onClick={() => setEditHusbandModal((prev) => ({ ...prev, isOpen: false }))}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEditHusbandTransaction} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Keterangan *
                  </label>
                  <input
                    type="text"
                    required
                    value={editHusbandModal.title}
                    onChange={(e) =>
                      setEditHusbandModal({ ...editHusbandModal, title: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nominal (Rp) *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={editHusbandModal.amount}
                      onChange={(e) =>
                        setEditHusbandModal({
                          ...editHusbandModal,
                          amount: formatThousandsInput(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tanggal
                    </label>
                    <input
                      type="date"
                      required
                      value={editHusbandModal.date}
                      onChange={(e) =>
                        setEditHusbandModal({ ...editHusbandModal, date: e.target.value })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                {editHusbandModal.txType === 'credit' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kategori Pengeluaran
                    </label>
                    <select
                      value={editHusbandModal.category}
                      onChange={(e) =>
                        setEditHusbandModal({ ...editHusbandModal, category: e.target.value })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      {HUSBAND_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditHusbandModal((prev) => ({ ...prev, isOpen: false }))}
                    className="flex-1 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-sm"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ====================================================================
            CUSTOM CONFIRMATION DIALOG (PENGGANTI WINDOW.CONFIRM)
        ==================================================================== */}
        {confirmDialog.isOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-xs rounded-3xl p-5 shadow-2xl text-center">
              <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">{confirmDialog.title}</h3>
              <p className="text-xs text-slate-500 mb-5 leading-relaxed">{confirmDialog.message}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
                  className="flex-1 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDialog.onConfirm}
                  className="flex-1 py-2.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm"
                >
                  {confirmDialog.confirmText}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            BOTTOM NAVIGATION BAR (4 MENU UTAMA)
        ==================================================================== */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-white/95 backdrop-blur-md border-t border-rose-100 px-2 py-2 shadow-[0_-4px_20px_-6px_rgba(0,0,0,0.08)]">
          <div className="grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('plans')}
              className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition-colors ${
                activeTab === 'plans'
                  ? 'bg-rose-50 text-rose-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Calendar className="w-4 h-4 mb-0.5" />
              <span className="text-[10px]">Rencana</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('expenses')}
              className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition-colors ${
                activeTab === 'expenses'
                  ? 'bg-rose-50 text-rose-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Wallet className="w-4 h-4 mb-0.5" />
              <span className="text-[10px]">Riil Main</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('husband')}
              className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition-colors ${
                activeTab === 'husband'
                  ? 'bg-sky-50 text-sky-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <User className="w-4 h-4 mb-0.5" />
              <span className="text-[10px]">Harian Suami</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('wishlist')}
              className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition-colors ${
                activeTab === 'wishlist'
                  ? 'bg-rose-50 text-rose-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Heart className="w-4 h-4 mb-0.5" />
              <span className="text-[10px]">Wishlist</span>
            </button>
          </div>
        </nav>

        {/* ====================================================================
            MODAL 1: EDIT ANGGARAN BULANAN
        ==================================================================== */}
        {isBudgetModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                    Pengaturan Dana
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Anggaran Quality Time</h3>
                </div>
                <button
                  onClick={() => setIsBudgetModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveBudget} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Batas Anggaran ({AVAILABLE_MONTHS.find((m) => m.value === currentMonth)?.label})
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(formatThousandsInput(e.target.value))}
                    placeholder="Contoh: 1.500.000"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsBudgetModalOpen(false)}
                    className="flex-1 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm"
                  >
                    Simpan Anggaran
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODAL 2: TAMBAH / EDIT RENCANA RUTIN
        ==================================================================== */}
        {isPlanModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                    {editingPlanId ? 'Perbarui Agenda' : 'Agenda Baru'}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingPlanId ? 'Edit Rencana Main' : 'Tambah Rencana Main'}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setIsPlanModalOpen(false);
                    setEditingPlanId(null);
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddPlan} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Kegiatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={newPlanForm.title}
                    onChange={(e) => setNewPlanForm({ ...newPlanForm, title: e.target.value })}
                    placeholder="Contoh: Ngopi Sore & Jalan Santai"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Minggu Ke-
                    </label>
                    <select
                      value={newPlanForm.weekNumber}
                      onChange={(e) =>
                        setNewPlanForm({ ...newPlanForm, weekNumber: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      {WEEKS.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.label} ({w.rangeHint})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kategori
                    </label>
                    <select
                      value={newPlanForm.category}
                      onChange={(e) => setNewPlanForm({ ...newPlanForm, category: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tanggal Rencana
                    </label>
                    <input
                      type="date"
                      value={newPlanForm.plannedDate}
                      onChange={(e) =>
                        setNewPlanForm({ ...newPlanForm, plannedDate: e.target.value })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Jam (Opsional)
                    </label>
                    <input
                      type="time"
                      value={newPlanForm.plannedTime}
                      onChange={(e) =>
                        setNewPlanForm({ ...newPlanForm, plannedTime: e.target.value })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estimasi Biaya (Rp)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={newPlanForm.estimatedCost}
                    onChange={(e) =>
                      setNewPlanForm({
                        ...newPlanForm,
                        estimatedCost: formatThousandsInput(e.target.value),
                      })
                    }
                    placeholder="Contoh: 150.000"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan / Lokasi
                  </label>
                  <input
                    type="text"
                    value={newPlanForm.notes}
                    onChange={(e) => setNewPlanForm({ ...newPlanForm, notes: e.target.value })}
                    placeholder="Misal: Reservasi dulu atau bawa kamera"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlanModalOpen(false);
                      setEditingPlanId(null);
                    }}
                    className="flex-1 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm"
                  >
                    {editingPlanId ? 'Simpan Perubahan' : 'Simpan Rencana'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODAL 3: CATAT / EDIT PENGELUARAN RIIL
        ==================================================================== */}
        {realizeModal.isOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block">
                    {realizeModal.editingExpenseId
                      ? 'Perbarui Transaksi'
                      : realizeModal.isSpontaneous
                      ? 'Main Dadakan / Spontan'
                      : 'Realisasi Rencana'}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {realizeModal.editingExpenseId
                      ? 'Edit Pengeluaran Riil'
                      : 'Catat Pengeluaran Riil'}
                  </h3>
                </div>
                <button
                  onClick={() =>
                    setRealizeModal((prev) => ({
                      ...prev,
                      isOpen: false,
                      editingExpenseId: null,
                    }))
                  }
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveExpense} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Kegiatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={realizeModal.title}
                    onChange={(e) => setRealizeModal({ ...realizeModal, title: e.target.value })}
                    placeholder="Contoh: Makan Malam & Nonton"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Biaya Riil (Rp) *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={realizeModal.actualCost}
                      onChange={(e) =>
                        setRealizeModal({
                          ...realizeModal,
                          actualCost: formatThousandsInput(e.target.value),
                        })
                      }
                      placeholder="Contoh: 175.000"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tanggal Main *
                    </label>
                    <input
                      type="date"
                      required
                      value={realizeModal.actualDate}
                      onChange={(e) =>
                        setRealizeModal({ ...realizeModal, actualDate: e.target.value })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kategori
                    </label>
                    <select
                      value={realizeModal.category}
                      onChange={(e) =>
                        setRealizeModal({ ...realizeModal, category: e.target.value })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Sumber Dana
                    </label>
                    <select
                      value={realizeModal.paidBy}
                      onChange={(e) =>
                        setRealizeModal({ ...realizeModal, paidBy: e.target.value })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Rekening Bersama">Rekening Bersama</option>
                      <option value="Suami">Suami</option>
                      <option value="Istri">Istri</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={realizeModal.notes}
                    onChange={(e) => setRealizeModal({ ...realizeModal, notes: e.target.value })}
                    placeholder="Misal: Dapat diskon kartu / promo"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRealizeModal((prev) => ({
                        ...prev,
                        isOpen: false,
                        editingExpenseId: null,
                      }))
                    }
                    className="flex-1 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm"
                  >
                    {realizeModal.editingExpenseId ? 'Simpan Perubahan' : 'Simpan Pengeluaran'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODAL 4: TAMBAH WISHLIST BARU
        ==================================================================== */}
        {isWishlistModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                    Bucket List Berdua
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Tambah Ide Wishlist</h3>
                </div>
                <button
                  onClick={() => setIsWishlistModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddWishlist} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Tempat / Aktivitas Impian *
                  </label>
                  <input
                    type="text"
                    required
                    value={newWishlistForm.title}
                    onChange={(e) =>
                      setNewWishlistForm({ ...newWishlistForm, title: e.target.value })
                    }
                    placeholder="Contoh: Glamping Puncak atau Kafe Senja"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kategori
                    </label>
                    <select
                      value={newWishlistForm.category}
                      onChange={(e) =>
                        setNewWishlistForm({ ...newWishlistForm, category: e.target.value })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Prioritas
                    </label>
                    <select
                      value={newWishlistForm.priority}
                      onChange={(e) =>
                        setNewWishlistForm({ ...newWishlistForm, priority: e.target.value })
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Perkiraan Biaya (Rp)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={newWishlistForm.estimatedCost}
                    onChange={(e) =>
                      setNewWishlistForm({
                        ...newWishlistForm,
                        estimatedCost: formatThousandsInput(e.target.value),
                      })
                    }
                    placeholder="Contoh: 350.000"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Link Referensi (Google Maps / IG / TikTok)
                  </label>
                  <input
                    type="url"
                    value={newWishlistForm.referenceLink}
                    onChange={(e) =>
                      setNewWishlistForm({ ...newWishlistForm, referenceLink: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan Tambahan
                  </label>
                  <input
                    type="text"
                    value={newWishlistForm.notes}
                    onChange={(e) =>
                      setNewWishlistForm({ ...newWishlistForm, notes: e.target.value })
                    }
                    placeholder="Misal: Cocok pas tanggal merah"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsWishlistModalOpen(false)}
                    className="flex-1 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm"
                  >
                    Simpan Ide
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODAL 5: PROMOSI WISHLIST -> JADWALKAN KE MINGGU TERTENTU
        ==================================================================== */}
        {promoteModal.isOpen && promoteModal.wish && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                    Wujudkan Wishlist
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Jadwalkan ke Rencana</h3>
                </div>
                <button
                  onClick={() => setPromoteModal({ isOpen: false, wish: null, weekNumber: 1 })}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleConfirmPromoteWishlist} className="space-y-4">
                <div className="bg-rose-50/70 border border-rose-100 rounded-2xl p-3">
                  <div className="text-xs font-bold text-slate-900">{promoteModal.wish.title}</div>
                  <div className="text-[11px] text-rose-600 font-semibold mt-0.5">
                    Perkiraan Biaya: {formatRupiah(promoteModal.wish.estimatedCost)}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Masukkan ke Minggu Ke- ({AVAILABLE_MONTHS.find((m) => m.value === currentMonth)?.label})
                  </label>
                  <select
                    value={promoteModal.weekNumber}
                    onChange={(e) =>
                      setPromoteModal({ ...promoteModal, weekNumber: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    {WEEKS.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.label} ({w.rangeHint})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPromoteModal({ isOpen: false, wish: null, weekNumber: 1 })}
                    className="flex-1 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm"
                  >
                    Masukkan Rencana
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ====================================================================
            TOAST NOTIFICATION
        ==================================================================== */}
        {toast && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-xs w-full px-4 pointer-events-none">
            <div
              className={`px-4 py-2.5 rounded-2xl shadow-lg text-xs font-semibold text-center text-white ${
                toast.type === 'warning' ? 'bg-amber-600' : 'bg-slate-900'
              }`}
            >
              {toast.message}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}