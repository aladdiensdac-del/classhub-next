import { DayName, Locale, RolePermissions, UserRole } from '@/domain/entities/classHub';

const DAY_LABELS: Record<Locale, Record<DayName, string>> = {
  id: {
    Senin: 'Senin',
    Selasa: 'Selasa',
    Rabu: 'Rabu',
    Kamis: 'Kamis',
    Jumat: 'Jumat',
    Sabtu: 'Sabtu',
  },
  en: {
    Senin: 'Monday',
    Selasa: 'Tuesday',
    Rabu: 'Wednesday',
    Kamis: 'Thursday',
    Jumat: 'Friday',
    Sabtu: 'Saturday',
  },
};

const ROLE_LABELS: Record<Locale, Record<UserRole, string>> = {
  id: {
    ketua: 'Ketua Kelas',
    bendahara: 'Bendahara',
    sekretaris: 'Sekretaris',
    siswa: 'Siswa (Lihat)',
  },
  en: {
    ketua: 'Class President',
    bendahara: 'Treasurer',
    sekretaris: 'Secretary',
    siswa: 'Student (View)',
  },
};

const UNIFORM_EN_MAP: Record<string, string> = {
  'Seragam Putih Abu-abu': 'White & Grey Uniform',
  'Seragam Batik Muhammadiyah': 'Muhammadiyah Batik Uniform',
  'Seragam Hizbul Wathan (HW)': 'Hizbul Wathan (HW) Scout Uniform',
};

const TAG_EN_MAP: Record<string, string> = {
  Lapangan: 'Field',
  Wajib: 'Required',
  Lab: 'Lab',
  "Al-Qur'an": "Al-Qur'an",
  'Lab Kimia': 'Chem Lab',
  Kelas: 'Class',
  'Lab Biologi': 'Bio Lab',
  'Lab Komputer': 'Computer Lab',
  Masjid: 'Mosque',
};

export function getDayLabel(day: DayName, locale: Locale): string {
  return DAY_LABELS[locale][day];
}

export function getRoleLabel(role: UserRole, locale: Locale): string {
  return ROLE_LABELS[locale][role];
}

export function getRoleAccessSummary(permissions: RolePermissions, locale: Locale): string {
  if (locale === 'en') {
    if (permissions.canEditAll) return 'Full access to all features';
    if (permissions.canEditKas) return 'Can manage Class Cash Book';
    if (permissions.canEditScheduleAndTasks) return 'Can manage Schedule & Tasks';
    return 'View-only mode (read-only)';
  }
  if (permissions.canEditAll) return 'Akses penuh semua fitur';
  if (permissions.canEditKas) return 'Bisa mengedit Buku Kas';
  if (permissions.canEditScheduleAndTasks) return 'Bisa mengatur Jadwal & Tugas';
  return 'Mode lihat saja (read-only)';
}

export function translateUniform(uniform: string, locale: Locale): string {
  if (locale === 'en') {
    return UNIFORM_EN_MAP[uniform] ?? uniform;
  }
  return uniform;
}

export function translateTag(cleanTag: string, locale: Locale): string {
  if (locale === 'en') {
    return TAG_EN_MAP[cleanTag] ?? cleanTag;
  }
  return cleanTag;
}

export const TRANSLATIONS = {
  id: {
    header: {
      boardPrefix: 'Mading',
      estBadge: 'Est. 2026',
      schoolName: 'SMA Muhammadiyah 1 Sleman',
      selectDayAria: 'Pilih hari',
      lightModeAria: 'Aktifkan mode terang',
      darkModeAria: 'Aktifkan mode gelap',
      lightModeTitle: 'Mode Terang',
      darkModeTitle: 'Mode Gelap',
    },
    nav: {
      menuTitle: 'Menu Fitur Kelas',
      ariaLabel: 'Navigasi Fitur',
      beranda: 'Beranda Kelas',
      berandaShort: 'Beranda',
      berandaDesc: 'Jadwal, piket & tugas',
      kas: 'Buku Kas Kelas',
      kasShort: 'Kas',
      kasDesc: 'Saldo, pemasukan & nota',
      kelompok: 'Spin Kelompok',
      kelompokShort: 'Spin',
      kelompokDesc: 'Bagi kelompok & pilih 1 orang',
      akun: 'Akun & Pengaturan',
      akunShort: 'Akun',
      akunDesc: 'Profil, bahasa & keluar',
      accessTitle: 'Hak Akses Akun',
      notSignedIn: 'Belum masuk',
    },
    auth: {
      title: 'Masuk ClassHub XI IPA',
      schoolName: 'SMA Muhammadiyah 1 Sleman',
      emailLabel: 'Email / Akun Kelas',
      emailPlaceholder: 'ketua@ / bendahara@ / sekretaris@ / siswa@',
      passwordLabel: 'Password',
      submitButton: 'Masuk ke Ruang Kelas',
      quickSelectTitle: 'Pilih cepat akun uji coba:',
      quickAccounts: {
        ketua: { label: 'Ketua Kelas', desc: 'Akses penuh semua fitur' },
        bendahara: { label: 'Bendahara', desc: 'Edit Buku Kas' },
        sekretaris: { label: 'Sekretaris', desc: 'Atur Jadwal & Tugas' },
        siswa: { label: 'Siswa Biasa', desc: 'Hanya lihat' },
      },
    },
    beranda: {
      activeBadge: 'Mading Kelas Aktif',
      academicYear: 'SMA Muh 1 Sleman • Tahun Ajaran 2026/2027',
      welcomeTitle: 'Halo! Selamat Datang di Kelas XI IPA',
      welcomeSubtitle:
        'Jangan lupa cek jadwal pelajaran, tugas mapel, seragam, dan piket hari ini!',
      uniformLabel: 'Seragam',
      scheduleTitle: 'Jadwal Pelajaran',
      readOnlyBadge: 'Hanya Lihat',
      addTaskBtn: 'Tugas',
      addSubjectBtn: 'Mapel',
      prevDayAria: 'Hari sebelumnya',
      nextDayAria: 'Hari berikutnya',
      backBtn: 'Back',
      nextBtn: 'Next',
      subjectPlaceholder: 'Mapel (misal: Fisika)',
      taskDescPlaceholder: 'Catatan tugas',
      saveBtn: 'Simpan',
      timePlaceholder: 'Jam (07:00 - 08:30)',
      subjectNamePlaceholder: 'Nama Mapel',
      teacherPlaceholder: 'Nama Guru',
      colors: {
        yellow: 'Kuning',
        blue: 'Biru',
        pink: 'Pink',
        green: 'Hijau',
      },
      updateBtn: 'Update',
      addBtn: 'Tambah',
      editAria: 'Edit',
      deleteAria: 'Hapus',
      markTaskDoneAria: 'Tandai tugas selesai',
      deleteTaskAria: 'Hapus tugas',
      otherDayTasksTitle: 'Tugas mapel hari lain:',
      piketTitle: 'Piket',
      piketDoneSuffix: 'Beres',
      piketHintEdit: 'Centang stiker nama petugas piket hari ini:',
      piketHintReadOnly:
        'Daftar petugas piket hari ini (hanya Sekretaris/Ketua yang bisa mencentang):',
      doneLabel: 'Selesai',
      notDoneLabel: 'Belum',
    },
    kas: {
      totalBalance: 'Total Saldo Kas',
      totalIncome: 'Total Pemasukan',
      totalExpense: 'Total Pengeluaran',
      recordTitle: 'Catat Nota Kas',
      txTypeAria: 'Tipe transaksi',
      incomeOption: 'Pemasukan (+)',
      expenseOption: 'Pengeluaran (-)',
      descPlaceholder: 'Keterangan',
      amountPlaceholder: 'Nominal (Rp)',
      saveBtn: 'Simpan',
      readOnlyPrefix: 'Hanya',
      treasurerRole: 'Bendahara',
      orWord: 'atau',
      presidentRole: 'Ketua Kelas',
      readOnlySuffix: 'yang dapat mencatat & mengubah Buku Kas.',
      historyTitle: 'Riwayat Buku Kas',
      deleteTxAria: 'Hapus transaksi',
    },
    kelompok: {
      badge: 'Spin Kelompok & Individu',
      readOnlyBadge: 'Hanya Ketua Kelas yang dapat mengubah & memutar',
      groupTitle: 'Spin Pembagian Kelompok XI IPA',
      individualTitle: 'Spin Pemilihan 1 Orang (Maju)',
      groupSubtitle: 'Masukkan nama peserta, pilih jumlah kelompok, lalu putar roda spin!',
      individualSubtitle:
        'Masukkan nama peserta, lalu putar roda untuk memilih 1 orang secara acak!',
      resetResultsBtn: 'Reset Hasil',
      modeGroupBtn: 'Bagi Kelompok',
      modeIndividualBtn: 'Pilih 1 Orang (Individu)',
      step1Title: '1. Daftar Peserta',
      clearBtn: 'Kosongkan',
      addPlaceholder: 'Nama peserta (pisahkan koma untuk banyak nama)',
      addBtn: 'Tambah',
      emptyParticipants: 'Belum ada peserta.',
      removeParticipantAria: 'Hapus',
      step2GroupTitle: '2. Jumlah Kelompok:',
      groupsUnit: 'Kelompok',
      manualLabel: 'Atur manual:',
      decreaseGroupAria: 'Kurangi jumlah kelompok',
      increaseGroupAria: 'Tambah jumlah kelompok',
      step2IndividualTitle: '2. Pengaturan Pilih 1 Orang',
      individualHint:
        'Cocok untuk menentukan siapa yang maju presentasi, membaca doa, atau menjawab soal!',
      removeAfterPickLabel: 'Keluarkan nama terpilih dari daftar setelah spin',
      step3TitlePrefix: '3. Roda Spin',
      wheelGroupLabel: 'Kelompok',
      wheelIndividualLabel: 'Individu',
      spinningPrefix: 'Mengacak:',
      spinningBtn: 'Sedang Memutar Roda...',
      spinGroupBtn: 'Putar & Bagi Kelompok!',
      spinIndividualBtn: 'Putar & Pilih 1 Orang!',
      readOnlySpinNotice: 'Hanya Ketua Kelas yang dapat memutar Spin',
      selectedBadge: 'Peserta Terpilih',
      selectedHint: 'Silakan maju ke depan atau jalankan giliranmu!',
      groupResultsTitle: 'Hasil Pembagian Kelompok',
      groupCardPrefix: 'Kelompok',
      membersUnit: 'Orang',
      defaultParticipantPrefix: 'Peserta',
    },
    akun: {
      badge: 'Profil & Pengaturan Akun',
      title: 'Akun Saya',
      subtitle: 'Kelola informasi peran, bahasa aplikasi, tampilan tema, dan sesi masuk Anda.',
      activeAccountTitle: 'Informasi Akun Aktif',
      emailLabel: 'Email Terdaftar',
      roleLabel: 'Peran Kelas',
      accessLevelLabel: 'Ringkasan Akses',
      permissionsTitle: 'Detail Hak Akses',
      permSchedule: 'Edit Jadwal, Tugas & Piket',
      permKas: 'Catat & Hapus Buku Kas',
      permSpin: 'Atur Peserta & Putar Spin',
      permAllowed: 'Diizinkan',
      permReadOnly: 'Hanya Lihat',
      languageTitle: 'Bahasa Aplikasi',
      languageDesc: 'Pilih bahasa antarmuka yang ingin digunakan di seluruh halaman ClassHub.',
      langIdLabel: 'Bahasa Indonesia',
      langIdDesc: 'Tampilan default dalam Bahasa Indonesia',
      langEnLabel: 'English',
      langEnDesc: 'Switch the entire app interface to English',
      themeTitle: 'Tema Tampilan',
      themeDesc: 'Sesuaikan kenyamanan mata dengan mode terang atau gelap.',
      lightMode: 'Mode Terang',
      darkMode: 'Mode Gelap',
      sessionTitle: 'Sesi & Keluar Akun',
      sessionDesc:
        'Ingin berganti peran (Ketua, Bendahara, Sekretaris, atau Siswa)? Keluar dari sesi saat ini untuk masuk kembali.',
      logoutBtn: 'Keluar / Ganti Akun',
    },
    toast: {
      languageChanged: 'Bahasa diubah ke Bahasa Indonesia',
      loggedOut: 'Anda telah keluar dari akun',
      openingDay: (dayLabel: string) => `Membuka jadwal hari ${dayLabel}`,
      emptyEmail: 'Email tidak boleh kosong',
      loginSuccess: (roleLabel: string) => `Berhasil masuk sebagai ${roleLabel}!`,
      denyPiket:
        'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat mengubah piket',
      piketNotFound: 'Petugas piket tidak ditemukan',
      piketDone: (name: string) => `${name} sudah piket!`,
      piketUpdated: (name: string) => `Status ${name} diubah`,
      denyScheduleAdd:
        'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat mengatur jadwal',
      scheduleRequired: 'Jam, nama mapel, dan guru wajib diisi',
      scheduleAdded: (subject: string, dayLabel: string) =>
        `Jadwal ${subject} ditambahkan ke hari ${dayLabel}!`,
      denyScheduleEdit:
        'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat mengubah jadwal',
      scheduleNotFound: 'Jadwal tidak ditemukan',
      scheduleUpdated: (subject: string) => `Jadwal ${subject} diperbarui!`,
      denyScheduleDelete:
        'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat menghapus jadwal',
      scheduleDeleted: (dayLabel: string) => `Jadwal hari ${dayLabel} dihapus`,
      denyTaskAdd:
        'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat menambah tugas',
      taskRequired: 'Lengkapi semua data tugas',
      taskAdded: 'Catatan tugas ditambahkan!',
      denyTaskToggle:
        'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat mengubah status tugas',
      taskUpdated: 'Status tugas diperbarui',
      denyTaskDelete:
        'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat menghapus tugas',
      taskDeleted: 'Tugas dihapus',
      denyKasAdd:
        'Akses ditolak: Hanya Bendahara atau Ketua Kelas yang dapat mencatat kas',
      kasInvalid: 'Keterangan wajib diisi dan nominal minimal Rp 500',
      kasAdded: 'Nota kas dicatat!',
      denyKasDelete:
        'Akses ditolak: Hanya Bendahara atau Ketua Kelas yang dapat menghapus nota kas',
      kasDeleted: 'Nota kas dihapus',
      denyParticipantsEdit:
        'Akses ditolak: Hanya Ketua Kelas yang dapat mengubah peserta spin',
      participantsEmpty: 'Masukkan minimal satu nama peserta',
      participantsDuplicate: 'Semua nama tersebut sudah ada di daftar peserta',
      participantsAdded: (count: number) => `${count} peserta ditambahkan!`,
      denyParticipantRemove:
        'Akses ditolak: Hanya Ketua Kelas yang dapat menghapus peserta',
      participantRemoved: 'Peserta dihapus',
      denyParticipantsClear:
        'Akses ditolak: Hanya Ketua Kelas yang dapat mengosongkan peserta',
      participantsCleared: 'Daftar peserta dikosongkan',
      denyGroupCount:
        'Akses ditolak: Hanya Ketua Kelas yang dapat mengubah jumlah kelompok',
      denySpinGroup:
        'Akses ditolak: Hanya Ketua Kelas yang dapat memutar spin kelompok',
      minParticipantsGroup: 'Minimal harus ada 2 peserta untuk dibagi kelompok',
      minGroupCount: 'Jumlah kelompok minimal 2',
      groupCountExceeds: (groupCount: number, participantCount: number) =>
        `Jumlah kelompok (${groupCount}) melebihi jumlah peserta (${participantCount})`,
      groupsGenerated: (participantCount: number, groupCount: number) =>
        `Berhasil membagi ${participantCount} peserta ke dalam ${groupCount} kelompok!`,
      denySpinReset:
        'Akses ditolak: Hanya Ketua Kelas yang dapat mereset hasil spin',
      spinReset: 'Hasil spin di-reset',
      denySpinIndividual: 'Akses ditolak: Hanya Ketua Kelas yang dapat memutar spin',
      minParticipantsSpin: 'Minimal harus ada 2 peserta untuk memutar spin',
      selectedWinner: (winner: string) => `Terpilih: ${winner}!`,
    },
  },
  en: {
    header: {
      boardPrefix: 'Board',
      estBadge: 'Est. 2026',
      schoolName: 'SMA Muhammadiyah 1 Sleman',
      selectDayAria: 'Select day',
      lightModeAria: 'Switch to light mode',
      darkModeAria: 'Switch to dark mode',
      lightModeTitle: 'Light Mode',
      darkModeTitle: 'Dark Mode',
    },
    nav: {
      menuTitle: 'Class Menu',
      ariaLabel: 'Feature Navigation',
      beranda: 'Class Home',
      berandaShort: 'Home',
      berandaDesc: 'Schedule, duty & tasks',
      kas: 'Class Cash Book',
      kasShort: 'Cash',
      kasDesc: 'Balance, income & notes',
      kelompok: 'Group Spinner',
      kelompokShort: 'Spin',
      kelompokDesc: 'Split groups & pick 1 person',
      akun: 'Account & Settings',
      akunShort: 'Account',
      akunDesc: 'Profile, language & log out',
      accessTitle: 'Account Access',
      notSignedIn: 'Not signed in',
    },
    auth: {
      title: 'Sign In to ClassHub XI IPA',
      schoolName: 'SMA Muhammadiyah 1 Sleman',
      emailLabel: 'Class Email / Account',
      emailPlaceholder: 'ketua@ / bendahara@ / sekretaris@ / siswa@',
      passwordLabel: 'Password',
      submitButton: 'Enter Classroom',
      quickSelectTitle: 'Quick select a demo account:',
      quickAccounts: {
        ketua: { label: 'Class President', desc: 'Full access to all features' },
        bendahara: { label: 'Treasurer', desc: 'Manage Cash Book' },
        sekretaris: { label: 'Secretary', desc: 'Manage Schedule & Tasks' },
        siswa: { label: 'Student', desc: 'View only' },
      },
    },
    beranda: {
      activeBadge: 'Active Class Board',
      academicYear: 'SMA Muh 1 Sleman • Academic Year 2026/2027',
      welcomeTitle: 'Hello! Welcome to XI IPA Class',
      welcomeSubtitle:
        "Don't forget to check today's class schedule, subject tasks, uniform, and cleaning duty!",
      uniformLabel: 'Uniform',
      scheduleTitle: 'Class Schedule',
      readOnlyBadge: 'View Only',
      addTaskBtn: 'Task',
      addSubjectBtn: 'Subject',
      prevDayAria: 'Previous day',
      nextDayAria: 'Next day',
      backBtn: 'Back',
      nextBtn: 'Next',
      subjectPlaceholder: 'Subject (e.g. Physics)',
      taskDescPlaceholder: 'Task notes',
      saveBtn: 'Save',
      timePlaceholder: 'Time (07:00 - 08:30)',
      subjectNamePlaceholder: 'Subject Name',
      teacherPlaceholder: 'Teacher Name',
      colors: {
        yellow: 'Yellow',
        blue: 'Blue',
        pink: 'Pink',
        green: 'Green',
      },
      updateBtn: 'Update',
      addBtn: 'Add',
      editAria: 'Edit',
      deleteAria: 'Delete',
      markTaskDoneAria: 'Mark task as completed',
      deleteTaskAria: 'Delete task',
      otherDayTasksTitle: 'Tasks for other days:',
      piketTitle: 'Cleaning Duty',
      piketDoneSuffix: 'Done',
      piketHintEdit: "Check off today's cleaning duty members:",
      piketHintReadOnly:
        "Today's cleaning duty roster (only Secretary/President can check off):",
      doneLabel: 'Done',
      notDoneLabel: 'Pending',
    },
    kas: {
      totalBalance: 'Total Cash Balance',
      totalIncome: 'Total Income',
      totalExpense: 'Total Expenses',
      recordTitle: 'Record Cash Entry',
      txTypeAria: 'Transaction type',
      incomeOption: 'Income (+)',
      expenseOption: 'Expense (-)',
      descPlaceholder: 'Description',
      amountPlaceholder: 'Amount (Rp)',
      saveBtn: 'Save',
      readOnlyPrefix: 'Only the',
      treasurerRole: 'Treasurer',
      orWord: 'or',
      presidentRole: 'Class President',
      readOnlySuffix: 'can record & edit the Class Cash Book.',
      historyTitle: 'Cash Book History',
      deleteTxAria: 'Delete transaction',
    },
    kelompok: {
      badge: 'Group & Individual Spinner',
      readOnlyBadge: 'Only the Class President can edit & spin',
      groupTitle: 'XI IPA Group Division Spinner',
      individualTitle: 'Pick 1 Person Spinner',
      groupSubtitle: 'Add participant names, choose group count, then spin the wheel!',
      individualSubtitle: 'Add participant names, then spin the wheel to pick 1 person randomly!',
      resetResultsBtn: 'Reset Results',
      modeGroupBtn: 'Split Groups',
      modeIndividualBtn: 'Pick 1 Person (Solo)',
      step1Title: '1. Participant List',
      clearBtn: 'Clear All',
      addPlaceholder: 'Participant names (separate with commas for multiple)',
      addBtn: 'Add',
      emptyParticipants: 'No participants yet.',
      removeParticipantAria: 'Remove',
      step2GroupTitle: '2. Number of Groups:',
      groupsUnit: 'Groups',
      manualLabel: 'Set manually:',
      decreaseGroupAria: 'Decrease group count',
      increaseGroupAria: 'Increase group count',
      step2IndividualTitle: '2. Single Pick Options',
      individualHint:
        'Great for picking who presents next, leads prayer, or answers a question!',
      removeAfterPickLabel: 'Remove selected name from the list after spinning',
      step3TitlePrefix: '3. Spin Wheel',
      wheelGroupLabel: 'Groups',
      wheelIndividualLabel: 'Solo',
      spinningPrefix: 'Shuffling:',
      spinningBtn: 'Spinning the Wheel...',
      spinGroupBtn: 'Spin & Split Groups!',
      spinIndividualBtn: 'Spin & Pick 1 Person!',
      readOnlySpinNotice: 'Only the Class President can spin the wheel',
      selectedBadge: 'Selected Participant',
      selectedHint: 'Please step forward or take your turn!',
      groupResultsTitle: 'Group Division Results',
      groupCardPrefix: 'Group',
      membersUnit: 'Members',
      defaultParticipantPrefix: 'Member',
    },
    akun: {
      badge: 'Profile & Account Settings',
      title: 'My Account',
      subtitle: 'Manage your role details, app language, theme appearance, and sign-in session.',
      activeAccountTitle: 'Active Account Info',
      emailLabel: 'Signed-in Email',
      roleLabel: 'Class Role',
      accessLevelLabel: 'Access Summary',
      permissionsTitle: 'Permission Details',
      permSchedule: 'Edit Schedule, Tasks & Duty',
      permKas: 'Record & Delete Cash Entries',
      permSpin: 'Manage Participants & Spin Wheel',
      permAllowed: 'Allowed',
      permReadOnly: 'View Only',
      languageTitle: 'App Language',
      languageDesc: 'Choose the interface language used across ClassHub.',
      langIdLabel: 'Bahasa Indonesia',
      langIdDesc: 'Default interface in Indonesian',
      langEnLabel: 'English',
      langEnDesc: 'Switch the entire app interface to English',
      themeTitle: 'Appearance Theme',
      themeDesc: 'Choose between light mode and dark mode for comfortable viewing.',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      sessionTitle: 'Session & Sign Out',
      sessionDesc:
        'Want to switch roles (President, Treasurer, Secretary, or Student)? Sign out of the current session to log in again.',
      logoutBtn: 'Log Out / Switch Account',
    },
    toast: {
      languageChanged: 'Language switched to English',
      loggedOut: 'You have been signed out',
      openingDay: (dayLabel: string) => `Viewing ${dayLabel}'s schedule`,
      emptyEmail: 'Email cannot be empty',
      loginSuccess: (roleLabel: string) => `Signed in as ${roleLabel}!`,
      denyPiket:
        'Access denied: Only Secretary or Class President can update cleaning duty',
      piketNotFound: 'Cleaning duty member not found',
      piketDone: (name: string) => `${name} completed cleaning duty!`,
      piketUpdated: (name: string) => `${name}'s status updated`,
      denyScheduleAdd:
        'Access denied: Only Secretary or Class President can manage schedules',
      scheduleRequired: 'Time, subject name, and teacher are required',
      scheduleAdded: (subject: string, dayLabel: string) =>
        `${subject} added to ${dayLabel}'s schedule!`,
      denyScheduleEdit:
        'Access denied: Only Secretary or Class President can edit schedules',
      scheduleNotFound: 'Schedule item not found',
      scheduleUpdated: (subject: string) => `${subject} schedule updated!`,
      denyScheduleDelete:
        'Access denied: Only Secretary or Class President can delete schedules',
      scheduleDeleted: (dayLabel: string) => `Deleted schedule item on ${dayLabel}`,
      denyTaskAdd: 'Access denied: Only Secretary or Class President can add tasks',
      taskRequired: 'Please complete all task fields',
      taskAdded: 'Task note added!',
      denyTaskToggle:
        'Access denied: Only Secretary or Class President can update task status',
      taskUpdated: 'Task status updated',
      denyTaskDelete:
        'Access denied: Only Secretary or Class President can delete tasks',
      taskDeleted: 'Task deleted',
      denyKasAdd:
        'Access denied: Only Treasurer or Class President can record cash entries',
      kasInvalid: 'Description is required and minimum amount is Rp 500',
      kasAdded: 'Cash entry recorded!',
      denyKasDelete:
        'Access denied: Only Treasurer or Class President can delete cash entries',
      kasDeleted: 'Cash entry deleted',
      denyParticipantsEdit:
        'Access denied: Only Class President can edit spin participants',
      participantsEmpty: 'Enter at least one participant name',
      participantsDuplicate: 'All entered names are already in the participant list',
      participantsAdded: (count: number) => `${count} participant(s) added!`,
      denyParticipantRemove:
        'Access denied: Only Class President can remove participants',
      participantRemoved: 'Participant removed',
      denyParticipantsClear:
        'Access denied: Only Class President can clear participants',
      participantsCleared: 'Participant list cleared',
      denyGroupCount:
        'Access denied: Only Class President can change the number of groups',
      denySpinGroup:
        'Access denied: Only Class President can spin group assignments',
      minParticipantsGroup: 'At least 2 participants are required to split groups',
      minGroupCount: 'Minimum number of groups is 2',
      groupCountExceeds: (groupCount: number, participantCount: number) =>
        `Group count (${groupCount}) exceeds participant count (${participantCount})`,
      groupsGenerated: (participantCount: number, groupCount: number) =>
        `Split ${participantCount} participants into ${groupCount} groups!`,
      denySpinReset: 'Access denied: Only Class President can reset spin results',
      spinReset: 'Spin results reset',
      denySpinIndividual: 'Access denied: Only Class President can spin the wheel',
      minParticipantsSpin: 'At least 2 participants are required to spin',
      selectedWinner: (winner: string) => `Selected: ${winner}!`,
    },
  },
} as const;
