/*
  Data laptop. Buat nambah laptop: copy satu blok { ... }, ganti isinya, taruh fotonya di images/<id>.webp
  Versi tanpa latar (transparan) ditaruh di images/cut/<id>.webp. Kalau belum ada, foto biasa yang dipakai.

  tier     1 Instant Buy, 2 My Top Pick, 3 Best Value, 4 Honorable Mention, 5 Overpriced
  price    harga dalam rupiah
  checked  tanggal harga dicek (YYYY-MM-DD)
  was      [harga sebelumnya, tanggal dicek], buat nunjukin naik/turun. Boleh kosong. Isi cuma kalau variannya sama
  bat      [jam minimum, jam maksimum] pemakaian ringan
  ramUp    true kalau RAM bisa di-upgrade, ssdUp sama untuk SSD
  shopee   daftar "shopid/itemid" dari link Shopee
  habis    true kalau stoknya habis di semua link. Tidak ikut pedal, dan price jadi harga terakhir
  verify   true kalau varian/harga wajib dikonfirmasi ke seller
  shot     "photo" foto penuh, "white" produk di latar putih, "black" produk di latar hitam
*/
const UPDATED = '2026-12-24';

const LAPTOPS = [
  {
    id: 'b12', name: 'ASUS ExpertBook P3 G1 P3406CCAP (225H)', cpu: 'Intel Core Ultra 5 225H', gpu: 'Intel Arc 130T',
    ram: '8GB DDR5', ssd: '512GB SSD', ramUp: true, ssdUp: true, bat: [7, 9], price: 12949000, checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 2, weight: 1.43, shot: 'white', store: 'ROG Official Store (Mall)',
    note: 'Harga Rp10,9 jt di listing itu varian SSD 256GB. Varian 16GB/512GB Rp15,4 jt.',
    pros: ['Core Ultra 5 225H 14 core (Arrow Lake-H 2025), kencang di harga Rp12 jutaan', 'Bisa upgrade: 2 slot RAM & 2 slot SSD', 'Ada varian 16GB, listing dari toko Mall', 'Sudah termasuk Windows 11 Home + Office'],
    cons: ['Varian dasar RAM cuma 8GB', 'Baterai 50Wh, seri H bukan yang paling irit', 'Layar WUXGA IPS standar bisnis, desain kaku'],
    shopee: ['1219396668/56715055891'], review: ['https://youtu.be/5LbFTW9YLr0']
  },
  {
    id: 'a13', name: 'Dell 14 Plus AI 2-in-1 (16GB)', cpu: 'AMD Ryzen AI 5 340', gpu: 'AMD Radeon 840M',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: false, ssdUp: true, bat: [7, 10], price: 14299000, checked: '2026-12-24',
    kuliah: 4, gaming: 3, tier: 4, weight: 1.59, shot: 'white', store: 'Garansi toko 1 tahun',
    note: 'Harga ini varian 16GB/512GB. Varian SSD 1TB sekitar Rp16 jt.',
    pros: ['2-in-1 layar sentuh 14″ WUXGA IPS', 'Ryzen AI 5 340 (6 core Zen 5, 2025), NPU 50 TOPS', 'RAM 16GB, langsung siap pakai dibanding versi 8GB'],
    cons: ['RAM soldered', 'Garansi toko, bukan garansi resmi'],
    shopee: ['1567570337/50858800290', '1319460264/29524562675'], review: ['https://www.techradar.com/computing/windows-laptops/dell-14-plus-2-in-1']
  },
  {
    id: 'a12', name: 'ASUS Vivobook S14 OLED S5406SAL', cpu: 'Intel Core Ultra 5 226V', gpu: 'Intel Arc 130V',
    ram: '16GB LPDDR5X', ssd: '512GB SSD', ramUp: false, ssdUp: true, bat: [14, 18], price: 17499000, checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 3, weight: 1.3, shot: 'white', store: 'ROG Official Store (Mall)',
    note: 'Listing 226V Rp10–12 jutaan dari toko non-Mall adalah jebakan varian, abaikan.',
    pros: ['Layar OLED 14″ WUXGA', 'Lunar Lake, paling irit di kubu Intel', 'Baterai 75Wh, bodi cuma ~1,3 kg', 'RAM 16GB, speknya sudah pas dari sananya'],
    cons: ['RAM soldered', 'Chip keluaran 2024', 'OLED 60Hz dan reflektif'],
    shopee: ['1219396668/52309198197'], review: ['https://youtu.be/ZKNXqJhcODY']
  },
  {
    id: 'a11', name: 'Acer Swift Go 14 AI Touch SFG14-75-71NP', cpu: 'Intel Core Ultra 7 256V', gpu: 'Intel Arc 140V',
    ram: '16GB LPDDR5X', ssd: '1TB SSD', ramUp: false, ssdUp: false, bat: [14, 18], price: 19649000, checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 4, weight: 1.24, shot: 'white', store: 'Predator Official Store (Mall)',
    note: 'Listing 256V paling bersih yang ketemu. Listing lebih murah (Rp16,4 jt) ternyata variannya bukan 256V.',
    pros: ['Core Ultra 7 256V 17W, NPU 47 TOPS, paling irit di kubu Intel', 'Layar sentuh 14″ WUXGA 100% sRGB', 'SSD 1TB, bodi ~1,24 kg', 'Garansi resmi Acer 3 tahun'],
    cons: ['RAM soldered', 'Chip keluaran 2024', 'Paling mahal di daftar ini'],
    shopee: ['1085618172/28416156018'], review: ['https://youtu.be/sbZNufBBbTg']
  },
  {
    id: 'a1', name: 'Dell 14 Plus 2in1', cpu: 'Intel Ultra 256V', gpu: 'Intel Arc Graphics',
    ram: '16GB DDR5', ssd: '1TB SSD', ramUp: false, ssdUp: false, bat: [14, 18], price: 14300000, checked: '2026-11-11',
    kuliah: 5, gaming: 3, tier: 1, weight: 1.6, shot: 'photo', habis: true,
    note: 'Semua link lama habis per 24 Des 2026. Yang masih dijual versi biasa, bukan 2-in-1, mulai sekitar Rp17 jt.',
    pros: ['2-in-1 layar sentuh 360° + stylus', 'Lunar Lake efisien, NPU 47 TOPS', 'Cyberpunk 45–60 FPS (low/med + XeSS)', 'Aluminium kokoh, port lengkap (TB4, HDMI 2.1)'],
    cons: ['RAM soldered, tidak bisa upgrade', 'Berat ~1,55–1,6 kg', 'Layar IPS 60Hz, bukan OLED'],
    shopee: [], review: ['https://www.laptopmag.com/laptops/windows-laptops/dell-14-plus-2-in-1-intel-review']
  },
  {
    id: 'a2', name: 'ASUS Expertbook P3 G1 P3406CCAP (255H)', cpu: 'Intel Ultra 7 255H', gpu: 'Intel Arc Graphics',
    ram: '8GB DDR5', ssd: '512GB SSD', ramUp: true, ssdUp: true, bat: [7, 9], price: 15781485, checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 4, weight: 1.43, shot: 'white',
    store: 'Mall authorized ASUS',
    note: 'Harga ini varian 8GB dengan antigores, yang termurah dan masih ada. Varian 16GB mulai Rp17,9 jt.',
    pros: ['Core Ultra 7 255H kencang & efisien', 'MIL-STD-810H, keyboard tahan cipratan', 'Port super lengkap termasuk LAN RJ45', 'Bisa upgrade: 2 slot RAM & 2 slot SSD'],
    cons: ['RAM cuma 8GB, upgrade ±Rp1,5jt', 'Cyberpunk 35–50 FPS hanya setelah RAM 16GB dual-channel', 'Layar standar bisnis (45% NTSC), desain membosankan'],
    shopee: ['1530871035/44865059384'], review: ['https://youtu.be/ho0x96_uM3U', 'https://youtube.com/shorts/REEDHBdA6Tk', 'https://www.youtube.com/watch?v=Uj08il8GMLw']
  },
  {
    id: 'a3', name: 'DELL Pro 13 Plus', cpu: 'Ryzen 7 250', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: false, ssdUp: false, bat: [7, 9], price: 15899000, was: [14800000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 3, gaming: 3, tier: 5, weight: 1.3, shot: 'white',
    pros: ['Ultrabook 13,3″ sangat ringan (~1,23–1,35 kg)', 'Ryzen 7 250 kencang, RAM 16GB', 'Build kokoh, layar 16:10 anti-glare', 'Cyberpunk 30–40 FPS (FSR)'],
    cons: ['RAM soldered', 'Layar 13,3″ terasa kecil untuk multi-window'],
    shopee: ['217781231/47800625609'], review: ['https://laptopmedia.com/laptop-specs/dell-pro-13-plus-25/specs/']
  },
  {
    id: 'a4', name: 'ASUS Vivobook S14 M3407KA OLED', cpu: 'AMD Ryzen AI 7 350', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '1TB SSD', ramUp: false, ssdUp: false, bat: [10, 12], price: 20365000, was: [14800000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 5, weight: 1.4, shot: 'white', store: 'Asus Authorized Store Makassar (Mall)',
    pros: ['Layar OLED 14″ 100% DCI-P3, HDR 600', 'Ryzen AI 7 350, NPU 50 TOPS', 'Baterai 70Wh, 12+ jam, bodi ~1,40 kg MIL-STD', 'Cyberpunk 35–50 FPS (FSR)'],
    cons: ['RAM sebagian soldered', 'OLED glossy, waspada burn-in', 'Refresh rate 60Hz'],
    shopee: ['387576999/44850917856'], review: ['https://youtu.be/eNeSQUEUNF8']
  },
  {
    id: 'a5', name: 'ASUS Zenbook 14 OLED UM3406KA', cpu: 'Ryzen 7 8840HS', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: false, ssdUp: true, bat: [8, 12], price: 17699000, was: [15900000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 2, weight: 1.2, shot: 'photo',
    note: 'Harga ini varian PRMO Ryzen 7 8840HS 16GB/512GB di link 1. Di link 2 Rp18,5 jt dengan garansi 1 tahun.',
    pros: ['OLED 14″ premium, HDR 600 nits', 'Tipis 1,49 cm, ~1,20 kg, aluminium MIL-STD', 'Baterai jumbo 75Wh, 12+ jam', 'Audio Harman Kardon, kamera IR; Cyberpunk 35–50 FPS'],
    cons: ['RAM soldered', 'OLED glossy, rawan burn-in', 'Hanya 1 slot SSD M.2'],
    shopee: ['757795871/24481450408', '1685452569/44276844952'], review: ['https://youtu.be/3R35xcRWSco']
  },
  {
    id: 'a6', name: 'ASUS Vivobook 14 Flip TP3407SA', cpu: 'Intel Core Ultra 7 256V', gpu: 'Intel Arc Graphics',
    ram: '16GB DDR5', ssd: '1TB SSD', ramUp: false, ssdUp: false, bat: [14, 18], price: 18999000, was: [16100000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 4, gaming: 3, tier: 5, weight: 1.55, shot: 'photo',
    pros: ['2-in-1 layar sentuh 360° + stylus', 'Lunar Lake hemat daya, NPU 47 TOPS', 'Arc 140V: Cyberpunk 45–60 FPS', 'Charger Type-C 65W ringkas'],
    cons: ['RAM soldered', 'OLED glossy, waspada burn-in', 'Berat ~1,5–1,6 kg'],
    shopee: ['217781231/4234879022', '225418842/29575408248'], review: ['https://www.youtube.com/watch?v=068bnGkm3Z8']
  },
  {
    id: 'a7', name: 'Lenovo Ideapad 5 2in1 14', cpu: 'AMD Ryzen AI 7 350', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '1TB SSD', ramUp: false, ssdUp: false, bat: [10, 12], price: 16900000, was: [16200000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 3, gaming: 4, tier: 5, weight: 1.55, shot: 'white',
    note: 'Harga ini varian SALE Ryzen AI 7 350. Varian lain Rp18–19 jutaan, jadi tanya dulu bedanya dan lama garansinya ke seller.',
    pros: ['2-in-1 sentuh 360°, opsi Lenovo Digital Pen 2', 'Ryzen AI 7 350 + Radeon 860M, Cyberpunk 35–50 FPS', 'Rapid Charge: 15 menit ≈ 2 jam pemakaian', 'Speaker stereo Dolby, privacy shutter'],
    cons: ['RAM soldered', 'Bodi campuran aluminium & plastik', 'Layar 300 nits 45% NTSC; USB-C tanpa USB4, HDMI 1.4b'],
    shopee: ['1567585457/50453161854'], review: ['https://www.youtube.com/watch?v=WyLD2zziruE&t=194s']
  },
  {
    id: 'a8', name: 'Lenovo Ideapad Slim 3 14 Ultra 7 355', cpu: 'Intel Ultra 7 355', gpu: 'Intel Arc Graphics',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: false, ssdUp: false, bat: [16, 20], price: 17699000, was: [16400000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 2, weight: 1.37, shot: 'photo', store: 'Agres Authorized Store (Mall)',
    pros: ['RAM 16GB LPDDR5x dual-channel, siap pakai', 'Core Ultra 7 + NPU, Cyberpunk 30–45 FPS', 'Layar 14″ WUXGA 16:10, ~1,37 kg', 'Charger 65W Rapid Charge Boost'],
    cons: ['RAM soldered', 'Bodi plastik', 'Single-fan, bisa hangat saat game lama'],
    shopee: ['1274014683/25888017265', '1273812769/50102315516'], review: ['https://youtu.be/e-1LwqALcqQ']
  },
  {
    id: 'a9', name: 'HP Victus 15 (RTX 4050)', cpu: 'AMD Ryzen 7 7445HS', gpu: 'RTX 4050',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: true, ssdUp: true, bat: [4, 5], price: 18999000, was: [16800000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 3, gaming: 5, tier: 4, weight: 2.29, shot: 'photo',
    note: 'Pilih varian Ryzen 7 7445HS 16GB/512GB. Di listing yang sama ada varian i5 dan Ryzen 5.',
    pros: ['Ryzen 7 7445HS + RTX 4050 6GB (DLSS 3)', 'Cyberpunk 60–85+ FPS (High/Ultra + DLSS)', 'Layar 144Hz, dual-fan, RAM bisa upgrade', 'HDMI 2.1, LAN, numpad'],
    cons: ['Baterai 3–5 jam, charger besar (butuh colokan bagus)', 'Layar 45% NTSC, kurang cocok desain/editing', 'Tebal & berat ~2,29 kg, hanya 1 slot SSD'],
    shopee: ['1622990532/45850208608', '1407296337/41918799859'], review: ['https://www.youtube.com/watch?v=y51zax6OIF4']
  },
  {
    id: 'a10', name: 'HP Victus 15 AI (RTX 5050)', cpu: 'AMD Ryzen AI 5 340', gpu: 'RTX 5050',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: true, ssdUp: true, bat: [4, 5], price: 17500000, checked: '2026-11-11',
    kuliah: 3, gaming: 5, tier: 4, weight: 2.29, shot: 'photo', habis: true,
    note: 'Semua link lama habis per 24 Des 2026, dan belum ketemu pengganti dengan spek yang sama.',
    pros: ['Ryzen AI 5 340 + RTX 5050 8GB GDDR7', 'Cyberpunk 70–95+ FPS (Ultra + DLSS 4)', 'Layar 144Hz, dual-fan, DTS:X Ultra', 'SSD PCIe Gen4, RAM bisa upgrade'],
    cons: ['Baterai 70Wh ±3–5 jam, charger 200W', 'Layar 45% NTSC, 250–300 nits', 'Berat ~2,29 kg, hanya 1 slot SSD'],
    shopee: [], review: ['https://youtube.com/shorts/NI7SPOjc_qQ']
  },
  {
    id: 'b1', name: 'MSI Modern A14 AI+', cpu: 'Ryzen AI 5 330', gpu: 'AMD Radeon Graphics',
    ram: '8GB DDR5', ssd: '512GB SSD', ramUp: true, ssdUp: false, bat: [7, 10], price: 10999000, was: [10600000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 4, gaming: 2, tier: 4, weight: 1.4, shot: 'black',
    pros: ['Copilot+ PC (NPU 50 TOPS) paling murah', 'RAM tidak soldered, 2 slot SODIMM', '~1,40 kg, port lengkap + LAN', 'Cyberpunk 30–38 FPS setelah RAM 16GB dual-channel'],
    cons: ['RAM cuma 8GB single-channel, wajib upgrade', 'Baterai 46,8Wh', 'Layar 14″ FHD 45% NTSC, 16:9'],
    shopee: ['186184847/42834934611'], review: ['https://www.facebook.com/gadgetpilipinas/videos/1590041115983905/']
  },
  {
    id: 'b2', name: 'HP OmniBook 3 15', cpu: 'Ryzen AI 5 330', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: true, ssdUp: true, bat: [7, 10], price: 11899000, was: [11000000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 4, gaming: 3, tier: 4, weight: 1.7, shot: 'photo',
    note: 'Harga ini varian PROMO 16GB/512GB di link 1. Di link 2 Rp12,5 jt.',
    pros: ['Ryzen AI 5 330 hemat daya, NPU Copilot+', 'RAM 16GB dual-channel SODIMM, bisa upgrade', 'Layar 15,6″ 1920x1200 anti-glare + FreeSync', 'Numpad, baterai 9+ jam, charger USB-C 65W'],
    cons: ['Bodi plastik', '15,6″ ~1,70 kg, agak besar', 'Warna layar standar (~62,5% sRGB)'],
    shopee: ['1411036600/53418097311', '1127285855/45259523537'], review: ['https://www.youtube.com/shorts/PzjWCblDuKc']
  },
  {
    id: 'b3', name: 'MSI Modern A14 F2HMG AI', cpu: 'Ryzen 7 250', gpu: 'AMD Radeon Graphics',
    ram: '8GB DDR5', ssd: '512GB SSD', ramUp: true, ssdUp: false, bat: [7, 10], price: 11999000, was: [11400000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 4, gaming: 2, tier: 4, weight: 1.4, shot: 'white',
    pros: ['Ryzen 7 250 8-core/16-thread kencang', 'RAM tidak soldered, bisa sampai 64GB', '~1,40 kg, tombol Copilot, port lengkap + LAN', 'Cyberpunk 30–42 FPS jika RAM 16GB'],
    cons: ['RAM cuma 8GB, perlu biaya upgrade', 'Baterai 46,8Wh', 'Layar 45% NTSC'],
    shopee: ['186184847/45562674500'], review: ['https://www.youtube.com/shorts/wTpWWLesFNw']
  },
  {
    id: 'b4', name: 'Dell 14 DC14255', cpu: 'AMD Ryzen AI 5 330', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: true, ssdUp: true, bat: [7, 10], price: 11499000, was: [11900000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 1, weight: 1.54, shot: 'black',
    pros: ['RAM 16GB + SSD 512GB di harga Rp11 jutaan', 'Layar 14″ WUXGA 16:10 anti-glare', 'Build kokoh Dell, ExpressCharge', 'Cyberpunk 30–40 FPS (FSR)'],
    cons: ['Opsi upgrade RAM terbatas (sebagian soldered)', 'Desain konservatif'],
    shopee: ['1643457386/46169759635'], review: ['https://www.youtube.com/watch?v=qALM7AzLPGY']
  },
  {
    id: 'b5', name: 'Dell 14 Plus 2in1 Touchscreen (8GB)', cpu: 'AMD Ryzen AI 5 340', gpu: 'AMD Radeon Graphics',
    ram: '8GB DDR5', ssd: '512GB SSD', ramUp: false, ssdUp: true, bat: [7, 10], price: 12500000, checked: '2026-11-11',
    kuliah: 4, gaming: 3, tier: 2, weight: 1.59, shot: 'white', habis: true,
    note: 'Varian 8GB sudah tidak ada per 24 Des 2026. Yang masih dijual versi 16GB, mulai Rp14,3 jt.',
    pros: ['2-in-1 layar sentuh 360° 14″', 'Ryzen AI 5 340 hemat daya + NPU', 'Build kokoh, terkesan premium khas Dell Plus', 'SSD 512GB NVMe responsif'],
    cons: ['RAM cuma 8GB, harus upgrade', 'Cyberpunk hanya 20–30 FPS karena RAM 8GB mencekik iGPU', 'Layar glossy memantulkan bayangan', 'Tanpa GPU diskrit, tidak cocok rendering berat'],
    shopee: [], review: ['https://www.xda-developers.com/review-dell-14-plus-2in1-2025/']
  },
  {
    id: 'b6', name: 'Lenovo Ideapad Slim 3 15', cpu: 'AMD Ryzen 7 8840HS', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: false, ssdUp: false, bat: [5, 8], price: 14599000, was: [12500000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 5, gaming: 4, tier: 2, weight: 1.66, shot: 'black',
    pros: ['Ryzen 8840HS + Radeon 780M, iGPU terkencang di kelasnya', 'Cyberpunk 35–50 FPS (FSR)', 'Layar 15,6″ lega + numpad', 'Privacy shutter, fingerprint, Rapid Charge'],
    cons: ['RAM sebagian soldered', 'Bodi plastik, ~1,62–1,70 kg', 'Layar 45% NTSC, kurang cocok desain'],
    shopee: ['1830180343/45714690943'], review: ['https://youtube.com/shorts/W2bTvv-gPjg']
  },
  {
    id: 'b7', name: 'Acer Swift Lite 14 SFL14', cpu: 'AMD Ryzen 7 260H', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: false, ssdUp: false, bat: [7, 10], price: 13725000, was: [12500000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 4, gaming: 3, tier: 4, weight: 0.99, shot: 'white',
    pros: ['Super ringan ~990 gram, aluminium', 'Ryzen 7 260H 8-core/16-thread', 'Layar 14″ WUXGA 100% sRGB', 'Cyberpunk 30–42 FPS (FSR)'],
    cons: ['RAM soldered', 'Baterai 50Wh standar', 'USB-C tanpa USB4/TB4'],
    shopee: ['12084313/27465567652', '1640009285/47210298891'], review: ['https://www.youtube.com/shorts/7K6uZyBuk5c']
  },
  {
    id: 'b8', name: 'ASUS Expertbook P3 PM3406CKA', cpu: 'Ryzen AI 5 330', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: true, ssdUp: true, bat: [7, 10], price: 14750000, was: [12600000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 2, weight: 1.48, shot: 'white',
    note: 'Harga ini di link 1. Link 2 toko Mall, harganya Rp18,3 jt.',
    pros: ['MIL-STD-810H, keyboard tahan cipratan, keamanan lengkap', '2 slot RAM (hingga 64GB) + 2 slot SSD', 'Baterai 70Wh, layar 14″ WQXGA 100% sRGB', 'Port LAN RJ45, HDMI 2.1'],
    cons: ['Desain formal dan kaku'],
    shopee: ['242545722/49511219743', '43209604/56850576104'], review: ['https://www.youtube.com/shorts/Wi7YlxV3d2M']
  },
  {
    id: 'b9', name: 'Dell 16 DC16255', cpu: 'AMD Ryzen 7 250', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '1TB SSD', ramUp: true, ssdUp: true, bat: [7, 9], price: 13999000, was: [13000000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 2, weight: 1.93, shot: 'photo',
    pros: ['Layar sentuh 16″ WUXGA 16:10 lega', 'Ryzen 7 250, RAM 16GB, SSD 1TB', 'Build kokoh, numpad, ExpressCharge', 'Cyberpunk 30–42 FPS (FSR)'],
    cons: ['Berat ~1,87–1,98 kg', 'Layar glossy memantulkan cahaya', 'Refresh rate 60Hz'],
    shopee: ['1347699624/55758711696', '1584637029/40370548608'], review: ['https://laptopmedia.com/series/dell-16-dc16255-dc16256/']
  },
  {
    id: 'b10', name: 'Acer Aspire 14 AI Touch A14-61MT', cpu: 'AMD Ryzen AI 5 330', gpu: 'AMD Radeon Graphics',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: false, ssdUp: false, bat: [7, 10], price: 13698000, was: [13000000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 5, gaming: 3, tier: 2, weight: 1.26, shot: 'photo', store: 'KLA Computer (Mall)',
    pros: ['Layar sentuh 14″ WUXGA 100% sRGB', '2x USB4 + Wi-Fi 6E', 'NPU 50 TOPS, baterai 65Wh', 'Cyberpunk 30–40 FPS (FSR)'],
    cons: ['RAM soldered', 'Bodi plastik, tidak semewah seri Swift'],
    shopee: ['318218543/44184501413', '239103282/56813102844'], review: ['https://www.facebook.com/watch/?v=2469610556830236']
  },
  {
    id: 'b11', name: 'HP OmniBook 5 16', cpu: 'AMD Ryzen AI 7 350', gpu: 'Radeon 860M',
    ram: '16GB DDR5', ssd: '512GB SSD', ramUp: false, ssdUp: true, bat: [10, 10], price: 15199000, was: [13100000, '2026-11-11'], checked: '2026-12-24',
    kuliah: 5, gaming: 4, tier: 2, weight: 1.8, shot: 'photo',
    pros: ['Ryzen AI 7 350 + Radeon 860M, Cyberpunk 35–50 FPS', 'Layar 16″ WUXGA anti-glare + FreeSync', 'Bodi aluminium, baterai 59Wh ±10+ jam', 'Numpad, tombol Copilot, 2x USB-C'],
    cons: ['RAM soldered', '16″ ~1,80 kg, agak besar', 'Layar ~62,5% sRGB, kurang untuk editing warna'],
    shopee: ['1127285855/47459843896'], review: ['https://www.youtube.com/shorts/a60ipLrsofM']
  },
  {
    id: 'c1', name: 'Dell Pro 14 Essential PV14255', cpu: 'Ryzen 5 220', gpu: 'AMD Radeon Graphics',
    ram: '8GB DDR5', ssd: '512GB SSD', ramUp: true, ssdUp: true, bat: [7, 10], price: 8800000, checked: '2026-11-11',
    kuliah: 4, gaming: 2, tier: 3, weight: 1.54, shot: 'photo', habis: true,
    note: 'Stoknya habis per 24 Des 2026, dan belum ketemu listing pengganti.',
    pros: ['Paling terjangkau di lini bisnis Dell', 'Ryzen 5 220 efisien untuk kerja harian', 'Layar 14″ WUXGA 16:10 tajam', 'Bodi kokoh, ExpressCharge'],
    cons: ['OS DOS, Windows/Office install sendiri', 'RAM cuma 8GB, disarankan upgrade', 'Tanpa backlit & fingerprint'],
    shopee: [], review: ['https://www.youtube.com/watch?v=opznxD0PoHY']
  }
];
