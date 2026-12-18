/** Indonesian level text: [goal, hint]. World-level hints live under `world.N.hint2`. */
const L: Record<string, [string, string]> = {
  w1l1: [
    'Antar Rako ke sarangnya dengan 2 langkah maju.',
    'Tarik blok "maju" dua kali ke area kerja dan sambungkan.',
  ],
  w1l2: [
    'Jalan ke kanan, lalu belok ke bawah menuju sarang.',
    'Setelah maju dua kali, kamu perlu "belok kanan".',
  ],
  w1l3: [
    'Ambil ikan di jalan, lalu sampai ke sarang.',
    'Ikan ada di depanmu. Pakai blok "ambil ikan" saat berdiri di atasnya.',
  ],
  w1l4: [
    'Ikuti jalan berkelok sampai sarang.',
    'Jalannya zig-zag: maju, belok, maju, belok. Perhatikan arah beloknya!',
  ],
  w1l5: ['Kumpulkan semua ikan sebelum masuk sarang.', 'Berhenti di setiap ikan dan ambil sebelum lanjut.'],
  w1l6: [
    'Tebak: Rako akan berhenti di kotak yang mana?',
    'Jalankan program di kepalamu, satu blok demi satu blok.',
  ],
  w1l7: [
    'Program ini punya kesalahan. Perbaiki supaya Rako sampai sarang.',
    'Jalankan dulu dan lihat di langkah mana Rako salah jalan.',
  ],
  w1l8: [
    'Capai sarang dengan blok sesedikit mungkin.',
    'Ada langkah yang bisa dihapus tanpa mengubah hasil?',
  ],
  w1l9: [
    'Cari dan perbaiki kesalahan agar semua ikan terambil.',
    'Lihat bagian yang Rako lewati tanpa mengambil ikan.',
  ],
  w2l1: ['Pakai blok ulang supaya maju 5 kali.', 'Taruh "maju" di dalam blok "ulangi".'],
  w2l2: [
    'Ambil semua ikan di lorong dengan satu perulangan.',
    'Pola yang berulang: maju lalu ambil. Ulangi!',
  ],
  w2l3: ['Lewati tikungan: ulangi pola yang sama.', 'Cari bagian yang sama berulang-ulang di jalan.'],
  w2l4: [
    'Kumpulkan ikan dengan perulangan, hemat blok!',
    'Satu perulangan cukup kalau polanya sama tiap putaran.',
  ],
  w2l5: [
    'Pola zig-zag: ulangi sampai ke sarang.',
    'Pola berulangnya adalah "maju, belok kanan, maju, belok kiri".',
  ],
  w2l6: ['Tebak hasil perulangan ini.', 'Hitung berapa kali isi perulangan dijalankan.'],
  w2l7: ['Perulangan di dalam perulangan! Ambil semua ikan.', 'Perulangan luar mengulang satu baris penuh.'],
  w2l8: ['Kelilingi cincin karang dengan blok sedikit.', 'Satu sisi cincin diulang empat kali.'],
  w2l9: ['Perbaiki perulangan yang salah hitung.', 'Hitung ulang: berapa kali seharusnya diulang?'],
  w3l1: ['Maju terus sampai sarang, tanpa menghitung langkah.', 'Pakai "ulangi sampai di sarang".'],
  w3l2: ['Kalau ada ikan di sini, ambil!', 'Blok "jika ada ikan" dipasang di dalam perulangan.'],
  w3l3: ['Belok kalau jalan di depan buntu.', 'Pakai "jika tidak ada jalan di depan".'],
  w3l4: ['Maju kalau bisa, kalau tidak belok.', 'Blok "jika-kalau tidak" punya dua cabang.'],
  w3l5: ['Ambil ikan sambil menyusuri jalan.', 'Cek ikan dulu, baru maju.'],
  w3l6: ['Ikuti dinding sampai ketemu sarang.', 'Selalu cek kanan dulu: kalau ada jalan, belok.'],
  w3l7: ['Labirin! Satu program untuk semua belokan.', 'Gabungkan perulangan dan "jika-kalau tidak".'],
  w3l8: ['Tebak: ke mana Rako akan berakhir?', 'Ikuti tiap pengecekan seperti Rako melakukannya.'],
  w3l9: ['Program ini macet. Perbaiki syaratnya.', 'Periksa syarat "jika": apakah sudah tepat?'],
  w4l1: ['Gambar garis lurus sepanjang 100.', 'Pakai blok "maju sejauh" dengan angka 100.'],
  w4l2: ['Gambar huruf L.', 'Garis, belok 90 derajat, garis lagi.'],
  w4l3: ['Gambar persegi dengan perulangan.', 'Persegi: 4 sisi, 4 belokan 90°.'],
  w4l4: ['Gambar segitiga berwarna.', 'Segitiga belok 120° tiap sudut.'],
  w4l5: ['Gambar bintang!', 'Bintang lima sudut belok 144°.'],
  w4l6: ['Gambar heksagon.', 'Enam sisi, belok 60° tiap sudut.'],
  w4l7: ['Gambar bunga dari perulangan di dalam perulangan.', 'Gambar satu kelopak, lalu putar dan ulangi.'],
  w4l8: [
    'Gambar spiral dengan variabel yang bertambah.',
    'Naikkan variabel di tiap putaran supaya garis makin panjang.',
  ],
  w4l9: ['Tebak gambar yang dihasilkan program ini.', 'Hitung sudut belok total.'],
  w5l1: ['Buat fungsi untuk satu gerakan, lalu panggil.', 'Tarik blok "fungsi A" dan isi gerakannya.'],
  w5l2: ['Pakai fungsi supaya tidak mengulang blok.', 'Panggil fungsi A tiap kali butuh gerakan itu.'],
  w5l3: ['Pakai variabel untuk menghitung ikan.', 'Setiap ambil ikan, tambah penghitung.'],
  w5l4: ['Susun fungsi untuk jalan berpola.', 'Fungsi bisa memanggil blok lain, termasuk perulangan.'],
  w5l5: [
    'Fungsi dengan parameter: jarak berbeda-beda.',
    'Parameter adalah angka yang bisa kamu ganti tiap panggilan.',
  ],
  w5l6: ['Hitung ikan dengan variabel, putuskan pakai "jika".', 'Bandingkan variabel dengan angka.'],
  w5l7: ['Capai tujuan dengan blok sesedikit mungkin.', 'Fungsi berparameter menghemat banyak blok.'],
  w5l8: ['Fungsi ini punya kesalahan. Perbaiki!', 'Periksa isi fungsi: setiap blok di dalamnya.'],
  w5l9: ['Gambar pola dengan fungsi berparameter.', 'Ganti parameter untuk ukuran berbeda.'],
  w6l1: ['Tebak hasil program ini.', 'Telusuri langkah demi langkah.'],
  w6l2: ['Cari kesalahan di program ini.', 'Jalankan dan amati di langkah mana ia salah.'],
  w6l3: ['Tebak ke mana Rako sampai.', 'Gambar jalur di kertas jika perlu.'],
  w6l4: ['Susun program dengan perulangan dan syarat.', 'Gabungkan "ulangi" dengan "jika".'],
  w6l5: ['Hitung ikan dan ambil keputusan.', 'Variabel menyimpan hitunganmu.'],
  w6l6: ['Perbaiki program yang tersesat.', 'Periksa syarat belok dan syarat berhenti.'],
  w6l7: ['Labirin gelap! Hanya ikan bercahaya yang dihitung.', 'Hanya ambil ikan yang bersinar.'],
  w6l8: ['Optimalkan dengan fungsi dan perulangan.', 'Cari pola yang berulang dan jadikan fungsi.'],
  w6l9: [
    'Tantangan akhir: gabungkan semuanya!',
    'Perulangan, syarat, variabel, dan fungsi—semua boleh dipakai.',
  ],
};

export const levelsId = {
  level: Object.fromEntries(Object.entries(L).map(([id, [goal, hint]]) => [id, { goal, hint }])),
  world: {
    '1': { hint2: 'Konsep: program dijalankan berurutan, satu blok demi satu. Urutan menentukan hasil.' },
    '2': {
      hint2:
        'Konsep: perulangan menjalankan blok yang sama beberapa kali, jadi kamu tidak perlu menyalin blok.',
    },
    '3': { hint2: 'Konsep: "jika" membuat program memilih berdasarkan keadaan sekitar Rako.' },
    '4': {
      hint2: 'Konsep: gambar dibuat dari garis dan belokan. Jumlah belokan penuh sebuah bentuk adalah 360°.',
    },
    '5': {
      hint2:
        'Konsep: fungsi menyimpan sekelompok blok dengan nama; variabel menyimpan angka yang bisa berubah.',
    },
    '6': {
      hint2:
        'Konsep: debugging berarti menelusuri program langkah demi langkah dan membandingkan dengan yang kamu harapkan.',
    },
  },
};
