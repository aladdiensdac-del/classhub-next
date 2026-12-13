import {
  ClassHubState,
  StudentItem,
  TaskItem,
  TransactionItem,
  WeeklySchedule,
} from '@/domain/entities/classHub';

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

export const INITIAL_CLASSHUB_STATE: ClassHubState = {
  schedule: INITIAL_SCHEDULE,
  tasks: INITIAL_TASKS,
  transactions: INITIAL_TRANSACTIONS,
  students: INITIAL_STUDENTS,
  participants: INITIAL_PARTICIPANTS,
  groupCount: 3,
  generatedGroups: [],
  selectedIndividual: null,
};
