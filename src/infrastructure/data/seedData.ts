import {
  ClassHubState,
  CountdownEvent,
  LeagueBotMember,
  QuizProgressState,
  ShoutoutItem,
  StudentItem,
  TaskItem,
  TransactionItem,
  WeeklySchedule,
} from '@/domain/entities/classHub';
import { QUIZ_PACKS_BANK, STUDY_CARDS_BANK } from '@/infrastructure/data/quizQuestionBank';

export const INITIAL_QUIZ_PACKS = QUIZ_PACKS_BANK;
export const INITIAL_STUDY_CARDS = STUDY_CARDS_BANK;

export const INITIAL_SCHEDULE: WeeklySchedule = {
  Senin: {
    uniform: 'Seragam Putih Abu-abu',
    mapel: [
      { time: '07:00 - 07:45', subject: 'Upacara Bendera', teacher: 'Pembina Upacara', tag: 'Lapangan', colorVariant: 'yellow' },
      { time: '07:45 - 09:15', subject: 'Matematika Lanjut', teacher: 'Bpk. Ahmad Fauzi, S.Pd.', tag: 'Wajib', colorVariant: 'blue' },
      { time: '09:30 - 11:00', subject: 'Fisika', teacher: 'Ibu Ratna Sari, M.Pd.', tag: 'Lab', colorVariant: 'pink' },
      { time: '11:00 - 12:30', subject: 'Al-Islam & Kemuhammadiyahan', teacher: 'Ust. Ridwan, S.Ag.', tag: "Al-Qur'an", colorVariant: 'green' },
    ],
    piket: [
      { name: 'Qolbii (Kamu)', done: true },
      { name: 'Nadia Putri', done: true },
      { name: 'Rafi Pratama', done: false },
      { name: 'Siti Aisyah', done: false },
      { name: 'Dimas Saputra', done: false },
    ],
  },
  Selasa: {
    uniform: 'Seragam Putih Abu-abu',
    mapel: [
      { time: '07:00 - 08:30', subject: 'Kimia', teacher: 'Bpk. Hendra Wijaya, S.Si.', tag: 'Lab Kimia', colorVariant: 'green' },
      { time: '08:30 - 10:00', subject: 'Bahasa Inggris', teacher: 'Miss Dinda, S.Pd.', tag: 'Kelas', colorVariant: 'yellow' },
      { time: '10:15 - 11:45', subject: 'Biologi', teacher: 'Ibu Nurul Hidayah, M.Pd.', tag: 'Lab Biologi', colorVariant: 'blue' },
      { time: '12:30 - 14:00', subject: 'Sejarah Indonesia', teacher: 'Bpk. Bambang, S.Pd.', tag: 'Kelas', colorVariant: 'pink' },
    ],
    piket: [
      { name: 'Fajar Nugroho', done: false },
      { name: 'Zahra Amalia', done: false },
      { name: 'Alif Rahman', done: false },
      { name: 'Keisha Azzahra', done: false },
      { name: 'Bagas Adi', done: false },
    ],
  },
  Rabu: {
    uniform: 'Seragam Batik Muhammadiyah',
    mapel: [
      { time: '07:00 - 08:30', subject: 'PJOK (Olahraga)', teacher: 'Bpk. Doni Kurniawan, S.Or.', tag: 'Lapangan', colorVariant: 'pink' },
      { time: '08:30 - 10:00', subject: 'Bahasa Indonesia', teacher: 'Ibu Sri Wahyuni, S.Pd.', tag: 'Kelas', colorVariant: 'yellow' },
      { time: '10:15 - 11:45', subject: 'Matematika Wajib', teacher: 'Bpk. Ahmad Fauzi, S.Pd.', tag: 'Kelas', colorVariant: 'blue' },
      { time: '12:30 - 14:00', subject: 'Informatika', teacher: 'Bpk. Reza Pahlevi, S.Kom.', tag: 'Lab Komputer', colorVariant: 'green' },
    ],
    piket: [
      { name: 'Hana Pertiwi', done: false },
      { name: 'Ilham Maulana', done: false },
      { name: 'Nabila Syifa', done: false },
      { name: 'Rizky Ramadhan', done: false },
      { name: 'Tiara Kusuma', done: false },
    ],
  },
  Kamis: {
    uniform: 'Seragam Batik Muhammadiyah',
    mapel: [
      { time: '07:00 - 08:30', subject: 'Biologi', teacher: 'Ibu Nurul Hidayah, M.Pd.', tag: 'Kelas', colorVariant: 'green' },
      { time: '08:30 - 10:00', subject: 'Fisika', teacher: 'Ibu Ratna Sari, M.Pd.', tag: 'Kelas', colorVariant: 'blue' },
      { time: '10:15 - 11:45', subject: 'Bahasa Arab', teacher: 'Ust. Hasan Basri, Lc.', tag: 'Kelas', colorVariant: 'yellow' },
      { time: '12:30 - 14:00', subject: 'PPKn', teacher: 'Ibu Endang, S.Pd.', tag: 'Kelas', colorVariant: 'pink' },
    ],
    piket: [
      { name: 'Yoga Pratama', done: false },
      { name: 'Anisa Rahma', done: false },
      { name: 'Daffa Ardiansyah', done: false },
      { name: 'Salma Khairunnisa', done: false },
      { name: 'Farhan Kamil', done: false },
    ],
  },
  Jumat: {
    uniform: 'Seragam Hizbul Wathan (HW)',
    mapel: [
      { time: '07:00 - 07:45', subject: 'Kajian Jumat Pagi & Tadarus', teacher: 'Tim ISMUBA', tag: 'Masjid', colorVariant: 'green' },
      { time: '07:45 - 09:15', subject: 'Kimia', teacher: 'Bpk. Hendra Wijaya, S.Si.', tag: 'Kelas', colorVariant: 'yellow' },
      { time: '09:30 - 11:00', subject: 'Seni Budaya', teacher: 'Ibu Maya Sari, S.Sn.', tag: 'Kelas', colorVariant: 'pink' },
    ],
    piket: [
      { name: 'Galih Permana', done: false },
      { name: 'Putri Maharani', done: false },
      { name: 'Zaki Mubarak', done: false },
      { name: 'Alya Nabila', done: false },
      { name: 'Raka Aditya', done: false },
    ],
  },
  Sabtu: {
    uniform: 'Seragam Hizbul Wathan (HW)',
    mapel: [
      { time: '07:30 - 10:00', subject: 'Ekstrakurikuler Wajib (Pramuka/HW)', teacher: 'Pembina Ekstra', tag: 'Lapangan', colorVariant: 'yellow' },
      { time: '10:00 - 11:30', subject: 'Klub Studi & Pengembangan Diri', teacher: 'Wali Kelas', tag: 'Kelas', colorVariant: 'blue' },
    ],
    piket: [
      { name: 'Qolbii (Kamu)', done: false },
      { name: 'Zahra Amalia', done: false },
      { name: 'Ilham Maulana', done: false },
      { name: 'Anisa Rahma', done: false },
    ],
  },
};

export const INITIAL_TASKS: TaskItem[] = [
  { id: 1, subject: 'Fisika', desc: 'Laporan Praktikum Gerak Parabola', deadline: '2026-11-24', completed: false },
  { id: 2, subject: 'Kimia', desc: 'Soal Stoikiometri Hal 52', deadline: '2026-11-25', completed: false },
];

export const INITIAL_TRANSACTIONS: TransactionItem[] = [
  { id: 1, type: 'masuk', title: 'Iuran Kas Minggu ke-3', amount: 160000, date: '18 Nov 2026' },
  { id: 2, type: 'keluar', title: 'Beli 2 Spidol Boardmarker', amount: 35000, date: '19 Nov 2026' },
];

export const INITIAL_PARTICIPANTS: string[] = [
  'Qolbii',
  'Nadia Putri',
  'Rafi Pratama',
  'Siti Aisyah',
  'Dimas Saputra',
  'Fajar Nugroho',
  'Zahra Amalia',
  'Alif Rahman',
  'Keisha Azzahra',
];

const STUDENT_SEED: [string, StudentItem['gender']][] = [
  ['Qolbii', 'L'],
  ['Nadia Putri', 'P'],
  ['Rafi Pratama', 'L'],
  ['Siti Aisyah', 'P'],
  ['Dimas Saputra', 'L'],
  ['Fajar Nugroho', 'L'],
  ['Zahra Amalia', 'P'],
  ['Alif Rahman', 'L'],
  ['Keisha Azzahra', 'P'],
  ['Bagas Adi', 'L'],
  ['Hana Pertiwi', 'P'],
  ['Ilham Maulana', 'L'],
  ['Nabila Syifa', 'P'],
  ['Rizky Ramadhan', 'L'],
  ['Tiara Kusuma', 'P'],
  ['Yoga Pratama', 'L'],
  ['Anisa Rahma', 'P'],
  ['Daffa Ardiansyah', 'L'],
  ['Salma Khairunnisa', 'P'],
  ['Farhan Kamil', 'L'],
  ['Galih Permana', 'L'],
  ['Putri Maharani', 'P'],
  ['Zaki Mubarak', 'L'],
  ['Alya Nabila', 'P'],
  ['Raka Aditya', 'L'],
];

export const INITIAL_STUDENTS: StudentItem[] = STUDENT_SEED.map(([name, gender], idx) => ({
  id: idx + 1,
  name,
  nis: String(2425001 + idx),
  gender,
}));

export const INITIAL_COUNTDOWN_EVENTS: CountdownEvent[] = [
  {
    id: 1,
    title: 'UAS Semester Ganjil',
    date: '2026-12-16',
    category: 'ujian',
    note: 'Penilaian Akhir Semester Ganjil XI IPA',
  },
  {
    id: 2,
    title: 'Hari Ibu Nasional',
    date: '2026-12-22',
    category: 'nasional',
    note: 'Peringatan Hari Ibu ke-98',
  },
  {
    id: 3,
    title: 'Libur Semester Ganjil',
    date: '2026-12-26',
    category: 'libur',
    note: 'Libur akhir semester ganjil & pembagian rapor',
  },
  {
    id: 4,
    title: 'Tahun Baru 2027',
    date: '2027-01-01',
    category: 'libur',
    note: 'Hari Libur Nasional Tahun Baru Masehi',
  },
  {
    id: 5,
    title: "Isra Mi'raj Nabi Muhammad SAW",
    date: '2027-01-06',
    category: 'islami',
    note: '27 Rajab 1448 H',
  },
  {
    id: 6,
    title: 'Awal Ramadhan 1448 H',
    date: '2027-02-08',
    category: 'islami',
    note: '1 Ramadhan 1448 H (perkiraan kalender hijriah)',
  },
  {
    id: 7,
    title: 'UTS Semester Genap',
    date: '2027-03-01',
    category: 'ujian',
    note: 'Penilaian Tengah Semester Genap XI IPA',
  },
  {
    id: 8,
    title: 'Hari Raya Idul Fitri 1448 H',
    date: '2027-03-10',
    category: 'islami',
    note: '1 Syawal 1448 H',
  },
  {
    id: 9,
    title: 'Hari Pendidikan Nasional',
    date: '2027-05-02',
    category: 'nasional',
    note: 'Peringatan Hardiknas',
  },
  {
    id: 10,
    title: 'Hari Raya Idul Adha 1448 H',
    date: '2027-05-17',
    category: 'islami',
    note: '10 Dzulhijjah 1448 H',
  },
  {
    id: 11,
    title: 'Hari Lahir Pancasila',
    date: '2027-06-01',
    category: 'nasional',
    note: 'Hari Libur Nasional',
  },
  {
    id: 12,
    title: 'UAS Semester Genap (PAT)',
    date: '2027-06-07',
    category: 'ujian',
    note: 'Penilaian Akhir Tahun Kenaikan Kelas',
  },
  {
    id: 13,
    title: 'Tahun Baru Islam 1449 H',
    date: '2027-06-06',
    category: 'islami',
    note: '1 Muharram 1449 H',
  },
  {
    id: 14,
    title: 'Libur Kenaikan Kelas',
    date: '2027-06-21',
    category: 'libur',
    note: 'Libur akhir tahun ajaran 2026/2027',
  },
  {
    id: 15,
    title: 'Hari Kemerdekaan RI ke-82',
    date: '2027-08-17',
    category: 'nasional',
    note: 'Upacara HUT Kemerdekaan Republik Indonesia',
  },
  {
    id: 16,
    title: 'Maulid Nabi Muhammad SAW',
    date: '2027-08-15',
    category: 'islami',
    note: '12 Rabiul Awal 1449 H',
  },
  {
    id: 17,
    title: 'Hari Sumpah Pemuda',
    date: '2027-10-28',
    category: 'nasional',
    note: 'Peringatan Sumpah Pemuda',
  },
  {
    id: 18,
    title: 'Hari Pahlawan',
    date: '2027-11-10',
    category: 'nasional',
    note: 'Peringatan Hari Pahlawan Nasional',
  },
  {
    id: 19,
    title: 'Hari Guru Nasional',
    date: '2027-11-25',
    category: 'nasional',
    note: 'Peringatan Hari Guru & HUT PGRI',
  },
];

export const INITIAL_SHOUTOUTS: ShoutoutItem[] = [
  {
    id: 1,
    from: 'Nadia Putri',
    fromEmail: 'sekretaris@classhub.sch.id',
    to: 'Tim Piket Senin',
    message: 'Makasih banyak kelas sudah bersih dan rapi pagi ini!',
    colorVariant: 'yellow',
    createdAt: '07:10',
  },
  {
    id: 2,
    from: 'Rafi Pratama',
    fromEmail: 'siswa@classhub.sch.id',
    to: 'Qolbii',
    message: 'Semangat terus mimpin kelas XI IPA, sukses buat latihan Fisika hari ini!',
    colorVariant: 'blue',
    createdAt: '07:20',
  },
  {
    id: 3,
    from: 'Siti Aisyah',
    fromEmail: 'bendahara@classhub.sch.id',
    to: 'Semua XI IPA',
    message: 'Tetap kompak dan jaga kesehatan menjelang ujian ya teman-teman!',
    colorVariant: 'green',
    createdAt: '07:25',
  },
];

export const INITIAL_LEAGUE_PEERS: LeagueBotMember[] = [
  { id: 'peer-1', name: 'Nadia Putri', weeklyXp: 410, streak: 6 },
  { id: 'peer-2', name: 'Rafi Pratama', weeklyXp: 365, streak: 5 },
  { id: 'peer-3', name: 'Siti Aisyah', weeklyXp: 330, streak: 4 },
  { id: 'peer-4', name: 'Dimas Saputra', weeklyXp: 295, streak: 4 },
  { id: 'peer-5', name: 'Fajar Nugroho', weeklyXp: 260, streak: 3 },
  { id: 'peer-6', name: 'Zahra Amalia', weeklyXp: 230, streak: 3 },
  { id: 'peer-7', name: 'Alif Rahman', weeklyXp: 195, streak: 2 },
  { id: 'peer-8', name: 'Keisha Azzahra', weeklyXp: 170, streak: 2 },
  { id: 'peer-9', name: 'Bagas Adi', weeklyXp: 145, streak: 2 },
  { id: 'peer-10', name: 'Hana Pertiwi', weeklyXp: 120, streak: 1 },
  { id: 'peer-11', name: 'Ilham Maulana', weeklyXp: 95, streak: 1 },
  { id: 'peer-12', name: 'Nabila Syifa', weeklyXp: 80, streak: 1 },
  { id: 'peer-13', name: 'Rizky Ramadhan', weeklyXp: 60, streak: 1 },
  { id: 'peer-14', name: 'Tiara Kusuma', weeklyXp: 45, streak: 0 },
  { id: 'peer-15', name: 'Yoga Pratama', weeklyXp: 25, streak: 0 },
];

export const INITIAL_QUIZ_PROGRESS: QuizProgressState = {
  hearts: 5,
  lastHeartLostAt: null,
  lastHeartResetDate: '',
  streak: 0,
  lastGoalDate: null,
  streakFreezes: 1,
  dailyGoalCompletedDate: null,
  weeklyXp: 0,
  leagueTier: 'bronze',
  readStudyCardDates: {},
  completedPacksCount: 0,
};

export const INITIAL_KAS_TARGET = 500000;

export const INITIAL_CLASSHUB_STATE: ClassHubState = {
  schedule: INITIAL_SCHEDULE,
  tasks: INITIAL_TASKS,
  transactions: INITIAL_TRANSACTIONS,
  kasTarget: INITIAL_KAS_TARGET,
  students: INITIAL_STUDENTS,
  countdownEvents: INITIAL_COUNTDOWN_EVENTS,
  participants: INITIAL_PARTICIPANTS,
  groupCount: 3,
  generatedGroups: [],
  selectedIndividual: null,
  xp: 0,
  moodCheckIns: [],
  shoutouts: INITIAL_SHOUTOUTS,
  quizProgress: INITIAL_QUIZ_PROGRESS,
  studentProfiles: {},
};
