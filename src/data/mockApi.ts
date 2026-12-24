import {
  IPrayerTime,
  IEvent,
  IArticle,
  IGalleryImage,
  IAnnouncement,
  IMosqueProfile,
  IKasSummary,
  ITransaction,
  IPlannedProject
} from "@/types";

export const getPrayerTimes = async (): Promise<IPrayerTime> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        date: new Date().toISOString().split("T")[0],
        hijriDate: "27 Sya'ban 1445 H", // Placeholder, will be replaced with real-time UI
        subuh: "04:30",
        terbit: "05:45",
        dzuhur: "11:55",
        ashar: "15:10",
        maghrib: "18:05",
        isya: "19:15",
      });
    }, 500); // Simulate network latency
  });
};

export const getEvents = async (): Promise<IEvent[]> => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return [
    {
      id: "EV-001",
      title: "Tafsir Al-Qur'an Surat Al-Kahfi",
      speaker: "Ustadz H. Ahmad Abdullah",
      date: new Date(Date.now() + 86400000).toISOString(),
      timeInfo: "Ba'da Maghrib - Selesai",
      location: "Ruang Utama Masjid Darul Iqomah",
      category: "Kajian Rutin",
    },
    {
      id: "EV-002",
      title: "Kajian Fiqih Muamalah Kontemporer",
      speaker: "Ustadz Dr. Budi Santoso",
      date: new Date(Date.now() + 172800000).toISOString(),
      timeInfo: "09:00 - 11:00 WIB",
      location: "Aula Serbaguna Masjid",
      category: "Pendidikan",
    }
  ];
};

export const getKasSummary = async (): Promise<IKasSummary> => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return {
    totalBalance: 125500000,
    monthlyIncome: 15400000,
    monthlyExpense: 8200000,
    lastUpdated: new Date().toISOString(),
  };
};

export const getTransactions = async (): Promise<ITransaction[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return [
    {
      id: "TRX-001",
      description: "Infaq Jumat Minggu Ke-1",
      type: "income",
      amount: 4500000,
      date: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: "TRX-002",
      description: "Pembayaran Listrik & PDAM",
      type: "expense",
      amount: 1200000,
      date: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: "TRX-003",
      description: "Kafalah Ustadz Kajian Rutin",
      type: "expense",
      amount: 1500000,
      date: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: "TRX-004",
      description: "Infaq Jumat Minggu Ke-4",
      type: "income",
      amount: 3800000,
      date: new Date(Date.now() - 86400000 * 8).toISOString(),
    },
    {
      id: "TRX-005",
      description: "Donasi Hamba Allah (Transfer)",
      type: "income",
      amount: 2000000,
      date: new Date(Date.now() - 86400000 * 10).toISOString(),
    }
  ];
};

export const getPlannedProjects = async (): Promise<IPlannedProject[]> => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return [
    {
      id: "PRJ-001",
      title: "Perluasan Area Wudhu & Toilet",
      description: "Pembangunan fasilitas wudhu baru kapasitas 20 orang untuk mengantisipasi jamaah sholat Jumat yang terus bertambah.",
      budgetEstimated: 85000000,
      budgetCollected: 42500000,
      status: "in-progress",
      estimatedCompletion: new Date(Date.now() + 60 * 86400000).toISOString(),
    },
    {
      id: "PRJ-002",
      title: "Pengadaan Karpet Shaf Baru",
      description: "Penggantian karpet shaf jamaah yang sudah menipis dengan karpet kualitas Turki tebal 15mm.",
      budgetEstimated: 35000000,
      budgetCollected: 35000000,
      status: "completed",
    },
    {
      id: "PRJ-003",
      title: "Pemasangan Kanopi Halaman",
      description: "Pemasangan kanopi spandek untuk melindungi jamaah dari hujan dan panas saat area utama penuh.",
      budgetEstimated: 55000000,
      budgetCollected: 12000000,
      status: "planning",
    },
  ];
};

export const getArticles = async (): Promise<IArticle[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return [
    {
      id: "ART-001",
      slug: "khutbah-jumat-menjaga-amanah",
      title: "Menjaga Amanah dalam Kehidupan Bermasyarakat",
      excerpt: "Amanah bukan hanya urusan jabatan atau harta, tetapi juga setiap tanggung jawab yang kita pikul di rumah, masjid, dan lingkungan.",
      content: `<h2>Makna Amanah</h2><p>Amanah berarti dapat dipercaya dalam menjalankan tanggung jawab yang telah diterima. Dalam kehidupan bermasyarakat, amanah dapat hadir dalam bentuk menjaga nama baik keluarga, menunaikan pekerjaan dengan sungguh-sungguh, menyampaikan informasi secara benar, serta mengelola dana dan fasilitas umum secara transparan.</p><h2>Amanah dalam Rumah Tangga dan Lingkungan</h2><p>Orang tua memiliki amanah mendidik dan membimbing keluarga. Pemuda memiliki amanah memelihara lingkungan dan membantu tetangga. Pengurus masjid memiliki amanah menjaga fasilitas, program, dan keuangan secara bertanggung jawab. Semua peran ini mempunyai konsekuensi moral meskipun tidak selalu memperoleh jabatan formal.</p><h2>Meneladani Sikap Amanah</h2><p>Al-Qur'an mengingatkan agar manusia menunaikan amanah kepada yang berhak menerima dan memutuskan perkara dengan adil. Karena itu, amanah seharusnya tidak dilihat sebagai peluang untuk keuntungan pribadi, melainkan sebagai amanat yang kelak dipertanggungjawabkan.</p><h2>Langkah Praktis</h2><p>Kita dapat menjaga amanah dengan menetapkan batas tanggung jawab, mencatat keputusan dan penggunaan dana, meminta pertanggungjawaban secara berkala, serta berani mengakui kesalahan dan memperbaikinya. Budaya amanah tumbuh ketika kebenaran lebih dihargai daripada kedekatan pribadi.</p><p><em>Artikel ini merupakan tulisan redaksi untuk pembelajaran umum dan bukan kutipan teks Khutbah Jumat resmi.</em></p>`,
      author: "Tim Redaksi DKM",
      category: "Khutbah Jumat",
      publishedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      references: [
        { title: "Al-Qur'an — Surah An-Nisa' 58", url: "https://quran.kemenag.go.id/" },
        { title: "Situs Resmi Bimas Islam Kemenag", url: "https://bimasislam.kemenag.go.id/" },
      ],
    },
    {
      id: "ART-002",
      slug: "adab-masuk-masjid",
      title: "Adab dan Tata Krama Memasuki Masjid",
      excerpt: "Masjid adalah rumah Allah. Ketahui adab-adab yang perlu dijaga mulai dari membaca doa, mendahulukan kaki kanan, hingga tahiyatul masjid.",
      content: `<h2>Masuk Masjid dengan Adab</h2><p>Masjid merupakan tempat ibadah yang perlu dijaga kesucian, ketertiban, dan kenyamanannya. Ketika memasuki masjid, umat dianjurkan memulai dengan niat baik, membaca doa masuk masjid, mendahulukan kaki kanan, serta melaksanakan shalat tahiyatul masjid ketika waktu dan kesempatan memungkinkan.</p><h2>Menjaga Ketenangan</h2><p>Ponsel sebaiknya disenyapkan atau diatur agar tidak mengganggu jamaah. Percakapan dapat dibatasi pada hal yang bermanfaat dan disampaikan dengan tenang. Perbedaan ruang bagi perempuan dan laki-laki perlu dihormati sesuai ketentuan pengelola masjid setempat.</p><h2>Merawat Lingkungan Masjid</h2><p>Membersihkan alas kaki yang kotor, tidak membuang sampah sembarangan, menjaga kebersihan wudu, serta memastikan tidak meninggalkan barang di lorong adalah bentuk tanggung jawab bersama. Anak-anak sebaiknya didampingi agar dapat mengenal suasana ibadah tanpa mengganggu jamaah lain.</p><h2>Keluar dari Masjid</h2><p>Ketika meninggalkan masjid, dianjurkan membaca doa dan mendahulukan kaki kiri sebagaimana adab yang diajarkan. Semoga kehadiran di masjid tidak berhenti pada ritual fisik, tetapi membawa dampak baik setelah kita kembali ke rumah dan masyarakat.</p>`,
      author: "Ust. Abdullah",
      category: "Adab Islam",
      publishedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      references: [
        { title: "Al-Qur'an — Surah Al-Baqarah 144", url: "https://quran.kemenag.go.id/" },
        { title: "Situs Resmi Bimas Islam Kemenag", url: "https://bimasislam.kemenag.go.id/" },
      ],
    },
    {
      id: "ART-003",
      slug: "sejarah-perkembangan-islam-cipari",
      title: "Sejarah Singkat Perkembangan Islam di Cipari",
      excerpt: "Mengenal lebih dekat lembaran sejarah dan tokoh-tokoh penyebar agama Islam pertama di kawasan Cipari.",
      content: `<h2>Catatan Sejarah Lokal</h2><p>Artikel ini perlu diselaraskan dengan arsip dan narasi resmi masyarakat Cipari. Nama tokoh, tahun berdirinya lembaga, serta perkembangan pendidikan Islam sebaiknya dikonfirmasi kepada pengurus masjid, tokoh masyarakat, dan arsip desa atau kecamatan.</p><h2>Masjid sebagai Titik Pertemuan</h2><p>Masjid umumnya tumbuh sebagai pusat ibadah sekaligus ruang pertemuan. Kajian, pendidikan Al-Qur'an, gotong royong, dan kegiatan sosial dapat menjadi jejak awal perkembangan kehidupan keagamaan di suatu desa.</p><h2>Memelihara Ingatan Komunitas</h2><p>Sejarah lokal dapat didokumentasikan melalui foto, wawancara, buku tamu, dokumen pembangunan, dan catatan pengurus masjid. Penulisan yang baik membedakan fakta yang terverifikasi dengan cerita lisan yang masih perlu pencocokan sumber.</p><p><em>Data tokoh dan kronologi Cipari pada artikel ini belum diterapkan sebagai fakta final dan perlu konfirmasi pengurus setempat.</em></p>`,
      author: "Tim Sejarah DKM",
      category: "Sejarah",
      publishedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
      references: [
        { title: "Profil dan Arsip Pemerintah Kabupaten Cilacap", url: "https://cilacapkab.go.id/" },
        { title: "Portal Statistik Pemerintah Indonesia", url: "https://www.bps.go.id/" },
      ],
    },
    {
      id: "ART-004",
      slug: "pentingnya-zakat",
      title: "Memahami Esensi dan Keutamaan Zakat Harta",
      excerpt: "Zakat bukan hanya kewajiban, tapi juga jembatan sosial yang menghubungkan antara yang berlebih dengan yang membutuhkan.",
      content: `<h2>Zakat sebagai Sistem Kepedulian</h2><p>Zakat merupakan kewajiban bagi muslim yang telah memenuhi syarat dan menjadi salah satu pilar utama kehidupan umat. Zakat mengarahkan sebagian harta kepada golongan yang berhak dan membantu mengurangi kesenjangan sosial.</p><h2>Beda Zakat dengan Sedekah</h2><p>Zakat memiliki ketentuan harta, nisab, haul untuk jenis harta tertentu, dan golongan penerima yang lebih spesifik. Sedekah bersifat lebih luas dan dapat diberikan sepanjang waktu. Untuk memastikan ketentuan yang berlaku pada jenis harta tertentu, perlu merujuk lembaga resmi atau ahli fikih yang kompeten.</p><h2>Menyalurkan secara Terukur</h2><p>Penerima zakat perlu diverifikasi dan dana perlu dikelola secara transparan. Pengelola disarankan mencatat penyaluran, menyampaikan laporan, dan menjaga privasi mustahik. Zakat tidak hanya dinilai dari terkumpulnya dana, tetapi juga dampaknya bagi penerima.</p><h2>Memulai dengan Literasi</h2><p>Jamaah dapat mengenali jenis zakat yang diwajibkan, menghitung sesuai ketentuan yang berlaku, dan menyalurkannya melalui lembaga resmi serta terpercaya.</p>`,
      author: "Ust. Budi Santoso",
      category: "Fiqih Zakat",
      publishedAt: new Date(Date.now() - 86400000 * 15).toISOString(),
      references: [
        { title: "BAZNAS — Informasi Zakat", url: "https://baznas.go.id/" },
        { title: "Al-Qur'an — Surah At-Taubah 60", url: "https://quran.kemenag.go.id/" },
      ],
    },
    {
      id: "ART-005",
      slug: "mendidik-anak-di-era-digital",
      title: "Tantangan Mendidik Anak Ala Nabi di Era Digital",
      excerpt: "Bagaimana cara kita melindungi generasi penerus dari dampak negatif gadget berdasarkan teladan Rasulullah?",
      content: `<h2>Pendampingan Lebih Penting daripada Larangan Saja</h2><p>Gawai memberi akses luas pada informasi, pendidikan, hiburan, dan hubungan sosial. Namun dampaknya juga dapat berupa paparan konten tidak sehat, kecanduan, dan berkurangnya interaksi langsung. Pendidikan yang baik perlu menggabungkan teladan, komunikasi, dan aturan yang konsisten.</p><h2>Teladan dalam Rumah Tangga</h2><p>Anak-anak belajar dari pola penggunaan gawai orang tua. Waktu makan, belajar, ibadah, dan tidur sebaiknya dilindungi dari gangguan layar. Aturan yang disepakati bersama cenderung lebih mudah dijalankan daripada larangan sepihak.</p><h2>Langkah Aman dan Bertahap</h2><p>Sesuaikan aturan dengan usia anak, gunakan fitur pengawasan yang tersedia, ajak anak membahas konten yang ditemui, dan berikan alternatif kegiatan positif. Jika ada paparan atau perilaku berisiko, respons orang tua sebaiknya tidak mempermalukan anak di depan umum.</p>`,
      author: "Hj. Siti Aminah",
      category: "Keluarga",
      publishedAt: new Date(Date.now() - 86400000 * 20).toISOString(),
      references: [
        { title: "Komdigi — Literasi Digital", url: "https://www.literasidigital.id/" },
        { title: "Al-Qur'an — Surah Luqman 13-19", url: "https://quran.kemenag.go.id/" },
      ],
    },
    {
      id: "ART-006",
      slug: "persiapan-menyambut-ramadhan",
      title: "5 Persiapan Utama Menyambut Bulan Suci Ramadhan",
      excerpt: "Ramadhan semakin dekat. Persiapkan jiwa dan raga agar kita dapat meraih kemuliaan malam Lailatul Qadar.",
      content: `<h2>1. Menata Niat</h2><p>Mulai dengan niat menjadikan Ramadhan sebagai waktu untuk memperbaiki ibadah dan akhlak, bukan sekadar rutinitas menahan lapar.</p><h2>2. Menyelesaikan Hutang dan Komunikasi</h2><p>Utamakan penyelesaian kewajiban kepada orang lain serta memperbaiki hubungan yang sempat renggang. Persiapan sosial sama pentingnya dengan persiapan ritual.</p><h2>3. Menyusun Jadwal Ibadah</h2><p>Tetapkan target yang realistis untuk membaca Al-Qur'an, shalat malam, sedekah, dan istirahat. Konsistensi yang terukur lebih berkelanjutan daripada target yang hanya kuat di awal.</p><h2>4. Menjaga Kesehatan</h2><p>Atur pola makan, tidur, dan aktivitas agar ibadah tetap dijalankan dengan sehat. Orang tertentu yang memerlukan pertimbangan medis sebaiknya berkonsultasi dengan tenaga kesehatan.</p><h2>5. Merencanakan Sedekah dan Pelayanan</h2><p>Siapkan program berbagi yang dapat dijalankan keluarga atau masjid secara transparan, misalnya bantuan kebutuhan pokok atau layanan bagi lansia dan jamaah rentan.</p>`,
      author: "Tim Redaksi DKM",
      category: "Spiritual",
      publishedAt: new Date(Date.now() - 86400000 * 25).toISOString(),
      references: [
        { title: "Al-Qur'an — Surah Al-Baqarah 183", url: "https://quran.kemenag.go.id/" },
        { title: "Situs Resmi Bimas Islam Kemenag", url: "https://bimasislam.kemenag.go.id/" },
      ],
    },
  ];
};

export const getGallery = async (): Promise<IGalleryImage[]> => {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return [
    {
      id: "IMG-001",
      url: "/images/gallery/tampak-depan.jpg",
      alt: "Tampak depan Masjid Darul Iqomah",
      caption: "Suasana Masjid menjelang waktu Ashar",
    },
    {
      id: "IMG-002",
      url: "/images/gallery/kajian-mingguan.jpg",
      alt: "Kajian rutin ahad pagi",
      caption: "Antusiasme warga Cipari pada kajian Ahad pagi",
    },
    {
      id: "IMG-003",
      url: "/images/gallery/kegiatan-remaja.jpg",
      alt: "Kegiatan Remaja Masjid",
      caption: "Pembinaan Tahsin Quran bersama Remaja Masjid",
    },
    {
      id: "IMG-004",
      url: "/images/gallery/tampak-depan.jpg",
      alt: "Pelayanan Zakat",
      caption: "Penyerahan zakat kepada mustahik",
    },
    {
      id: "IMG-005",
      url: "/images/gallery/kajian-mingguan.jpg",
      alt: "Buka Puasa Bersama",
      caption: "Semarak buka puasa sunnah jamaah masjid",
    },
    {
      id: "IMG-006",
      url: "/images/gallery/kegiatan-remaja.jpg",
      alt: "Kerja Bakti",
      caption: "Gotong royong membersihkan area masjid",
    }
  ];
};

export const getAnnouncements = async (): Promise<IAnnouncement[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return [
    {
      id: "ANN-001",
      message: "Sholat Jumat minggu ini akan diisi oleh penceramah tamu: KH. Fakhruddin dari Cilacap Kota.",
      linkText: "Lihat Jadwal Khatib",
      linkUrl: "#",
      type: "info",
    }
  ];
};

export const getMosqueProfile = async (): Promise<IMosqueProfile> => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return {
    name: "Masjid Darul Iqomah",
    address: "Jl. Cisorah, RT 09 RW 01, Cipari, Cilacap",
    contact: {
      phone: "+62 812-3456-7890",
      email: "info@daruliqomahcipari.or.id",
      instagram: "@daruliqomah.cipari",
    },
    vision: "Menjadi pusat ibadah dan pembinaan umat Islam yang rahmatan lil 'alamin di kawasan Cipari dan sekitarnya.",
    shortHistory: "Didirikan secara swadaya oleh masyarakat lingkungan Cisorah pada tahun 1990 sebagai musholla kecil, kemudian berkembang dan dipugar menjadi masjid jami yang repsesentatif pada tahun 2005.",
  };
};
