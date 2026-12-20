import { LeagueTier, QuizPack, QuizQuestion, StudyCard } from '@/domain/entities/classHub';

export const TIER_QUESTION_COUNT: Record<LeagueTier, number> = {
  bronze: 10,
  silver: 15,
  gold: 20,
};

export const DAILY_QUIZ_QUESTION_COUNT = 10;

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically picks questions from a pack's 20-question pool based on BOTH
 * the student's current League Tier (bronze = 10 Dasar, silver = 15 Menengah,
 * gold = 20 Lanjut/HOTS) and the current calendar date (`YYYY-MM-DD`).
 * Moving up a league increases question count, raises difficulty, and changes the set.
 */
export function selectDailyQuestions(
  packId: string,
  pool: QuizQuestion[],
  dateYmd: string,
  tier: LeagueTier = 'bronze'
): QuizQuestion[] {
  const effectiveDate = dateYmd || '2026-12-20';
  const targetCount = TIER_QUESTION_COUNT[tier];

  // Tier-biased pool:
  // - bronze (10): focuses on the first 14 foundational/intermediate questions
  // - silver (15): includes intermediate + advanced questions (indices 3..19 + shuffled remainder)
  // - gold (20): full 20-question HOTS & comprehensive pool
  const tierPool =
    tier === 'bronze'
      ? pool.slice(0, Math.min(14, pool.length))
      : tier === 'silver'
        ? [...pool.slice(3), ...pool.slice(0, 3)]
        : [...pool];

  const rand = createSeededRandom(hashString(`${packId}::${tier}::${effectiveDate}`));
  const copy = [...tierPool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(targetCount, copy.length));
}

export function getDailyQuizPack(
  pack: QuizPack,
  dateYmd: string,
  tier: LeagueTier = 'bronze'
): QuizPack {
  return {
    ...pack,
    questions: selectDailyQuestions(pack.id, pack.questions, dateYmd, tier),
  };
}

export const QUIZ_PACKS_BANK: QuizPack[] = [
  {
    id: 'fisika-parabola',
    subject: 'Fisika',
    title: 'Gerak Parabola, Kinematika & Dinamika',
    description: '10 soal harian berganti otomatis seputar gerak parabola, hukum Newton, usaha, dan energi.',
    colorVariant: 'pink',
    questions: [
      {
        id: 'fp-1',
        question: 'Pada titik tertinggi lintasan gerak parabola, komponen kecepatan vertikal (vy) bernilai...',
        options: ['Sama dengan v0', 'Nol (0 m/s)', 'Maksimum', 'Sama dengan vx'],
        correctIndex: 1,
        explanation: 'Di titik tertinggi benda berhenti sesaat secara vertikal sehingga vy = 0 m/s, sementara vx tetap konstan.',
      },
      {
        id: 'fp-2',
        question: 'Sudut elevasi yang menghasilkan jarak tembak horizontal terjauh (tanpa hambatan udara) adalah...',
        options: ['30°', '45°', '60°', '90°'],
        correctIndex: 1,
        explanation: 'Karena R = (v0² sin 2θ) / g, nilai maksimum sin 2θ = 1 tercapai saat θ = 45°.',
      },
      {
        id: 'fp-3',
        question: 'Gerak parabola merupakan perpaduan dari dua jenis gerak, yaitu...',
        options: [
          'GLB horizontal & GLBB vertikal',
          'GLBB horizontal & GLB vertikal',
          'GLB horizontal & GLB vertikal',
          'GLBB horizontal & GLBB vertikal',
        ],
        correctIndex: 0,
        explanation: 'Pada sumbu X tidak ada percepatan (GLB), sedangkan pada sumbu Y dipengaruhi gravitasi g (GLBB).',
      },
      {
        id: 'fp-4',
        question: 'Sebuah bola dilempar dengan v0 = 20 m/s dan sudut 30° (g = 10 m/s²). Kecepatan vertikal awalnya (v0y) adalah...',
        options: ['5 m/s', '10 m/s', '15 m/s', '20 m/s'],
        correctIndex: 1,
        explanation: 'v0y = v0 · sin 30° = 20 · 0,5 = 10 m/s.',
      },
      {
        id: 'fp-5',
        question: 'Jika waktu untuk mencapai titik tertinggi adalah 2 detik, maka total waktu bola di udara hingga kembali ke tanah adalah...',
        options: ['2 detik', '3 detik', '4 detik', '6 detik'],
        correctIndex: 2,
        explanation: 'Lintasan parabola simetris, sehingga waktu total t_total = 2 × t_puncak = 4 detik.',
      },
      {
        id: 'fp-6',
        question: 'Sebuah benda bermassa 4 kg diberi gaya resultan 12 N. Percepatan benda tersebut adalah...',
        options: ['2 m/s²', '3 m/s²', '4 m/s²', '8 m/s²'],
        correctIndex: 1,
        explanation: 'Sesuai Hukum II Newton: a = F / m = 12 / 4 = 3 m/s².',
      },
      {
        id: 'fp-7',
        question: 'Energi kinetik sebuah benda bermassa 2 kg yang bergerak dengan kecepatan 5 m/s adalah...',
        options: ['10 J', '20 J', '25 J', '50 J'],
        correctIndex: 2,
        explanation: 'Ek = 1/2 · m · v² = 1/2 · 2 · 25 = 25 Joule.',
      },
      {
        id: 'fp-8',
        question: 'Satuan SI untuk besaran impuls adalah...',
        options: ['N·s', 'N/m', 'J/s', 'kg·m/s²'],
        correctIndex: 0,
        explanation: 'Impuls I = F · Δt memiliki satuan Newton-sekon (N·s), setara dengan kg·m/s.',
      },
      {
        id: 'fp-9',
        question: 'Benda bermassa 3 kg berada di ketinggian 10 m (g = 10 m/s²). Energi potensial gravitasinya adalah...',
        options: ['30 J', '100 J', '300 J', '3000 J'],
        correctIndex: 2,
        explanation: 'Ep = m · g · h = 3 · 10 · 10 = 300 Joule.',
      },
      {
        id: 'fp-10',
        question: 'Jika resultan gaya yang bekerja pada benda sama dengan nol, maka benda akan...',
        options: [
          'Selalu bergerak melingkar',
          'Diam atau bergerak lurus beraturan (GLB)',
          'Mengalami percepatan konstan',
          'Berhenti seketika',
        ],
        correctIndex: 1,
        explanation: 'Hukum I Newton (Kelembaman): jika ΣF = 0, benda tetap diam atau bergerak dengan kecepatan konstan.',
      },
      {
        id: 'fp-11',
        question: 'Usaha yang dilakukan gaya 20 N untuk memindahkan benda sejauh 5 m searah gaya adalah...',
        options: ['4 J', '25 J', '100 J', '200 J'],
        correctIndex: 2,
        explanation: 'W = F · s · cos 0° = 20 · 5 · 1 = 100 Joule.',
      },
      {
        id: 'fp-12',
        question: 'Sebuah pegas memiliki konstanta k = 200 N/m dan ditarik sejauh 0,1 m. Gaya pemulih pegas sebesar...',
        options: ['2 N', '20 N', '200 N', '2000 N'],
        correctIndex: 1,
        explanation: 'Hukum Hooke: F = k · Δx = 200 · 0,1 = 20 N.',
      },
      {
        id: 'fp-13',
        question: 'Momentum sebuah benda bermassa 5 kg yang bergerak 4 m/s adalah...',
        options: ['9 kg·m/s', '15 kg·m/s', '20 kg·m/s', '40 kg·m/s'],
        correctIndex: 2,
        explanation: 'Momentum p = m · v = 5 · 4 = 20 kg·m/s.',
      },
      {
        id: 'fp-14',
        question: 'Daya rata-rata mesin yang melakukan usaha 600 J dalam waktu 12 detik adalah...',
        options: ['25 Watt', '50 Watt', '72 Watt', '120 Watt'],
        correctIndex: 1,
        explanation: 'Daya P = W / t = 600 / 12 = 50 Watt.',
      },
      {
        id: 'fp-15',
        question: 'Pada gerak melingkar beraturan, arah percepatan sentripetal selalu menuju...',
        options: ['Menjauhi pusat lingkaran', 'Menuju pusat lingkaran', 'Searah kecepatan linier', 'Berlawanan arah jarum jam'],
        correctIndex: 1,
        explanation: 'Percepatan sentripetal (as = v²/R) selalu mengarah ke pusat lintasan lingkaran.',
      },
      {
        id: 'fp-16',
        question: '[HOTS] Dua benda A (2 kg, v = 6 m/s) dan B (4 kg, diam) bertumbukan tidak lenting sama sekali. Kecepatan keduanya setelah tumbukan adalah...',
        options: ['1 m/s', '2 m/s', '3 m/s', '4 m/s'],
        correctIndex: 1,
        explanation: 'Kekekalan momentum: (2×6 + 4×0) = (2+4)v′ → 12 = 6v′ → v′ = 2 m/s.',
      },
      {
        id: 'fp-17',
        question: '[HOTS] Sebuah peluru ditembakkan dengan v0 = 40 m/s dan sudut 45° (g = 10 m/s²). Jarak jangkauan maksimum horizontalnya adalah...',
        options: ['80 m', '120 m', '160 m', '200 m'],
        correctIndex: 2,
        explanation: 'R = (v0² sin 90°)/g = (1600 × 1)/10 = 160 meter.',
      },
      {
        id: 'fp-18',
        question: '[HOTS] Benda 2 kg jatuh bebas dari ketinggian 20 m (g = 10 m/s²). Kecepatannya tepat saat menyentuh tanah adalah...',
        options: ['10 m/s', '15 m/s', '20 m/s', '40 m/s'],
        correctIndex: 2,
        explanation: 'Kekekalan energi mekanik: v = √(2gh) = √(2×10×20) = √400 = 20 m/s.',
      },
      {
        id: 'fp-19',
        question: '[HOTS] Dua pegas identik k = 100 N/m disusun paralel lalu diberi beban 4 kg (g = 10 m/s²). Pertambahan panjang total sistem adalah...',
        options: ['0,1 m', '0,2 m', '0,4 m', '0,8 m'],
        correctIndex: 1,
        explanation: 'k_paralel = 100 + 100 = 200 N/m; Δx = F/k = (4×10)/200 = 0,2 m.',
      },
      {
        id: 'fp-20',
        question: '[HOTS] Sebuah roda berjari-jari 0,5 m berputar dengan kecepatan sudut 10 rad/s. Percepatan sentripetal di tepi roda adalah...',
        options: ['5 m/s²', '25 m/s²', '50 m/s²', '100 m/s²'],
        correctIndex: 2,
        explanation: 'as = ω² · R = 10² × 0,5 = 100 × 0,5 = 50 m/s².',
      },
    ],
  },
  {
    id: 'kimia-stoikiometri',
    subject: 'Kimia',
    title: 'Stoikiometri, Mol & Larutan',
    description: '10 soal harian berganti otomatis tentang konsep mol, pH larutan, ikatan kimia, dan termokimia.',
    colorVariant: 'green',
    questions: [
      {
        id: 'ks-1',
        question: 'Volume 1 mol gas ideal pada keadaan standar (STP: 0°C, 1 atm) adalah...',
        options: ['11,2 liter', '22,4 liter', '24,0 liter', '44,8 liter'],
        correctIndex: 1,
        explanation: 'Pada kondisi STP, 1 mol gas apa pun memiliki volume molar sebesar 22,4 liter.',
      },
      {
        id: 'ks-2',
        question: 'Massa molar (Mr) dari molekul air (H₂O) dengan Ar H = 1 dan Ar O = 16 adalah...',
        options: ['17 g/mol', '18 g/mol', '20 g/mol', '34 g/mol'],
        correctIndex: 1,
        explanation: 'Mr H₂O = (2 × 1) + 16 = 18 g/mol.',
      },
      {
        id: 'ks-3',
        question: 'Jumlah partikel dalam 1 mol zat dinyatakan oleh bilangan Avogadro sebesar...',
        options: ['6,02 × 10²²', '6,02 × 10²³', '3,01 × 10²³', '1,20 × 10²⁴'],
        correctIndex: 1,
        explanation: '1 mol zat mengandung tepat 6,02 × 10²³ partikel (atom, molekul, atau ion).',
      },
      {
        id: 'ks-4',
        question: 'Berapa mol yang terdapat dalam 36 gram air (Mr H₂O = 18)?',
        options: ['0,5 mol', '1 mol', '2 mol', '4 mol'],
        correctIndex: 2,
        explanation: 'n = massa / Mr = 36 / 18 = 2 mol.',
      },
      {
        id: 'ks-5',
        question: 'Pereaksi yang habis terlebih dahulu dalam suatu reaksi kimia disebut...',
        options: ['Pereaksi sisa', 'Pereaksi pembatas', 'Katalisator', 'Produk utama'],
        correctIndex: 1,
        explanation: 'Pereaksi pembatas menentukan jumlah maksimum produk yang dapat terbentuk karena habis lebih dulu.',
      },
      {
        id: 'ks-6',
        question: 'Larutan HCl 0,01 M merupakan asam kuat. Nilai pH larutan tersebut adalah...',
        options: ['1', '2', '3', '12'],
        correctIndex: 1,
        explanation: '[H⁺] = 10⁻² M, sehingga pH = -log(10⁻²) = 2.',
      },
      {
        id: 'ks-7',
        question: 'Reaksi kimia yang melepaskan kalor dari sistem ke lingkungan disebut reaksi...',
        options: ['Endoterm', 'Eksoterm', 'Reduksi', 'Hidrolisis'],
        correctIndex: 1,
        explanation: 'Reaksi eksoterm melepaskan energi panas ke lingkungan sehingga nilai ΔH bertanda negatif.',
      },
      {
        id: 'ks-8',
        question: 'Ikatan yang terbentuk akibat serah terima elektron antara logam dan nonlogam adalah...',
        options: ['Ikatan kovalen', 'Ikatan ion', 'Ikatan hidrogen', 'Ikatan logam'],
        correctIndex: 1,
        explanation: 'Ikatan ion terbentuk melalui gaya elektrostatis antara kation (melepas elektron) dan anion (menerima elektron).',
      },
      {
        id: 'ks-9',
        question: 'Molaritas larutan yang dibuat dari 0,5 mol NaCl dalam 250 mL larutan adalah...',
        options: ['0,5 M', '1,0 M', '2,0 M', '4,0 M'],
        correctIndex: 2,
        explanation: 'M = n / V(L) = 0,5 / 0,25 = 2,0 M.',
      },
      {
        id: 'ks-10',
        question: 'Fungsi katalis dalam suatu reaksi kimia adalah...',
        options: [
          'Menaikkan energi aktivasi',
          'Menurunkan energi aktivasi agar reaksi lebih cepat',
          'Mengubah hasil akhir reaksi',
          'Menambah massa pereaksi',
        ],
        correctIndex: 1,
        explanation: 'Katalis mempercepat laju reaksi dengan menyediakan jalur alternatif berenergi aktivasi lebih rendah.',
      },
      {
        id: 'ks-11',
        question: 'Bilangan oksidasi unsur bebas seperti O₂, Fe, dan Cl₂ selalu bernilai...',
        options: ['-1', '0', '+1', '+2'],
        correctIndex: 1,
        explanation: 'Setiap unsur bebas yang tidak berikatan dengan unsur lain memiliki bilangan oksidasi 0.',
      },
      {
        id: 'ks-12',
        question: 'Rumus kimia dari senyawa asam sulfat adalah...',
        options: ['HCl', 'HNO₃', 'H₂SO₄', 'CH₃COOH'],
        correctIndex: 2,
        explanation: 'Asam sulfat memiliki rumus molekul H₂SO₄.',
      },
      {
        id: 'ks-13',
        question: 'Larutan penyangga (buffer) memiliki sifat utama yaitu...',
        options: [
          'Selalu memiliki pH = 7',
          'Mempertahankan pH saat ditambah sedikit asam/basa',
          'Tidak dapat menghantarkan listrik',
          'Selalu berwarna merah pada lakmus',
        ],
        correctIndex: 1,
        explanation: 'Larutan penyangga mampu menjaga kestabilan pH terhadap penambahan sedikit asam, basa, atau pengenceran.',
      },
      {
        id: 'ks-14',
        question: 'Massa molar (Mr) dari CO₂ (Ar C = 12, O = 16) adalah...',
        options: ['28 g/mol', '32 g/mol', '44 g/mol', '48 g/mol'],
        correctIndex: 2,
        explanation: 'Mr CO₂ = 12 + (2 × 16) = 44 g/mol.',
      },
      {
        id: 'ks-15',
        question: 'Menurut teori asam-basa Brønsted-Lowry, asam adalah spesi yang berperan sebagai...',
        options: ['Penerima proton (H⁺)', 'Pendonor proton (H⁺)', 'Pendonor pasangan elektron', 'Penghasil ion OH⁻'],
        correctIndex: 1,
        explanation: 'Brønsted-Lowry mendefinisikan asam sebagai donor proton (H⁺) dan basa sebagai akseptor proton.',
      },
      {
        id: 'ks-16',
        question: '[HOTS] Sebanyak 100 mL larutan NaOH 0,1 M dinetralkan tepat oleh 50 mL larutan HCl. Konsentrasi HCl tersebut adalah...',
        options: ['0,05 M', '0,1 M', '0,2 M', '0,4 M'],
        correctIndex: 2,
        explanation: 'M1·V1 = M2·V2 → 0,1 × 100 = M2 × 50 → M2 = 0,2 M.',
      },
      {
        id: 'ks-17',
        question: '[HOTS] Nilai pH dari larutan Ca(OH)₂ 0,005 M (basa kuat bervalensi 2) adalah...',
        options: ['2', '11', '12', '13'],
        correctIndex: 2,
        explanation: '[OH⁻] = 2 × 0,005 = 0,01 = 10⁻² M → pOH = 2 → pH = 14 - 2 = 12.',
      },
      {
        id: 'ks-18',
        question: '[HOTS] Pada reaksi N₂ + 3H₂ ⇌ 2NH₃ (ΔH = -92 kJ), jika suhu dinaikkan maka kesetimbangan akan bergeser ke...',
        options: ['Kanan (produk)', 'Kiri (reaktan)', 'Tidak bergeser', 'Terhenti'],
        correctIndex: 1,
        explanation: 'Sesuai asas Le Chatelier, kenaikan suhu menggeser kesetimbangan ke arah endoterm (kiri).',
      },
      {
        id: 'ks-19',
        question: '[HOTS] Jika 4,4 gram gas CO₂ (Mr = 44) diukur pada keadaan STP, maka volumenya adalah...',
        options: ['1,12 liter', '2,24 liter', '4,48 liter', '22,4 liter'],
        correctIndex: 1,
        explanation: 'n = 4,4 / 44 = 0,1 mol → V_STP = 0,1 × 22,4 = 2,24 liter.',
      },
      {
        id: 'ks-20',
        question: '[HOTS] Bilangan oksidasi atom Mn dalam ion permanganat (MnO₄⁻) adalah...',
        options: ['+4', '+5', '+6', '+7'],
        correctIndex: 3,
        explanation: 'Mn + 4(-2) = -1 → Mn - 8 = -1 → Mn = +7.',
      },
    ],
  },
  {
    id: 'matematika-tingkat-lanjut',
    subject: 'Matematika Tingkat Lanjut',
    title: 'Turunan, Limit, Matriks & Polinomial',
    description: '10 soal harian berganti otomatis untuk Matematika Tingkat Lanjut kelas XI IPA.',
    colorVariant: 'blue',
    questions: [
      {
        id: 'mt-1',
        question: 'Turunan pertama dari f(x) = 3x² + 4x - 7 adalah...',
        options: ['6x + 4', '3x + 4', '6x - 7', '6x² + 4'],
        correctIndex: 0,
        explanation: "Dengan aturan pangkat: f'(x) = 2·3x¹ + 4 - 0 = 6x + 4.",
      },
      {
        id: 'mt-2',
        question: 'Turunan pertama dari konstanta f(x) = 12 adalah...',
        options: ['12', '1', '0', '12x'],
        correctIndex: 2,
        explanation: 'Laju perubahan suatu konstanta selalu 0, sehingga turunan konstanta adalah 0.',
      },
      {
        id: 'mt-3',
        question: "Jika f(x) = x³, maka nilai f'(2) adalah...",
        options: ['6', '8', '12', '16'],
        correctIndex: 2,
        explanation: "f'(x) = 3x², maka f'(2) = 3(2²) = 3 × 4 = 12.",
      },
      {
        id: 'mt-4',
        question: 'Syarat agar suatu fungsi f(x) mencapai titik stasioner adalah...',
        options: ['f(x) = 0', "f'(x) = 0", "f'(x) > 0", "f'(x) < 0"],
        correctIndex: 1,
        explanation: "Titik stasioner terjadi ketika gradien garis singgung mendatar, yaitu f'(x) = 0.",
      },
      {
        id: 'mt-5',
        question: 'Gradien garis singgung kurva y = x² + 2x di titik dengan absis x = 1 adalah...',
        options: ['2', '3', '4', '5'],
        correctIndex: 2,
        explanation: "m = y'(1) = 2(1) + 2 = 4.",
      },
      {
        id: 'mt-6',
        question: 'Determinan dari matriks A = [[3, 2], [1, 4]] adalah...',
        options: ['8', '10', '12', '14'],
        correctIndex: 1,
        explanation: 'det(A) = (3 × 4) - (2 × 1) = 12 - 2 = 10.',
      },
      {
        id: 'mt-7',
        question: 'Nilai dari lim (x → 3) (x² - 9) / (x - 3) adalah...',
        options: ['0', '3', '6', '9'],
        correctIndex: 2,
        explanation: 'Faktorkan: (x - 3)(x + 3)/(x - 3) = x + 3 → substitusi x = 3 menghasilkan 6.',
      },
      {
        id: 'mt-8',
        question: 'Sisa pembagian polinomial P(x) = x³ - 2x + 5 oleh (x - 2) adalah...',
        options: ['5', '7', '9', '11'],
        correctIndex: 2,
        explanation: 'Teorema Sisa: P(2) = 2³ - 2(2) + 5 = 8 - 4 + 5 = 9.',
      },
      {
        id: 'mt-9',
        question: 'Jika vektor u = (3, 4), maka panjang (magnitudo) vektor |u| adalah...',
        options: ['5', '7', '12', '25'],
        correctIndex: 0,
        explanation: '|u| = √(3² + 4²) = √(9 + 16) = √25 = 5.',
      },
      {
        id: 'mt-10',
        question: 'Hasil kali titik (dot product) dari vektor a = (2, 3) dan b = (4, -1) adalah...',
        options: ['5', '8', '11', '-5'],
        correctIndex: 0,
        explanation: 'a · b = (2 × 4) + (3 × -1) = 8 - 3 = 5.',
      },
      {
        id: 'mt-11',
        question: 'Nilai dari sin 30° + cos 60° adalah...',
        options: ['0', '0,5', '1', '√3'],
        correctIndex: 2,
        explanation: 'sin 30° = 1/2 dan cos 60° = 1/2, sehingga 1/2 + 1/2 = 1.',
      },
      {
        id: 'mt-12',
        question: 'Derajat dari polinomial P(x) = 4x⁵ - 3x³ + 2x - 9 adalah...',
        options: ['3', '4', '5', '9'],
        correctIndex: 2,
        explanation: 'Derajat polinomial adalah pangkat tertinggi dari variabel x, yaitu 5.',
      },
      {
        id: 'mt-13',
        question: 'Jika matriks A berordo 2×3 dan matriks B berordo 3×4, maka hasil kali A×B berordo...',
        options: ['2×4', '3×3', '4×2', '3×4'],
        correctIndex: 0,
        explanation: 'Perkalian matriks (m×n) · (n×p) menghasilkan matriks berordo m×p = 2×4.',
      },
      {
        id: 'mt-14',
        question: 'Persamaan lingkaran yang berpusat di O(0, 0) dengan jari-jari r = 5 adalah...',
        options: ['x² + y² = 5', 'x² + y² = 10', 'x² + y² = 25', '(x - 5)² + y² = 25'],
        correctIndex: 2,
        explanation: 'Persamaan lingkaran pusat (0, 0) adalah x² + y² = r² = 25.',
      },
      {
        id: 'mt-15',
        question: 'Bilangan imajiner i didefinisikan sebagai √(-1). Nilai dari i² adalah...',
        options: ['1', '-1', '0', 'i'],
        correctIndex: 1,
        explanation: 'Karena i = √(-1), maka i² = -1.',
      },
      {
        id: 'mt-16',
        question: '[HOTS] Nilai maksimum dari fungsi f(x) = -x² + 6x - 5 adalah...',
        options: ['3', '4', '5', '9'],
        correctIndex: 1,
        explanation: "f'(x) = -2x + 6 = 0 → x = 3; f(3) = -9 + 18 - 5 = 4.",
      },
      {
        id: 'mt-17',
        question: '[HOTS] Jika matriks A = [[2, 1], [5, 3]], maka determinan dari matriks invers A⁻¹ adalah...',
        options: ['1', '2', '3', '1/6'],
        correctIndex: 0,
        explanation: 'det(A) = (2×3) - (1×5) = 1, maka det(A⁻¹) = 1 / det(A) = 1.',
      },
      {
        id: 'mt-18',
        question: '[HOTS] Nilai dari lim (x → ∞) (4x² + 3x - 1) / (2x² - 5x + 7) adalah...',
        options: ['0', '1', '2', '4'],
        correctIndex: 2,
        explanation: 'Untuk pangkat tertinggi sama, limit tak hingga adalah rasio koefisien pangkat tertinggi: 4 / 2 = 2.',
      },
      {
        id: 'mt-19',
        question: '[HOTS] Jika f(x) = (2x + 1)³, maka nilai turunan f\'(1) dengan aturan rantai adalah...',
        options: ['18', '27', '54', '81'],
        correctIndex: 2,
        explanation: "f'(x) = 3(2x + 1)² · 2 = 6(2x + 1)² → f'(1) = 6 × 3² = 54.",
      },
      {
        id: 'mt-20',
        question: '[HOTS] Dua vektor u = (2, k) dan v = (6, -3) saling tegak lurus. Nilai k adalah...',
        options: ['2', '3', '4', '-4'],
        correctIndex: 2,
        explanation: 'Tegak lurus berarti u · v = 0 → 12 - 3k = 0 → k = 4.',
      },
    ],
  },
  {
    id: 'biologi-sel-genetika',
    subject: 'Biologi',
    title: 'Sel, Metabolisme & Sistem Organ',
    description: '10 soal harian berganti otomatis tentang organel sel, enzim, fotosintesis, dan sistem tubuh manusia.',
    colorVariant: 'yellow',
    questions: [
      {
        id: 'bio-1',
        question: 'Organel sel yang berfungsi sebagai tempat respirasi seluler dan penghasil energi (ATP) adalah...',
        options: ['Ribosom', 'Mitokondria', 'Lisosom', 'Badan Golgi'],
        correctIndex: 1,
        explanation: 'Mitokondria dijuluki "powerhouse of the cell" karena menghasilkan sebagian besar ATP melalui respirasi aerob.',
      },
      {
        id: 'bio-2',
        question: 'Organel yang hanya ditemukan pada sel tumbuhan dan berperan dalam fotosintesis adalah...',
        options: ['Sentriol', 'Kloroplas', 'Lisosom', 'Membran plasma'],
        correctIndex: 1,
        explanation: 'Kloroplas mengandung pigmen klorofil untuk menangkap energi cahaya saat fotosintesis.',
      },
      {
        id: 'bio-3',
        question: 'Perpindahan molekul air melalui membran semipermeabel dari konsentrasi rendah ke tinggi zat terlarut disebut...',
        options: ['Difusi', 'Osmosis', 'Endositosis', 'Fagositosis'],
        correctIndex: 1,
        explanation: 'Osmosis adalah difusi khusus molekul air melewati membran semipermeabel.',
      },
      {
        id: 'bio-4',
        question: 'Jaringan tumbuhan yang berfungsi mengangkut air dan mineral dari akar ke daun adalah...',
        options: ['Floem', 'Xilem', 'Kolenkim', 'Epidermis'],
        correctIndex: 1,
        explanation: 'Xilem mengangkut air dan unsur hara dari akar ke daun, sedangkan floem mengangkut hasil fotosintesis.',
      },
      {
        id: 'bio-5',
        question: 'Bagian jantung manusia yang memompa darah kaya oksigen ke seluruh tubuh adalah...',
        options: ['Serambi kanan', 'Serambi kiri', 'Bilik kanan', 'Bilik kiri'],
        correctIndex: 3,
        explanation: 'Bilik kiri (ventrikel kiri) memiliki dinding otot paling tebal untuk memompa darah ke aorta menuju seluruh tubuh.',
      },
      {
        id: 'bio-6',
        question: 'Enzim amilase (ptialin) di rongga mulut berfungsi memecah amilum menjadi...',
        options: ['Asam amino', 'Maltosa', 'Asam lemak', 'Pepton'],
        correctIndex: 1,
        explanation: 'Enzim ptialin pada air liur menghidrolisis pati (amilum) menjadi gula sederhana maltosa.',
      },
      {
        id: 'bio-7',
        question: 'Pertukaran gas oksigen (O₂) dan karbon dioksida (CO₂) di paru-paru terjadi pada...',
        options: ['Trakea', 'Bronkus', 'Alveolus', 'Laring'],
        correctIndex: 2,
        explanation: 'Alveolus berdinding sangat tipis dan dikelilingi kapiler darah untuk difusi gas O₂ dan CO₂.',
      },
      {
        id: 'bio-8',
        question: 'Unit fungsional terkecil penyusun ginjal yang berperan dalam penyaringan darah adalah...',
        options: ['Neuron', 'Nefron', 'Alveolus', 'Vili'],
        correctIndex: 1,
        explanation: 'Nefron terdiri atas glomerulus, kapsula Bowman, dan tubulus untuk filtrasi, reabsorpsi, dan augmentasi.',
      },
      {
        id: 'bio-9',
        question: 'Sel darah yang berperan utama dalam proses pembekuan darah saat terjadi luka adalah...',
        options: ['Eritrosit', 'Leukosit', 'Trombosit', 'Plasma darah'],
        correctIndex: 2,
        explanation: 'Trombosit (keping darah) melepaskan trombokinase untuk membentuk benang fibrin penutup luka.',
      },
      {
        id: 'bio-10',
        question: 'Ribosom di dalam sel memiliki peran utama dalam proses...',
        options: ['Sintesis protein', 'Pencernaan intraseluler', 'Pembentukan membran', 'Penyimpanan cadangan air'],
        correctIndex: 0,
        explanation: 'Ribosom menerjemahkan kode mRNA untuk merangkai asam amino menjadi protein.',
      },
      {
        id: 'bio-11',
        question: 'Reaksi terang pada fotosintesis menghasilkan oksigen (O₂) yang berasal dari pemecahan molekul...',
        options: ['CO₂', 'H₂O', 'Glukosa', 'ATP'],
        correctIndex: 1,
        explanation: 'Fotolisis air (H₂O) pada reaksi terang menghasilkan elektron, ion H⁺, dan gas O₂.',
      },
      {
        id: 'bio-12',
        question: 'Pembelahan sel yang menghasilkan 2 sel anakan identik dengan jumlah kromosom sama seperti induknya adalah...',
        options: ['Mitosis', 'Meiosis', 'Amitosis', 'Gametogenesis'],
        correctIndex: 0,
        explanation: 'Mitosis terjadi pada sel tubuh (somatis) untuk pertumbuhan dan perbaikan jaringan.',
      },
      {
        id: 'bio-13',
        question: 'Hormon yang dihasilkan pankreas untuk menurunkan kadar gula darah adalah...',
        options: ['Adrenalin', 'Insulin', 'Tiroksin', 'Estrogen'],
        correctIndex: 1,
        explanation: 'Insulin membantu sel menyerap glukosa darah dan menyimpannya sebagai glikogen di hati/otot.',
      },
      {
        id: 'bio-14',
        question: 'Basa nitrogen yang terdapat pada RNA tetapi TIDAK terdapat pada DNA adalah...',
        options: ['Adenin', 'Guanin', 'Urasil', 'Sitosin'],
        correctIndex: 2,
        explanation: 'RNA menggunakan Urasil (U) sebagai pengganti Timin (T) yang ada pada DNA.',
      },
      {
        id: 'bio-15',
        question: 'Hubungan simbiosis antara bakteri Rhizobium dan akar tanaman kacang-kacangan bersifat...',
        options: ['Parasitisme', 'Komensalisme', 'Mutualisme', 'Kompetisi'],
        correctIndex: 2,
        explanation: 'Keduanya saling diuntungkan: bakteri mengikat nitrogen bagi tanaman dan mendapat nutrisi dari akar.',
      },
      {
        id: 'bio-16',
        question: '[HOTS] Jika rantai template DNA memiliki urutan 3′-ATG CCA-5′, maka urutan kodon mRNA hasil transkripsi adalah...',
        options: ['5′-UAC GGU-3′', '5′-TAC GGT-3′', '5′-AUG CCA-3′', '5′-UAG CCU-3′'],
        correctIndex: 0,
        explanation: 'Transkripsi pasangan basa DNA→mRNA: A→U, T→A, G→C, C→G sehingga menjadi 5′-UAC GGU-3′.',
      },
      {
        id: 'bio-17',
        question: '[HOTS] Persilangan monohibrid dominan penuh antara dua individu heterozigot (Bb × Bb) menghasilkan rasio fenotipe...',
        options: ['1 : 1', '3 : 1', '1 : 2 : 1', '9 : 3 : 3 : 1'],
        correctIndex: 1,
        explanation: 'Genotipe BB, Bb, Bb (dominan = 3) dan bb (resesif = 1) sehingga rasio fenotipe 3 : 1.',
      },
      {
        id: 'bio-18',
        question: '[HOTS] Tahap respirasi aerob yang menghasilkan jumlah ATP terbanyak adalah...',
        options: ['Glikolisis', 'Dekarboksilasi oksidatif', 'Siklus Krebs', 'Rantai transpor elektron'],
        correctIndex: 3,
        explanation: 'Rantai transpor elektron di krista mitokondria menghasilkan sekitar 32–34 ATP dari NADH dan FADH₂.',
      },
      {
        id: 'bio-19',
        question: '[HOTS] Apabila sel tumbuhan direndam dalam larutan gula yang sangat pekat (hipertonik), peristiwa yang terjadi adalah...',
        options: ['Turgid', 'Plasmolisis', 'Hemolisis', 'Lisis'],
        correctIndex: 1,
        explanation: 'Air keluar dari vakuola secara osmosis sehingga membran plasma terlepas dari dinding sel (plasmolisis).',
      },
      {
        id: 'bio-20',
        question: '[HOTS] Kelainan genetik buta warna terpaut kromosom X resesif (Xᶜ). Anak laki-laki dari ibu karier (XᶜX) dan ayah normal (XY) memiliki peluang buta warna sebesar...',
        options: ['0%', '25%', '50%', '100%'],
        correctIndex: 2,
        explanation: 'Anak laki-laki menerima Y dari ayah dan X atau Xᶜ dari ibu (50% XᶜY buta warna, 50% XY normal).',
      },
    ],
  },
  {
    id: 'bahasa-inggris-xi',
    subject: 'Bahasa Inggris',
    title: 'Grammar, Tenses & Academic Reading',
    description: '10 soal harian berganti otomatis tentang tenses, passive voice, conditionals, dan vocabulary.',
    colorVariant: 'pink',
    questions: [
      {
        id: 'en-1',
        question: 'She _____ to the library every Tuesday afternoon.',
        options: ['go', 'goes', 'going', 'gone'],
        correctIndex: 1,
        explanation: 'Simple Present Tense for a third-person singular subject ("She") requires "-es": goes.',
      },
      {
        id: 'en-2',
        question: 'By the time we arrived at the station, the train _____ already _____.',
        options: ['has / left', 'had / left', 'was / leaving', 'is / leaving'],
        correctIndex: 1,
        explanation: 'Past Perfect ("had left") describes an action completed before another past action ("arrived").',
      },
      {
        id: 'en-3',
        question: 'If I _____ enough time tomorrow, I will join the study club.',
        options: ['have', 'had', 'will have', 'having'],
        correctIndex: 0,
        explanation: 'First Conditional uses "If + Simple Present, will + base verb" for real future possibilities.',
      },
      {
        id: 'en-4',
        question: 'Choose the correct Passive Voice: "The students cleaned the classroom."',
        options: [
          'The classroom is cleaned by the students.',
          'The classroom was cleaned by the students.',
          'The classroom has cleaned by the students.',
          'The classroom were cleaned by the students.',
        ],
        correctIndex: 1,
        explanation: 'Simple Past passive uses "was/were + past participle". Singular "classroom" takes "was cleaned".',
      },
      {
        id: 'en-5',
        question: 'What is the closest synonym of the word "essential"?',
        options: ['Optional', 'Crucial', 'Temporary', 'Ordinary'],
        correctIndex: 1,
        explanation: '"Essential" and "crucial" both mean extremely important or necessary.',
      },
      {
        id: 'en-6',
        question: 'Neither the teacher nor the students _____ late for the ceremony.',
        options: ['is', 'was', 'were', 'has been'],
        correctIndex: 2,
        explanation: 'With "neither...nor", the verb agrees with the closer subject ("the students" = plural → were).',
      },
      {
        id: 'en-7',
        question: 'I have lived in Sleman _____ 2018.',
        options: ['for', 'since', 'during', 'from'],
        correctIndex: 1,
        explanation: 'Use "since" with a specific starting point in time (2018), and "for" with a duration.',
      },
      {
        id: 'en-8',
        question: 'My brother enjoys _____ physics experiments in the school lab.',
        options: ['do', 'to do', 'doing', 'did'],
        correctIndex: 2,
        explanation: 'The verb "enjoy" is always followed by a gerund (-ing form): enjoying doing.',
      },
      {
        id: 'en-9',
        question: 'Although it was raining heavily, they still _____ the football match.',
        options: ['continued', 'continue', 'continuing', 'continues'],
        correctIndex: 0,
        explanation: 'The main clause matches the past tense context ("was raining") → "continued".',
      },
      {
        id: 'en-10',
        question: 'What is the antonym of "abundant"?',
        options: ['Plentiful', 'Scarce', 'Generous', 'Numerous'],
        correctIndex: 1,
        explanation: '"Abundant" means existing in large quantities; its opposite is "scarce" (rare/insufficient).',
      },
      {
        id: 'en-11',
        question: 'This is the student _____ won the national science olympiad.',
        options: ['which', 'who', 'whom', 'whose'],
        correctIndex: 1,
        explanation: 'Use the relative pronoun "who" as the subject referring to a person ("the student").',
      },
      {
        id: 'en-12',
        question: 'You _____ wear your batik uniform on Wednesday; it is a school rule.',
        options: ['must', 'might', 'could', 'would'],
        correctIndex: 0,
        explanation: 'The modal verb "must" expresses strong obligation or an official rule.',
      },
      {
        id: 'en-13',
        question: 'If I were you, I _____ review the summary cards before the quiz.',
        options: ['will', 'would', 'shall', 'can'],
        correctIndex: 1,
        explanation: 'Second Conditional ("If I were you, I would...") is used for advice and hypothetical situations.',
      },
      {
        id: 'en-14',
        question: 'In an analytical exposition text, the final paragraph that restates the writer\'s opinion is called...',
        options: ['Orientation', 'Thesis', 'Reiteration', 'Complication'],
        correctIndex: 2,
        explanation: 'Analytical exposition structure consists of Thesis → Arguments → Reiteration (conclusion).',
      },
      {
        id: 'en-15',
        question: 'Look at those dark clouds! It _____ rain soon.',
        options: ['is going to', 'was going to', 'has been', 'were'],
        correctIndex: 0,
        explanation: 'Use "be going to" for predictions based on visible present evidence ("dark clouds").',
      },
      {
        id: 'en-16',
        question: '[HOTS] Had she studied harder for the midterm, she _____ a much higher score.',
        options: ['will achieve', 'would achieve', 'would have achieved', 'achieved'],
        correctIndex: 2,
        explanation: 'Inverted Third Conditional ("Had she + V3, ... would have + V3") expresses an unreal past result.',
      },
      {
        id: 'en-17',
        question: '[HOTS] Not only _____ the physics contest, but she also broke the school record.',
        options: ['she won', 'did she win', 'won she', 'has she win'],
        correctIndex: 1,
        explanation: 'Negative adverbials ("Not only") at the start of a clause require subject-auxiliary inversion: "did she win".',
      },
      {
        id: 'en-18',
        question: '[HOTS] The committee recommended that every student _____ the lab safety briefing.',
        options: ['attends', 'attend', 'attended', 'attending'],
        correctIndex: 1,
        explanation: 'Subjunctive mood after "recommend that" uses the bare infinitive ("attend") regardless of subject.',
      },
      {
        id: 'en-19',
        question: '[HOTS] Despite _____ exhausted after the tournament, the team stayed to clean the field.',
        options: ['they were', 'being', 'were', 'to be'],
        correctIndex: 1,
        explanation: '"Despite" is a preposition and must be followed by a noun phrase or gerund ("being exhausted").',
      },
      {
        id: 'en-20',
        question: '[HOTS] Which word best replaces "mitigate" in: "Planting trees helps mitigate urban heat"?',
        options: ['Worsen', 'Alleviate', 'Ignore', 'Duplicate'],
        correctIndex: 1,
        explanation: '"Mitigate" and "alleviate" both mean to make something less severe or intense.',
      },
    ],
  },
];

export const STUDY_CARDS_BANK: StudyCard[] = [
  {
    id: 'card-fisika-1',
    subject: 'Fisika',
    title: 'Ringkasan Cepat Gerak Parabola',
    summary: 'Gerak parabola adalah kombinasi gerak lurus beraturan (GLB) di sumbu X dan gerak lurus berubah beraturan (GLBB) di sumbu Y akibat gravitasi.',
    keyPoints: [
      'Kecepatan horizontal selalu konstan: vx = v0 · cos θ',
      'Di titik tertinggi: vy = 0 m/s dan t_puncak = (v0 · sin θ) / g',
      'Jangkauan terjauh terjadi pada sudut elevasi 45°',
    ],
    colorVariant: 'pink',
  },
  {
    id: 'card-kimia-1',
    subject: 'Kimia',
    title: 'Jembatan Mol Stoikiometri',
    summary: 'Mol adalah satuan pusat untuk menghubungkan massa zat, jumlah partikel, dan volume gas pada kondisi standar (STP).',
    keyPoints: [
      'n = massa (gram) / Mr',
      'Jumlah partikel = n × 6,02 × 10²³',
      'Volume gas STP = n × 22,4 liter',
    ],
    colorVariant: 'green',
  },
  {
    id: 'card-mtk-1',
    subject: 'Matematika Tingkat Lanjut',
    title: 'Inti Turunan, Matriks & Polinomial',
    summary: 'Turunan f\'(x) menyatakan gradien garis singgung, determinan matriks 2×2 adalah ad - bc, dan Teorema Sisa menghitung sisa bagi lewat P(k).',
    keyPoints: [
      'Turunan pangkat: f(x) = a·xⁿ → f\'(x) = a·n·xⁿ⁻¹',
      'Determinan matriks 2×2: det(A) = ad - bc',
      'Sisa pembagian P(x) oleh (x - k) sama dengan P(k)',
    ],
    colorVariant: 'blue',
  },
  {
    id: 'card-biologi-1',
    subject: 'Biologi',
    title: 'Organel Sel & Sistem Tubuh',
    summary: 'Sel eukariotik memiliki organel terspesialisasi untuk energi, sintesis protein, dan fotosintesis yang menopang kerja jaringan serta sistem organ.',
    keyPoints: [
      'Mitokondria = respirasi sel (ATP); Ribosom = sintesis protein',
      'Xilem mengangkut air & mineral; Floem mengangkut hasil fotosintesis',
      'Bilik kiri memompa darah kaya O₂ ke seluruh tubuh',
    ],
    colorVariant: 'yellow',
  },
  {
    id: 'card-inggris-1',
    subject: 'Bahasa Inggris',
    title: 'Quick Grammar & Tenses Guide',
    summary: 'Mastering core tenses, passive voice, and conditionals helps you answer academic reading and grammar questions accurately.',
    keyPoints: [
      'Past Perfect (had + V3) happens before another past event',
      'Passive Voice: be + V3 (e.g., "was cleaned", "is written")',
      'Conditionals: Type 1 (If + Present, will + V1) • Type 2 (If + Past, would + V1)',
    ],
    colorVariant: 'pink',
  },
];
