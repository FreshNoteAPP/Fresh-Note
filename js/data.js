// ============================================================
// FreshNote — data.js  (katalog bahan lengkap)
// ============================================================

export const categories = [
  { key: 'fresh', label: 'Kategori Bahan-Bahan Segar', shortLabel: 'Bahan Segar', icon: '🌿' },
  { key: 'food',  label: 'Kategori Bahan Makanan & Minuman', shortLabel: 'Makanan & Minuman', icon: '🍗' },
  { key: 'promo', label: 'Promosi Minggu Ini', shortLabel: 'Promo', icon: '🔥' },
];

// ── Sayuran ─────────────────────────────────────────────────
export const freshItems = [
  // Sayuran
  { id: 'fresh-1',  name: 'Mentimun',      shelfLife: '4–5 hari',    days: 4,  desc: 'Sayuran segar untuk lalapan, acar, atau salad. Kaya air dan vitamin C.', icon: '🥒', group: 'Sayuran' },
  { id: 'fresh-2',  name: 'Terong',         shelfLife: '5–7 hari',    days: 5,  desc: 'Cocok untuk tumis, balado, atau opor. Kaya antioksidan.', icon: '🍆', group: 'Sayuran' },
  { id: 'fresh-3',  name: 'Kangkung',       shelfLife: '1–3 hari',    days: 2,  desc: 'Cepat layu, segera olah. Enak untuk tumis dengan bawang dan cabai.', icon: '🥬', group: 'Sayuran' },
  { id: 'fresh-4',  name: 'Sawi Putih',     shelfLife: '7–14 hari',   days: 10, desc: 'Tahan lama di kulkas. Cocok untuk sup, capcay, atau mie kuah.', icon: '🥗', group: 'Sayuran' },
  { id: 'fresh-5',  name: 'Bayam',          shelfLife: '1–2 hari',    days: 1,  desc: 'Sayuran hijau kaya zat besi. Segera olah setelah beli.', icon: '🍃', group: 'Sayuran' },
  { id: 'fresh-6',  name: 'Tomat',          shelfLife: '5–7 hari',    days: 5,  desc: 'Untuk sambal, sayur, atau jus. Kaya likopen dan vitamin C.', icon: '🍅', group: 'Sayuran' },
  { id: 'fresh-7',  name: 'Pakcoy',         shelfLife: '3–5 hari',    days: 4,  desc: 'Sayuran hijau bergizi. Cocok untuk tumis atau pelengkap mie.', icon: '🥦', group: 'Sayuran' },
  { id: 'fresh-8',  name: 'Wortel',         shelfLife: '14–21 hari',  days: 14, desc: 'Tahan lama di kulkas. Kaya beta-karoten, cocok untuk sup dan tumis.', icon: '🥕', group: 'Sayuran' },
  { id: 'fresh-9',  name: 'Kentang',        shelfLife: '14–21 hari',  days: 14, desc: 'Simpan di tempat sejuk dan kering. Bisa digoreng, direbus, atau dipanggang.', icon: '🥔', group: 'Sayuran' },
  { id: 'fresh-10', name: 'Jagung Manis',   shelfLife: '4–5 hari',    days: 4,  desc: 'Manis dan bergizi. Enak direbus, dibakar, atau dijus.', icon: '🌽', group: 'Sayuran' },
  { id: 'fresh-11', name: 'Cabai Merah',    shelfLife: '7–14 hari',   days: 7,  desc: 'Bumbu pedas wajib masakan Indonesia. Kaya capsaicin.', icon: '🌶️', group: 'Sayuran' },
  { id: 'fresh-12', name: 'Bawang Merah',   shelfLife: '20–30 hari',  days: 20, desc: 'Bumbu dasar masakan nusantara. Berikan rasa manis dan gurih.', icon: '🧅', group: 'Sayuran' },
  { id: 'fresh-13', name: 'Bawang Putih',   shelfLife: '20–30 hari',  days: 20, desc: 'Bumbu wajib hampir semua masakan. Mengandung allicin yang menyehatkan.', icon: '🧄', group: 'Sayuran' },
  { id: 'fresh-14', name: 'Bawang Bombay',  shelfLife: '20–30 hari',  days: 20, desc: 'Rasa lebih mild. Cocok untuk masakan Western, tumis, atau sup.', icon: '🧅', group: 'Sayuran' },
  { id: 'fresh-15', name: 'Daun Bawang',    shelfLife: '7–14 hari',   days: 7,  desc: 'Pelengkap sup, mie, dan nasi goreng. Berikan aroma segar.', icon: '🌿', group: 'Sayuran' },
  { id: 'fresh-16', name: 'Seledri',        shelfLife: '7–14 hari',   days: 7,  desc: 'Penyedap sup dan soto. Kaya vitamin K dan antioksidan.', icon: '🌿', group: 'Sayuran' },
  { id: 'fresh-17', name: 'Brokoli',        shelfLife: '5–7 hari',    days: 5,  desc: 'Sayuran superfood kaya vitamin C dan serat. Enak ditumis atau dikukus.', icon: '🥦', group: 'Sayuran' },
  { id: 'fresh-18', name: 'Kol / Kubis',    shelfLife: '14–21 hari',  days: 14, desc: 'Tahan lama di kulkas. Bisa untuk tumis, sup, atau lalapan.', icon: '🥬', group: 'Sayuran' },

  // Buah
  { id: 'fresh-19', name: 'Mangga',         shelfLife: '5–7 hari',    days: 5,  desc: 'Raja buah tropis. Kaya vitamin A dan C. Dimakan langsung atau jus.', icon: '🥭', group: 'Buah' },
  { id: 'fresh-20', name: 'Pepaya',         shelfLife: '3–5 hari',    days: 3,  desc: 'Kaya enzim papain. Bagus untuk pencernaan. Bisa dimakan langsung atau rujak.', icon: '🍑', group: 'Buah' },
  { id: 'fresh-21', name: 'Pisang',         shelfLife: '5–7 hari',    days: 5,  desc: 'Sumber energi instant. Kaya potasium. Cocok untuk semua usia.', icon: '🍌', group: 'Buah' },
  { id: 'fresh-22', name: 'Jeruk',          shelfLife: '14–20 hari',  days: 14, desc: 'Kaya vitamin C. Cocok untuk jus, dessert, atau dimakan langsung.', icon: '🍊', group: 'Buah' },
  { id: 'fresh-23', name: 'Apel',           shelfLife: '20–40 hari',  days: 20, desc: 'Tahan lama. Kaya serat. Cocok untuk camilan sehat sehari-hari.', icon: '🍎', group: 'Buah' },
  { id: 'fresh-24', name: 'Nanas',          shelfLife: '3–4 hari',    days: 3,  desc: 'Kaya bromelain. Enak dimakan langsung, dijus, atau campuran tumis.', icon: '🍍', group: 'Buah' },
  { id: 'fresh-25', name: 'Semangka',       shelfLife: '3–5 hari',    days: 3,  desc: 'Buah musim panas kaya air. Segar dan menyehatkan.', icon: '🍉', group: 'Buah' },
  { id: 'fresh-26', name: 'Melon',          shelfLife: '3–5 hari',    days: 3,  desc: 'Kandungan air tinggi. Cocok untuk jus atau salad buah.', icon: '🍈', group: 'Buah' },
  { id: 'fresh-27', name: 'Alpukat',        shelfLife: '3–5 hari',    days: 3,  desc: 'Kaya lemak sehat dan vitamin E. Cocok untuk jus, toast, atau guacamole.', icon: '🥑', group: 'Buah' },
  { id: 'fresh-28', name: 'Anggur',         shelfLife: '5–10 hari',   days: 5,  desc: 'Kaya antioksidan. Dimakan langsung, dijus, atau jadi topping.', icon: '🍇', group: 'Buah' },
  { id: 'fresh-29', name: 'Stroberi',       shelfLife: '3–5 hari',    days: 3,  desc: 'Kaya vitamin C. Cocok untuk topping, jus, atau dimakan langsung.', icon: '🍓', group: 'Buah' },
  { id: 'fresh-30', name: 'Buah Naga',      shelfLife: '5–7 hari',    days: 5,  desc: 'Buah eksotis kaya antioksidan. Dimakan langsung, dijus, atau smoothie.', icon: '🐉', group: 'Buah' },

  // Protein Hewani
  { id: 'fresh-31', name: 'Ayam',           shelfLife: '5–7 hari',    days: 5,  desc: 'Protein hewani paling populer. Bisa digoreng, dibakar, atau direbus. Simpan di freezer.', icon: '🍗', group: 'Protein' },
  { id: 'fresh-32', name: 'Ikan Segar',     shelfLife: '3–5 hari',    days: 3,  desc: 'Kaya protein dan omega-3. Segera masak atau simpan di freezer.', icon: '🐟', group: 'Protein' },
  { id: 'fresh-33', name: 'Daging Sapi',    shelfLife: '3–5 hari',    days: 3,  desc: 'Sumber protein dan zat besi. Simpan di freezer untuk ketahanan lebih lama.', icon: '🥩', group: 'Protein' },
  { id: 'fresh-34', name: 'Udang',          shelfLife: '3–5 hari',    days: 3,  desc: 'Seafood lezat kaya protein dan zinc. Cocok untuk tumis, kuah, atau digoreng.', icon: '🦐', group: 'Protein' },
  { id: 'fresh-35', name: 'Cumi',           shelfLife: '3–5 hari',    days: 3,  desc: 'Serbaguna dengan tekstur kenyal. Digoreng, dibakar, atau ditumis.', icon: '🦑', group: 'Protein' },
  { id: 'fresh-36', name: 'Telur',          shelfLife: '14–21 hari',  days: 14, desc: 'Sumber protein lengkap. Simpan di kulkas agar lebih tahan lama.', icon: '🥚', group: 'Protein' },
  { id: 'fresh-37', name: 'Kepiting',       shelfLife: '4–7 hari',    days: 4,  desc: 'Seafood premium kaya protein. Lezat dengan bumbu pedas atau saus tiram.', icon: '🦀', group: 'Protein' },
  { id: 'fresh-38', name: 'Tahu',           shelfLife: '3–5 hari',    days: 3,  desc: 'Protein nabati murah. Ganti air rendaman setiap hari agar tahan lebih lama.', icon: '⬜', group: 'Protein' },
  { id: 'fresh-39', name: 'Tempe',          shelfLife: '3–5 hari',    days: 3,  desc: 'Protein nabati fermentasi khas Indonesia. Goreng, bakar, atau tumis.', icon: '🟫', group: 'Protein' },
];

// ── Makanan & Minuman ────────────────────────────────────────
export const foodItems = [
  // Bumbu & Minyak
  { id: 'food-1',  name: 'Garam',           shelfLife: 'Panjang',      days: 180, desc: 'Bumbu dasar wajib. Simpan di tempat kering dan tertutup rapat.', icon: '🧂', group: 'Bumbu' },
  { id: 'food-2',  name: 'Gula Pasir',      shelfLife: 'Panjang',      days: 180, desc: 'Pemanis alami dari tebu. Simpan di tempat kering, jauh dari kelembapan.', icon: '🍬', group: 'Bumbu' },
  { id: 'food-3',  name: 'Gula Merah',      shelfLife: '30–60 hari',   days: 30,  desc: 'Pemanis alami untuk kolak, es cendol, dan masakan khas Indonesia.', icon: '🟤', group: 'Bumbu' },
  { id: 'food-4',  name: 'Minyak Goreng',   shelfLife: '3–6 bulan',    days: 90,  desc: 'Simpan di tempat sejuk dan gelap setelah dibuka. Jauhkan dari panas.', icon: '🫙', group: 'Bumbu' },
  { id: 'food-5',  name: 'Kecap Manis',     shelfLife: '3–6 bulan',    days: 90,  desc: 'Penyedap masakan khas Indonesia. Tutup rapat setelah dipakai.', icon: '🍶', group: 'Bumbu' },
  { id: 'food-6',  name: 'Kecap Asin',      shelfLife: '3–6 bulan',    days: 90,  desc: 'Lebih asin dari kecap manis. Cocok untuk tumis dan marinasi.', icon: '🍶', group: 'Bumbu' },
  { id: 'food-7',  name: 'Saus Tiram',      shelfLife: '3–6 bulan',    days: 90,  desc: 'Umami untuk tumis. Simpan di kulkas setelah dibuka.', icon: '🫙', group: 'Bumbu' },
  { id: 'food-8',  name: 'Saus Sambal',     shelfLife: '3–6 bulan',    days: 90,  desc: 'Pelengkap gorengan dan mie. Simpan di kulkas setelah dibuka.', icon: '🌶️', group: 'Bumbu' },
  { id: 'food-9',  name: 'Cuka',            shelfLife: 'Panjang',      days: 180, desc: 'Pengawet alami dan penyedap. Simpan di tempat sejuk.', icon: '🧪', group: 'Bumbu' },
  { id: 'food-10', name: 'Merica Bubuk',    shelfLife: '1–2 tahun',    days: 365, desc: 'Bumbu penyedap untuk masakan. Simpan di tempat kering dan tertutup.', icon: '⚫', group: 'Bumbu' },
  { id: 'food-11', name: 'Kunyit Bubuk',    shelfLife: '1–2 tahun',    days: 365, desc: 'Bumbu kuning untuk kari, soto, dan nasi kuning.', icon: '🟡', group: 'Bumbu' },
  { id: 'food-12', name: 'Kaldu Bubuk',     shelfLife: '1–2 tahun',    days: 365, desc: 'Penyedap praktis untuk sup dan tumis. Simpan di tempat kering.', icon: '🟡', group: 'Bumbu' },

  // Bahan Pokok
  { id: 'food-13', name: 'Beras',           shelfLife: '6–12 bulan',   days: 180, desc: 'Makanan pokok Indonesia. Simpan di tempat kering dan tertutup rapat.', icon: '🌾', group: 'Pokok' },
  { id: 'food-14', name: 'Tepung Terigu',   shelfLife: '6–12 bulan',   days: 180, desc: 'Bahan serbaguna untuk roti, kue, dan gorengan. Simpan kedap udara.', icon: '🌾', group: 'Pokok' },
  { id: 'food-15', name: 'Tepung Maizena',  shelfLife: '1–2 tahun',    days: 365, desc: 'Pengental masakan dan kue. Simpan di tempat kering dan tertutup.', icon: '🌾', group: 'Pokok' },
  { id: 'food-16', name: 'Mie Kering',      shelfLife: '1–2 tahun',    days: 365, desc: 'Bahan praktis untuk berbagai hidangan. Simpan di tempat kering.', icon: '🍜', group: 'Pokok' },
  { id: 'food-17', name: 'Mie Instan',      shelfLife: '6–12 bulan',   days: 180, desc: 'Makanan praktis favorit semua kalangan. Cek tanggal kadaluarsa.', icon: '🍜', group: 'Pokok' },
  { id: 'food-18', name: 'Roti Tawar',      shelfLife: '5–7 hari',     days: 5,   desc: 'Serbaguna untuk sarapan. Simpan di tempat sejuk atau kulkas.', icon: '🍞', group: 'Pokok' },

  // Produk Susu & Dingin
  { id: 'food-19', name: 'Susu Cair',       shelfLife: '5–7 hari',     days: 5,   desc: 'Simpan di kulkas setelah dibuka. Cek tanggal kadaluarsa di kemasan.', icon: '🥛', group: 'Susu' },
  { id: 'food-20', name: 'Susu Kental Manis', shelfLife: '1–2 bulan',  days: 60,  desc: 'Simpan di tempat kering. Tutup rapat dan masukkan kulkas setelah dibuka.', icon: '🥛', group: 'Susu' },
  { id: 'food-21', name: 'Keju Cheddar',    shelfLife: '7–14 hari',    days: 7,   desc: 'Simpan di kulkas setelah dibuka. Bungkus rapat agar tidak mengering.', icon: '🧀', group: 'Susu' },
  { id: 'food-22', name: 'Mentega',         shelfLife: '14–30 hari',   days: 14,  desc: 'Simpan di kulkas. Berikan aroma harum pada masakan dan kue.', icon: '🧈', group: 'Susu' },
  { id: 'food-23', name: 'Yogurt',          shelfLife: '7–14 hari',    days: 7,   desc: 'Simpan di kulkas. Baik untuk pencernaan karena mengandung probiotik.', icon: '🍶', group: 'Susu' },

  // Minuman
  { id: 'food-24', name: 'Kopi Bubuk',      shelfLife: '6–12 bulan',   days: 180, desc: 'Simpan di tempat kering dan kedap udara agar aroma terjaga.', icon: '☕', group: 'Minuman' },
  { id: 'food-25', name: 'Teh Celup',       shelfLife: '1–2 tahun',    days: 365, desc: 'Simpan di tempat kering. Jauhkan dari bau menyengat.', icon: '🍵', group: 'Minuman' },
  { id: 'food-26', name: 'Sirup',           shelfLife: '3–6 bulan',    days: 90,  desc: 'Simpan di tempat sejuk setelah dibuka. Cek tanggal kadaluarsa.', icon: '🍯', group: 'Minuman' },
  { id: 'food-27', name: 'Air Mineral',     shelfLife: '1–2 tahun',    days: 365, desc: 'Cek segel botol sebelum minum. Simpan jauh dari sinar matahari.', icon: '💧', group: 'Minuman' },

  // Camilan & Lainnya
  { id: 'food-28', name: 'Madu',            shelfLife: 'Bertahun-tahun', days: 730, desc: 'Tidak perlu kulkas. Simpan di tempat sejuk dan kering. Anti-bakteri alami.', icon: '🍯', group: 'Lainnya' },
  { id: 'food-29', name: 'Selai Kacang',    shelfLife: '3–6 bulan',    days: 90,  desc: 'Simpan di kulkas setelah dibuka untuk menjaga kesegaran.', icon: '🥜', group: 'Lainnya' },
  { id: 'food-30', name: 'Cokelat Batang',  shelfLife: '1–2 tahun',    days: 365, desc: 'Simpan di tempat sejuk dan kering. Jangan terkena panas langsung.', icon: '🍫', group: 'Lainnya' },
];

// ── Promosi ──────────────────────────────────────────────────
export const promoItems = [
  { id: 'promo-1', title: 'Weekend Big Sale', subtitle: 'Diskon s/d 50% untuk semua bahan segar!',     badge: 'UP TO 50% OFF',   image: 'assets/promo1.png', cta: 'Lihat Promo',  desc: 'Dapatkan diskon besar untuk sayuran, buah, dan protein segar setiap akhir pekan. Stok terbatas!' },
  { id: 'promo-2', title: 'Kecap ABC Edisi Terbaru', subtitle: 'Kecap Manis Rasa Daging Asap',        badge: 'PRODUK BARU',     image: 'assets/promo1.png', cta: 'Beli Sekarang', desc: 'Kini hadir varian baru Kecap ABC dengan bahan terpilih untuk keistimewaan rasa. Rp 7.000/botol.' },
  { id: 'promo-3', title: 'Belanja Hemat Protein', subtitle: 'Ayam, ikan, dan telur harga spesial',   badge: 'SPECIAL OFFER',   image: 'assets/promo1.png', cta: 'Cek Harga',    desc: 'Dapatkan protein hewani berkualitas dengan harga terjangkau. Tersedia di minimarket terdekat.' },
  { id: 'promo-4', title: 'Paket Bumbu Lengkap', subtitle: 'Semua bumbu dapur dalam 1 paket',          badge: 'HEMAT 30%',       image: 'assets/promo1.png', cta: 'Beli Paket',   desc: 'Paket bumbu lengkap berisi garam, gula, minyak, kecap, dan saus tiram. Lebih hemat 30%.' },
  { id: 'promo-5', title: 'Flash Sale Buah Segar', subtitle: 'Mangga, pisang, dan jeruk diskon 40%',  badge: 'FLASH SALE',      image: 'assets/promo1.png', cta: 'Cek Promo',    desc: 'Flash sale buah segar pilihan setiap hari Jumat mulai pukul 08.00. Jangan sampai kehabisan!' },
  { id: 'promo-6', title: 'Gratis Ongkir Belanja Xpress', subtitle: 'Belanja min. Rp 50.000',         badge: 'GRATIS ONGKIR',   image: 'assets/promo1.png', cta: 'Belanja Kini', desc: 'Pesan bahan makananmu lewat Belanja Xpress dan nikmati gratis ongkir untuk pembelian di atas Rp 50.000.' },
];

export const quickActions = [
  { id: 'qa-1', label: 'Belanja Xpress', icon: '🚚' },
  { id: 'qa-2', label: 'Area Unmul',     icon: '📍' },
];

export const profileMenus = [
  {
    section: 'Preferensi',
    items: [
      { label: 'Keamanan akun',     icon: '🔐', action: 'security' },
      { label: 'Pusat notifikasi',  icon: '🔔', action: 'notif'    },
      { label: 'Bahasa',            icon: '🌐', action: 'language' },
    ],
  },
  {
    section: 'Aplikasi',
    items: [
      { label: 'Bantuan & saran',   icon: '💬', action: 'help'     },
      { label: 'Kebijakan privasi', icon: '📄', action: 'privacy'  },
      { label: 'Beri rating',       icon: '⭐', action: 'rate'     },
    ],
  },
];

export const areaOptions = [
  'Area Unmul', 'Samarinda Kota', 'Samarinda Ulu', 'Samarinda Ilir',
  'Sungai Kunjang', 'Palaran', 'Sambutan',
];
