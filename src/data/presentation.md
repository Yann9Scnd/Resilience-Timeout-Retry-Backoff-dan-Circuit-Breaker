## opening | Resilience: Timeout, Retry, Backoff, dan Circuit Breaker
kicker: Sistem Terdistribusi
lead: Kelompok 3
> Buka presentasi. Catatan: judul ini berasal dari dokumen sumber, tetapi isi slide membahas clock synchronization. Konfirmasi judul sebelum tampil.

## members | Anggota Kelompok
kicker: Kelompok 3
- Almyra Febriana Feriza
- Inas Hasna Mufida
- Annisa Kholifatul Nabila
- Maylany Hellena Pratama Putri
- Aini Nur Azizah
- Muhammad Mardiansyah
- Ahmad Dio Raihan Fahrizal
> Perkenalkan tujuh anggota kelompok.

## cards | Capaian Belajar
kicker: Learning Outcomes
- Physical Clock dan Clock Drift :: clock
- Sinkronisasi Waktu :: sync
- Monotonic Time dan Event Ordering :: order
- Mitigasi Anomali Data :: shield
> Empat pokok pembelajaran hari ini.

## concept:servers | Pentingnya Waktu dalam Sistem Terdistribusi
kicker: Motivasi
- Urutan Transaksi
- Kedaluwarsa Cache
- Audit dan Forensik
- Penjadwalan Tugas
> Setiap poin bergantung pada kesepakatan waktu antarnode. Klik atau tekan Next untuk menyorot node.

## concept:physical | Konsep Physical Clock
kicker: Physical Clock
- Kristal Kuarsa
- Register Counter
- Wall-Clock Time
> Kristal bergetar, counter bertambah, hasilnya dikonversi menjadi waktu UTC.

## concept:drift | Penyebab Perbedaan Jam Antarmesin
kicker: Clock Drift
- Toleransi Pabrik
- Suhu dan Usia Komponen
- Jeda Virtualisasi
- Clock Drift
$ 50 ppm ≈ 4,3 detik per hari
> Drift 50 ppm sekitar 4,3 detik per hari (50 x 10^-6 x 86.400 s). Jalankan simulasi; animasi jarum diperbesar agar terlihat.

## concept:offset | Clock Offset vs Clock Drift
kicker: Perbandingan
- Clock Offset :: selisih waktu dua jam pada satu saat
- Clock Drift :: selisih kecepatan jalan dua jam
$ θ = C_A(t) - C_B(t)
$ ρ = dC/dt - 1
> Offset adalah posisi berbeda. Drift adalah kecepatan berbeda. Offset yang konstan menjadi parallel, drift membuat garis menyimpang.

## concept:impact | Dampak Clock Drift
kicker: Dampak
- Akumulasi Error
- Kegagalan Build dan Make
- Penolakan Sertifikat TLS
- Split-Brain Lease
> Simulasi tiga server; satu server drift makin jauh.

## concept:sync | Clock Synchronization
kicker: Sinkronisasi
- Sinkronisasi Eksternal
- Sinkronisasi Internal
> Eksternal: mengacu ke sumber waktu referensi. Internal: antarnode saling menyelaraskan.

## concept:ntp | Cara Kerja Sinkronisasi Waktu
kicker: Algoritma Cristian / NTP
- t0 :: Client mengirim permintaan
- t1 :: Server menerima permintaan
- t2 :: Server mengirim balasan
- t3 :: Client menerima balasan
$ delay = (t3 - t0) - (t2 - t1)
$ offset = ((t1 - t0) + (t2 - t3)) / 2
> Jalankan simulasi paket. Rumus muncul setelah simulasi selesai.

## placeholder | Metode Sinkronisasi Waktu
kicker: Menunggu Materi
status: Konten belum tersedia di dokumen sumber. Slot ini menunggu pengisian atau persetujuan materi tambahan.
> Dokumen sumber hanya menyediakan judul. Jangan mengarang isi.

## concept:mono | Monotonic Time
kicker: Monotonic Clock
- Kebal Lompatan NTP
- Wajib untuk Timeout
> Counter hanya maju. Tekan tombol koreksi NTP untuk melihat wall clock mundur.

## compare:mono | Physical Clock vs Monotonic Clock
kicker: Perbandingan
| Aspek | Physical Clock | Monotonic Clock
| Representasi | Tanggal dan jam kalender | Penghitung durasi
| Perilaku | Bisa melompat | Selalu naik
| Penggunaan | Timestamp log | Timer dan benchmark
> Bandingkan tiga baris.

## concept:log | Timestamp
kicker: Timestamp
lead: Timestamp adalah penanda waktu yang merekam kapan sebuah event terjadi.
- Merekam waktu terjadinya event
- Dipakai pada log, transaksi, dan pesan
> Event log dengan timestamp di sebelah kanan.

## concept:ordering | Event Ordering
kicker: Event Ordering
lead: Pengurutan kejadian pada berbagai node.
- Setiap node mencatat event sendiri
- Urutan global harus disusun dari event semua node
> Event muncul berurutan pada tiga node.

## concept:skew | Mengapa Timestamp Gagal Menentukan Urutan?
kicker: Keterbatasan Timestamp
- Clock Skew Antarnode
- Latensi Jaringan
- Lompatan Mundur NTP
> Node B terlambat, sehingga event penerimaan tampak lebih awal dari pengiriman.

## concept:causal | Causal Ordering
kicker: Happened-Before
- Proses Sama :: event pada proses yang sama berurutan
- Pengiriman Pesan :: kirim terjadi sebelum terima
- Transitif :: jika a → b dan b → c maka a → c
- Concurrent :: tidak ada jalur kausal
> Klik dua event pada graf untuk melihat hubungannya.

## concept:logical | Logical Clock
kicker: Logical Clock
- Fokus Kausalitas
- Tahan Clock Drift
> Counter logis tetap konsisten walau jam fisik berbeda.

## concept:lamport | Algoritma Lamport Clock
kicker: Lamport
- Event Lokal :: counter +1
- Kirim Pesan :: counter +1
- Terima Pesan :: max(counter lokal, counter pesan) +1
> Gunakan tombol Step atau Play. Anda juga bisa memicu event manual per node.

## compare:logical | Physical Clock vs Logical Clock
kicker: Menunggu Materi
status: Detail perbandingan belum tersedia di dokumen sumber. Tabel menunggu konfirmasi.
| Aspek | Physical Clock | Logical Clock
| - | - | -
| - | - | -
| - | - | -
> Dokumen hanya menyediakan judul perbandingan.
