# Checklist demo pertama Wero

**Draf latihan.** Skenario sementara memakai contoh gempa dari [PRODUCT.md](PRODUCT.md). Tim masih perlu memilih publikasi MAGMA, wilayah uji, dan posko. Gunakan data contoh berlabel **Simulasi** sampai sumber dan skenario uji disepakati.

## Sebelum latihan

- [ ] Siapkan satu HP warga, layar dasbor posko, dan akun relawan. Gunakan proyek database uji yang sama sesuai [DEVELOPMENT.md](DEVELOPMENT.md).
- [ ] Siapkan satu publikasi dan wilayah sasaran. Periksa siapa yang seharusnya menerima notifikasi.
- [ ] Siapkan beberapa permintaan contoh dengan jumlah kasus lebih banyak dari tim yang tersedia.

## Yang ditunjukkan

| Langkah | Hasil yang terlihat |
| --- | --- |
| 1. Warga membuka notifikasi | HP membuka laporan yang memicu notifikasi. Sumber, waktu, dan label **Simulasi** terlihat. |
| 2. Warga mengirim SOS | HP menampilkan **Tercatat di posko** setelah dikonfirmasi. Dasbor menampilkan kasus yang sama. |
| 3. Posko menawarkan tugas | Tim yang dipilih melihat penawaran. Koordinator masih bisa melihat siapa yang menunggu. |
| 4. Relawan menerima, lalu berangkat | Warga melihat **Tim menerima tugas**, kemudian **Tim sudah berangkat** sebagai pembaruan terpisah. |

## Uji sebelum presentasi

- [ ] Coba notifikasi pada HP terkunci ketika izin dan koneksi aktif. Ketuk dan cocokkan laporan yang terbuka dengan publikasi uji.
- [ ] Putuskan jaringan saat mengirim SOS. Pastikan HP menampilkan status yang sesuai dengan konfirmasi yang diterima. Sambungkan kembali dan ulangi pengiriman kasus yang sama. Dasbor harus tetap memiliki satu kasus.
- [ ] Putuskan jaringan setelah kasus tercatat. HP menampilkan status terakhir beserta waktunya. Setelah tersambung, status terbaru muncul untuk kasus yang sama.
- [ ] Coba menugaskan kasus dari dua sesi koordinator. Pastikan hanya satu tim utama tercatat.
- [ ] Coba buka rincian SOS dengan akun warga lain, koordinator luar wilayah, dan relawan yang tidak ditugaskan. Pastikan setiap akses ditolak.

## Urutan mulai dev

1. **Sepakati skenario dan bagi pemilik tugas.** Tetapkan siapa yang menangani MAGMA dan notifikasi, aplikasi warga, serta posko dan relawan. Catat keputusan produk di [PRODUCT.md](PRODUCT.md).
2. **Buktikan satu SOS dari HP muncul di dasbor.** Jalankan keduanya dengan database uji yang sama. Pakai satu kasus contoh dan cek akses peran dari awal. Ini bisa dimulai sambil menunggu akses MAGMA.
3. **Selesaikan perjalanan kasus sampai tim berangkat.** Tambahkan penawaran, penerimaan, keberangkatan, dan pembaruan di HP warga. Uji kirim ulang dan penugasan bersamaan.
4. **Hubungkan publikasi dan notifikasi.** Uji dengan publikasi contoh berlabel simulasi lebih dulu. Setelah akses tersedia, cocokkan data asli, penerima, dan laporan yang dibuka. Jalankan lagi demo dari awal hingga akhir.
