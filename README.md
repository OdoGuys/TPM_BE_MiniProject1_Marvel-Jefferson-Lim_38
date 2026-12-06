# Kebun Kecil

Mini Project 1 Back End (TPM 38) untuk PT Kreativa Inovasi. Ini prototype frontend sederhana, dibuat dengan HTML dan Vanilla JavaScript (ES Modules), sebelum lanjut ke REST API di minggu berikutnya.

## Tema

Kebun Kecil adalah jurnal perawatan tanaman hias. Kita bisa mencatat tanaman yang dipunya, lengkap dengan jenis, kebutuhan cahaya, tinggi, dan jadwal siramnya. Aplikasi menghitung kapan tanaman harus disiram lagi dan memberi tanda kalau sudah telat.

## Fitur

- Form tambah dan edit tanaman dengan input text, select, number, date, email, dan textarea. Setiap field punya label dan pesan error.
- Tabel koleksi tanaman yang dirender lewat DOM (`createElement`, `textContent`). Tidak ada `innerHTML` untuk data dari user, jadi aman dari DOM-based XSS.
- Tambah, edit, hapus, dan tombol "Siram" untuk mencatat penyiraman hari ini. Semua data disimpan sementara di array of objects.
- Pencarian nama dan filter jenis tanaman.
- Ringkasan jumlah tanaman, yang telat disiram, dan yang harus disiram hari ini.
- Simulasi async/await: loading data, simpan, ubah, dan hapus punya delay lewat `Promise` dan `setTimeout`. Error ditangani dengan `try...catch`.
- Centang "Simulasikan error server" di bawah form kalau mau lihat penanganan error bekerja.

## Struktur folder

```
TPM_BE_MiniProject1_Odoo_38/
├── index.html
├── css/
│   └── style.css
├── src/
│   ├── data/
│   │   └── state.js        # state dan fungsi pengolah data (tanpa DOM)
│   ├── utils/
│   │   ├── helpers.js      # validasi, tanggal, ID
│   │   └── asyncSim.js     # simulasi async/await
│   ├── ui/
│   │   └── render.js       # rendering DOM
│   └── app.js              # event handler dan penghubung antar modul
├── .gitignore
├── package.json
└── README.md
```

## Cara menjalankan

ES Modules tidak bisa jalan kalau file dibuka langsung (`file://`), jadi perlu static server.

**Pakai Live Server di VS Code**
1. Buka folder proyek di VS Code.
2. Install ekstensi Live Server.
3. Klik kanan `index.html`, pilih Open with Live Server.

**Pakai Node.js**
```
npm start
```
Lalu buka alamat yang muncul di terminal (biasanya http://localhost:3000).

## Catatan

Data tidak disimpan permanen. Kalau halaman di-refresh, data kembali ke contoh awal. Penyimpanan ke database baru dibahas di Week 2.
