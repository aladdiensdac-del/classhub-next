export interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
}

export interface PathQuizLevel {
  id: number;
  shortTitle: string;
  title: string;
  offsetClass: string;
  type: 'quiz';
  questions: QuizQuestion[];
}

export interface PathChestLevel {
  id: number;
  shortTitle: string;
  title: string;
  offsetClass: string;
  type: 'chest';
  rewardXp: number;
  rewardCoins: number;
}

export type PathLevel = PathQuizLevel | PathChestLevel;

export interface LeaderboardEntry {
  name: string;
  avatar: string;
  xp: number;
  streak: number;
  isMe: boolean;
}

export interface GamifiedProgress {
  xp: number;
  coins: number;
  streak: number;
  freeze: number;
  dailyXp: number;
  dailyTarget: number;
  unlockedLevel: number;
  completedLevels: Record<number, number>;
  chestClaimed: boolean;
}

export const INITIAL_GAMIFIED_PROGRESS: GamifiedProgress = {
  xp: 1250,
  coins: 240,
  streak: 7,
  freeze: 1,
  dailyXp: 20,
  dailyTarget: 50,
  unlockedLevel: 3,
  completedLevels: { 1: 3, 2: 2 },
  chestClaimed: false,
};

export const PATH_LEVELS: PathLevel[] = [
  {
    id: 1,
    shortTitle: '1. Bilangan',
    title: 'Operasi Bilangan',
    offsetClass: 'translate-x-0',
    type: 'quiz',
    questions: [
      { q: 'Berapakah hasil dari (-12) + 25 - 7?', options: ['4', '6', '8', '10'], correct: 1 },
      { q: 'Hasil dari 6 × (-4) + 30 adalah...', options: ['6', '-6', '14', '54'], correct: 0 },
      { q: 'Bentuk paling sederhana dari 18/24 adalah...', options: ['2/3', '3/4', '4/5', '6/8'], correct: 1 },
    ],
  },
  {
    id: 2,
    shortTitle: '2. Linear',
    title: 'Persamaan Linear',
    offsetClass: '-translate-x-10 sm:-translate-x-14',
    type: 'quiz',
    questions: [
      { q: 'Jika 2x + 4 = 12, berapakah nilai x?', options: ['2', '4', '6', '8'], correct: 1 },
      { q: 'Nilai y dari persamaan 3y - 5 = 16 adalah...', options: ['5', '6', '7', '8'], correct: 2 },
      { q: 'Jika x - 9 = -3, maka nilai 2x adalah...', options: ['6', '10', '12', '14'], correct: 2 },
    ],
  },
  {
    id: 3,
    shortTitle: '3. Logika',
    title: 'Logika & Himpunan',
    offsetClass: 'translate-x-10 sm:translate-x-14',
    type: 'quiz',
    questions: [
      {
        q: 'Jika A = {1, 2, 3} dan B = {2, 3, 4}, maka A ∩ B adalah...',
        options: ['{1, 4}', '{2, 3}', '{1, 2, 3, 4}', '{}'],
        correct: 1,
      },
      {
        q: 'Negasi dari pernyataan "Semua siswa rajin" adalah...',
        options: [
          'Tidak ada siswa rajin',
          'Sebagian siswa tidak rajin',
          'Semua siswa malas',
          'Hanya satu siswa rajin',
        ],
        correct: 1,
      },
      { q: 'Banyaknya himpunan bagian dari {a, b, c} adalah...', options: ['3', '6', '8', '9'], correct: 2 },
    ],
  },
  {
    id: 4,
    shortTitle: '4. Fungsi',
    title: 'Relasi & Fungsi',
    offsetClass: '-translate-x-8 sm:-translate-x-10',
    type: 'quiz',
    questions: [
      { q: 'Jika f(x) = 3x + 2, berapakah nilai f(4)?', options: ['10', '12', '14', '16'], correct: 2 },
      { q: 'Diketahui g(x) = x² - 5. Nilai g(3) adalah...', options: ['1', '4', '6', '9'], correct: 1 },
      { q: 'Jika f(x) = 2x - 1 dan f(a) = 9, nilai a adalah...', options: ['3', '4', '5', '6'], correct: 2 },
    ],
  },
  {
    id: 5,
    shortTitle: 'Peti Bab 1',
    title: 'Peti Hadiah Bab 1',
    offsetClass: 'translate-x-0',
    type: 'chest',
    rewardXp: 150,
    rewardCoins: 100,
  },
];

export const LIVE_SAMPLE_QUESTIONS: QuizQuestion[] = [
  { q: 'Berapakah hasil dari 15 × 4 - 12?', options: ['38', '42', '48', '52'], correct: 2 },
  { q: 'Planet terdekat dengan Matahari adalah...', options: ['Venus', 'Merkurius', 'Mars', 'Bumi'], correct: 1 },
  {
    q: 'Siapakah penulis novel "Laskar Pelangi"?',
    options: ['Tere Liye', 'Pramoedya', 'Andrea Hirata', 'Dee Lestari'],
    correct: 2,
  },
  { q: 'Satuan SI untuk gaya adalah...', options: ['Joule', 'Watt', 'Pascal', 'Newton'], correct: 3 },
  { q: 'Jika 3x = 27, maka nilai x + 5 adalah...', options: ['11', '12', '14', '15'], correct: 2 },
];

export const PHYSICS_QUESTIONS: QuizQuestion[] = [
  { q: 'Satuan SI untuk gaya adalah...', options: ['Joule', 'Watt', 'Pascal', 'Newton'], correct: 3 },
  {
    q: 'Benda bermassa 2 kg mengalami percepatan 4 m/s². Berapa gaya yang bekerja?',
    options: ['2 N', '6 N', '8 N', '16 N'],
    correct: 2,
  },
  { q: 'Satuan SI untuk energi atau usaha adalah...', options: ['Newton', 'Joule', 'Volt', 'Ampere'], correct: 1 },
  {
    q: 'Kecepatan cahaya di ruang hampa mendekati...',
    options: ['3 × 10⁶ m/s', '3 × 10⁸ m/s', '3 × 10¹⁰ m/s', '3 × 10⁴ m/s'],
    correct: 1,
  },
  {
    q: 'Hukum Newton yang menyatakan F = m × a adalah Hukum Newton ke-...',
    options: ['I', 'II', 'III', 'Gravitasi'],
    correct: 1,
  },
];

export const BASE_LEADERBOARD: Omit<LeaderboardEntry, 'isMe'>[] = [
  { name: 'Raka Pratama', avatar: 'R', xp: 1480, streak: 12 },
  { name: 'Siti Aulia', avatar: 'S', xp: 1190, streak: 9 },
  { name: 'Bima Sakti', avatar: 'B', xp: 980, streak: 5 },
  { name: 'Dina Lestari', avatar: 'D', xp: 840, streak: 3 },
];

const GAMIFIED_STORAGE_KEY = 'classhub_gamified_progress_v1';

export function loadGamifiedProgress(): GamifiedProgress {
  if (typeof window === 'undefined') return INITIAL_GAMIFIED_PROGRESS;
  try {
    const raw = window.localStorage.getItem(GAMIFIED_STORAGE_KEY);
    if (!raw) return INITIAL_GAMIFIED_PROGRESS;
    const saved = JSON.parse(raw) as Partial<GamifiedProgress>;
    return {
      xp: typeof saved.xp === 'number' ? saved.xp : INITIAL_GAMIFIED_PROGRESS.xp,
      coins: typeof saved.coins === 'number' ? saved.coins : INITIAL_GAMIFIED_PROGRESS.coins,
      streak: typeof saved.streak === 'number' ? saved.streak : INITIAL_GAMIFIED_PROGRESS.streak,
      freeze: typeof saved.freeze === 'number' ? saved.freeze : INITIAL_GAMIFIED_PROGRESS.freeze,
      dailyXp: typeof saved.dailyXp === 'number' ? saved.dailyXp : INITIAL_GAMIFIED_PROGRESS.dailyXp,
      dailyTarget: INITIAL_GAMIFIED_PROGRESS.dailyTarget,
      unlockedLevel:
        typeof saved.unlockedLevel === 'number'
          ? Math.max(1, Math.min(PATH_LEVELS.length, saved.unlockedLevel))
          : INITIAL_GAMIFIED_PROGRESS.unlockedLevel,
      completedLevels:
        saved.completedLevels && typeof saved.completedLevels === 'object'
          ? saved.completedLevels
          : INITIAL_GAMIFIED_PROGRESS.completedLevels,
      chestClaimed:
        typeof saved.chestClaimed === 'boolean'
          ? saved.chestClaimed
          : INITIAL_GAMIFIED_PROGRESS.chestClaimed,
    };
  } catch {
    return INITIAL_GAMIFIED_PROGRESS;
  }
}

export function saveGamifiedProgress(progress: GamifiedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GAMIFIED_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
