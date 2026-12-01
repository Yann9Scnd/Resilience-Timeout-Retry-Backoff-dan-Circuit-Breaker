## hero | Resilience: Timeout, Retry, Backoff, dan Circuit Breaker
start: 1
tag: INFORMATIKA
h: Resilience: Timeout, Retry, Backoff, dan Circuit Breaker
tag: PRESENTASI
sub: KELOMPOK 3
sub: ITSK RS DR. SOEPRAOEN
p: Materi ini membahas cara menjaga sistem tetap stabil saat terjadi gangguan layanan.
> Buka presentasi. PERLU KONFIRMASI: judul ini berasal dari dokumen sumber, tetapi seluruh materi membahas physical clock, sinkronisasi waktu, dan logical clock.

## members | Anggota Kelompok
kicker: KELOMPOK 3
* Almyra Febriana Feriza
* Inas Hasna Mufida
* Annisa Kholifatul Nabila
* Maylany Hellena Pratama Putri
* Aini nur azizah
* Muhammad Mardiansyah
* Ahmad Dio Raihan Fahrizal
> Perkenalkan tujuh anggota kelompok.

## cards | Capaian belajar
p: Memahami bagaimana perbedaan waktu antarmesin memengaruhi urutan kejadian dan konsistensi data dalam sistem terdistribusi.
* Physical Clock dan Clock Drift
* Sinkronisasi Waktu
* Monotonic Time dan Event Ordering
* Mitigasi Anomali Data
card: PHYSICAL CLOCK :: Memahami drift dan offset jam perangkat keras. :: clock
card: SINKRONISASI WAKTU :: Menerapkan protokol NTP, PTP, serta monotonic time. :: sync
card: LOGICAL CLOCK :: Mengurutkan kejadian kausal tanpa jam global. :: order
card: MITIGASI ANOMALI :: Mencegah stale read pada arsitektur modern. :: shield
> Empat capaian belajar. Arahkan kursor ke kartu untuk menyorot.

## concept:servers | Pentingnya Waktu dalam Sistem Terdistribusi
- Urutan Transaksi :: Menentukan pemenang konflik penulisan data (Last-Write-Wins).
- Kedaluwarsa Cache :: Mengatur masa berlaku token sesi dan TTL data
- Audit & Forensik: :: Merekonstruksi kronologi insiden keamanan lintas server.
- Penjadwalan Tugas :: Mengeksekusi cron job terdistribusi tanpa duplikasi.
note: Keempat skenario bergantung pada satu acuan waktu bersama. Tekan Next untuk mengaktifkan skenario satu per satu.
> Tekan Next untuk menyorot tiap skenario.

## concept:physical | Konsep Physical Clock
w: 860
p: Penghitung waktu fisik berbasis osilator kristal kuarsa di dalam motherboard komputer.
- Kristal Kuarsa : :: Bergetar pada frekuensi tertentu saat dialiri listrik.
- Register Counter : :: Menurunkan nilai setiap getaran hingga memicu interupsi.
- Wall-Clock Time : :: Dikonversi sistem operasi menjadi format UTC.
```python
import time
from datetime import datetime, timezone

# Epoch timestamp (detik sejak 1 Jan 1970)
epoch_now = time.time()
utc_now = datetime.now(timezone.utc)
print(f"Epoch : {epoch_now}")
print(f"UTC : {utc_now.isoformat()}")
```
note: Alur: kristal bergetar, counter turun hingga memicu interupsi (tick), sistem operasi menjumlahkan tick lalu menampilkannya sebagai waktu UTC.
> Ikuti alur kristal, counter, OS, UTC.

## concept:drift3 | Penyebab Perbedaan Jam Antarmesin
- Toleransi Pabrik :: Kristal kuarsa tidak pernah identik secara fisik
- Suhu & Usia Komponen :: Panas server mengubah frekuensi osilasi kristal.
- Jeda Virtualisasi :: VM kehilangan timer interrupt saat CPU sibuk.
note: Ketiga server mulai dari waktu yang sama. Setiap penyebab membuat jam berjalan dengan laju sedikit berbeda, sehingga selisihnya terus bertambah.
> Tiga server mulai sinkron lalu menyimpang. Tekan Next untuk menyorot tiap penyebab.

## concept:drift | Pengertian Clock Drift
big: ~1-50 ppm
p: Laju pergeseran kecepatan detak jam terhadap waktu referensi standar (UTC).
p: Dalam konteks Clock Drift, artinya:
* ppm (parts per million): Satuan untuk mengukur perbedaan kecepatan jam terhadap waktu referensi.
* ~ (tilde): Menunjukkan nilai perkiraan atau kurang lebih.
* 1-50 ppm: Jam dapat mengalami penyimpangan kecepatan sekitar 1 hingga 50 bagian per sejuta.
p: Drift 50 parts-per-million berarti jam meleset hingga 4,3 detik setiap hari meskipun awalnya disetel tepat.
note: 50 ppm = 50 / 1.000.000 x 86.400 detik ≈ 4,32 detik per hari. Simulasi mempercepat waktu (1 hari ≈ 8 detik) agar selisihnya terlihat.
> Jalankan simulasi. Ganti ppm untuk membandingkan.

## concept:offdrift | Perbedaan Clock Offset dan Clock Drift
- Clock Offset (Selisih Posisi) :: Perbedaan nilai waktu absolut antara dua jam pada satu titik sesaat.
  p: Rumus:
  $ θ = C_A(t) - C_B(t)
- Clock Drift (Selisih Laju) :: Perbedaan kecepatan berjalannya dua jam seiring bertambahnya waktu.
  p: Rumus:
  $ ρ = dC/dt - 1
note: OFFSET: kedua jam berjalan sama cepat, tetapi posisinya berbeda tetap. DRIFT: kedua jam mulai sama, tetapi satu berjalan lebih cepat sehingga selisihnya bertambah.
> Tekan Next: langkah 1 demo offset, langkah 2 demo drift. Bisa juga pakai tombol di diagram.

## concept:impact | Dampak Clock Drift pada Sistem
- Akumulasi Error: :: Selisih waktu membesar tanpa batas jika tidak dikoreksi.
- Kegagalan Build & Make: :: File sumber terbaru dianggap lebih lama dari biner.
- Penolakan Sertifikat TLS :: Koneksi ditolak karena waktu server belum valid.
- Split-Brain Lease: :: Dua node mengklaim lock secara bersamaan.
note: Tekan Next untuk melihat ilustrasi tiap dampak pada tiga node.
> Tekan Next untuk tiap skenario kegagalan.

## concept:sync | Sinkronisasi Waktu
p: Proses menyelaraskan jam internal seluruh node agar tetap berada dalam batas toleransi tertentu.
- Sinkronisasi Eksternal: :: Menyamakan jam dengan sumber UTC (Jam Atom).
- Sinkronisasi Internal: :: Menjaga konsistensi antar node tanpa acuan luar.
note: Mode eksternal: node mengikuti referensi UTC. Mode internal: node menyamakan diri ke nilai rata-rata tanpa referensi luar.
> Tekan SINKRONKAN pada diagram. Ganti mode untuk membandingkan.

## concept:ntp | Cara Kerja Sinkronisasi Waktu
w: 860
- Pencatatan empat titik waktu :: Klien kirim (t0), server terima (t1) & balas (t2), klien terima (t3).
- Perhitungan Round-Trip Delay :: Total waktu perjalanan paket di jaringan dihitung dengan mengurangi waktu proses di dalam server dari total durasi klien:
  $ delay = (t3 - t0) - (t2 - t1).
- Estimasi Offset Waktu :: Dengan asumsi latensi berangkat dan pulang simetris, selisih jam klien terhadap server diperkirakan melalui rumus:
  $ offset = ((t1 - t0) + (t2 - t3)) / 2
```python
# Perhitungan Offset & Delay NTP
def hitung_ntp(t0, t1, t2, t3):
    # Total waktu perjalanan jaringan
    delay = (t3 - t0) - (t2 - t1)
    # Selisih waktu klien vs server
    offset = ((t1 - t0) + (t2 - t3)) / 2
    return offset, delay

off, dly = hitung_ntp(100, 112, 113, 120)
print(f"Offset: {off}ms, Delay: {dly}ms")
```
note: Simulasi memakai nilai dari kode: t0=100, t1=112, t2=113, t3=120. Hasil: delay = 20 - 1 = 19 ms, offset = (12 + (-7)) / 2 = 2.5 ms.
> Tekan JALANKAN. Rumus dihitung setelah paket kembali.

## wide:methods | Metode Sinkronisasi Waktu
| Metode | Akurasi Tipikal | Mekanisme | Contoh Penggunaan
|---|---|---|---
| NTP | 1-50 ms | Hierarki stratum berbasis UDP | Server web dan aplikasi umum
| PTP (IEEE 1588) | < 1 µs (sub-mikrodetik) | Hardware timestamping di NIC | Trading finansial & telekomunikasi
| GPS/Jam Atom | 10-100 ns | Sinyal satelit langsung (Stratum 0) | Google Spanner TrueTime
note: NTP: paket melewati jaringan berlapis stratum. PTP: stempel waktu dicatat langsung oleh kartu jaringan (NIC). GPS: sinyal satelit membawa waktu jam atom.
> Tekan Next untuk menyorot tiap metode.

## concept:monotimer | Pengertian Monotonic Time
w: 820
p: Penghitung waktu yang dijamin selalu bergerak maju secara konstan tanpa pernah mundur.
- Kebal Lompatan NTP: :: Tidak terpengaruh koreksi jam mundur.
- Wajib untuk Timeout: :: Ideal mengukur latensi API dan durasi.
```python
import time
mulai = time.monotonic()
# Simulasi proses transaksi
time.sleep(0.25)
selesai = time.monotonic()
durasi = selesai - mulai
print(f"Durasi pasti: {durasi:.4f} detik")
```
note: Counter monotonic terus naik. Tombol TRANSAKSI mengukur durasi seperti kode di samping: selesai - mulai.
> Tekan TRANSAKSI untuk mengukur durasi.

## concept:mono | Perbandingan Physical Clock vs Monotonic Clock
- Physical (Wall-Clock) :: 
  * Menunjukkan tanggal & jam kalender.
  * Bisa melompat maju atau mundur.
  * Dipakai untuk timestamp log lintas mesin.
- Monotonic Clock :: 
  * Menghitung detik sejak sistem menyala.
  * Selalu naik, tidak pernah mundur.
  * Dipakai untuk timer, SLA, dan benchmark.
note: Tekan KOREKSI NTP: wall clock melompat mundur 3 detik, sedangkan monotonic tetap naik.
> Demonstrasikan koreksi NTP.

## concept:timestamp | Pengertian Timestamp
big: 2026-11-26T13:15:42.819Z
p: Format Standar ISO-8601 UTC (Unix Epoch: 1795698942819 ms)
p: Nilai numerik atau string yang merekam momen terjadinya sebuah event untuk melacak versi dan riwayat data.
p: Unix Epoch adalah cara menyimpan waktu dalam bentuk angka, yaitu jumlah detik yang telah berlalu sejak 1 Januari 1970 pukul 00:00:00 UTC.
note: Komponen ISO-8601: tanggal, pemisah T, jam, milidetik, dan Z (UTC). Garis waktu menunjukkan Epoch sebagai jarak dari 1 Januari 1970.
> Komponen timestamp disorot bergantian.

## concept:events | Pengertian Event Ordering
p: Proses menentukan urutan pasti antara kejadian kejadian (eksekusi lokal, pengiriman pesan, penerimaan pesan) di berbagai node.
big: e1 (Buat Pesanan) → e2 (Buat Pesanan) → e3 (Kirim Resi)
note: Kotak = event lokal, segitiga = kirim pesan, lingkaran = terima pesan. Panah menunjukkan urutan antar node.
> Event muncul berurutan.

## concept:skew | Mengapa Timestamp Gagal Menentukan Urutan?
- Clock Skew Antar node :: Jam penerima lebih lambat dari jam pengirim pesan.
- Latensi Jaringan :: Paket data tiba lebih lambat dari pada batas akurasi NTP.
- Lompatan Mundur NTP :: Event baru mendapat timestamp lebih kecil dari event lama.
note: Tekan Next untuk tiap skenario. Angka jam pada diagram adalah contoh ilustrasi.
> Tiga skenario timestamp menyesatkan.

## concept:causal | Hubungan Sebab-Akibat (Causal Ordering)
- Proses Sama: :: Jika a terjadi sebelum b pada node yang sama, maka a → b.
- Pengiriman Pesan: :: Event kirim pesan (a) selalu mendahului event terima (b), maka a → b.
- Transitif: :: Jika a → b dan b → c, maka a → c.
- Concurrent (a || b): :: Dua event tanpa jalur komunikasi dianggap independen.
note: Klik dua event pada graf untuk melihat apakah keduanya berhubungan kausal atau concurrent.
> Tekan Next per aturan. Klik event untuk interaksi.

## concept:logical | Pengertian Logical Clock (Timestamp)
p: Mekanisme pencacah (counter) perangkat lunak untuk melacak urutan kausal tanpa bergantung jam fisik.
- Fokus kausalitas: :: Hanya peduli mana kejadian lebih dulu.
- Tahan Clock Drift: :: Tidak butuh sinkronisasi NTP atau GPS.
- Aturan Dasar Kausalitas :: 
  $ Jika a → b, maka C(a) < C(b)
note: Counter naik setiap ada event. Jam fisik tiap node tidak dipakai sama sekali.
> Counter berjalan otomatis.

## concept:lamport | Algoritma Lamport Clock
w: 560
- Event Lokal: :: Naikkan counter lokal (+1).
- Kirim Pesan: :: Naikkan counter (+1), sertakan nilai di pesan.
- Terima Pesan: :: Set counter ke max(lokal, pesan) + 1.
note: Pesan membawa nilai counter pengirim. Saat diterima, panel perhitungan menampilkan max(lokal, pesan) + 1.
> Gunakan STEP, PLAY, atau event manual. REPLAY mengulang skenario.

## wide:physlog | Physical Clock vs Logical Clock
| Aspek | Physical Clock | Logical Clock
|---|---|---
| Dasar Pengukuran | Osilator fisik & waktu UTC | Counter integer & pertukaran pesan
| Masalah Utama | Clock drift dan offset jaringan | Tidak tahu jam kalender sebenarnya
| Kegunaan Ideal | Audit log pengguna, TTL, jadwal | Replikasi database & deteksi konflik
note: Kiri: jam fisik menampilkan waktu kalender. Kanan: counter logis hanya naik saat ada event.
> Tekan Next untuk menyorot tiap baris.

## concept:lww | Dampak Timestamp Berbeda pada Transaksi
w: 760
- Kegagalan Last-Write-Wins (LWW) :: Node B menulis pembaruan terakhir, tetapi jam nyala lambat 50ms. Database mengabaikan data baru karena timestamp terlihat lebih tua.
p: Akibat: Kehilangan data (Silent Data Loss).
- Node A (Jam Cepat +50ms) :: UPDATE saldo = 500k (ts: 10:00:00.050)
- Node B (Terjadi 20ms Kemudian) :: UPDATE saldo = 0 (ts: 10:00:00.020) → DITOLAK!
note: Database membandingkan timestamp, bukan urutan nyata. Tulisan Node B yang terjadi belakangan ditolak.
> Tekan JALANKAN untuk melihat konflik.

## concept:logs | Dampak Perbedaan Waktu pada Log dan Audit
- Jejak Mikroservis Kacau: :: Respons API tercatat muncul sebelum request dikirim.
- Metrik Latensi Negatif: :: Grafik pemantauan menampilkan durasi -15ms.
- Kesulitan Investigasi: :: Sulit membuktikan urutan akses saat terjadi insiden siber.
note: Gateway dan service memakai jam berbeda. Saat log digabung, respons tampak terjadi sebelum request.
> Tekan Next per dampak.

## concept:cache | Dampak Perbedaan Waktu pada Cache
- Premature Expiration :: Cache langsung dihapus karena jam node terlalu cepat.
- Cache Stampede :: Lonjakan query ke database utama akibat TTL meleset.
- Token JWT Invalid :: Token baru ditolak karena klaim iat di masa depan.
note: Tekan Next untuk tiap skenario cache.
> Tekan Next per skenario.

## concept:chat | Dampak Perbedaan Waktu pada Pengiriman Pesan
tag: Contoh
- Windowing Salah: :: Agregasi data per menit memasukkan event ke kelompok keliru.
- Pesan Dibuang: :: Consumer menganggap pesan baru sebagai pesan kedaluwarsa.
- Urutan Chat Terbalik: :: Balasan muncul di atas pertanyaan pada antar muka pengguna.
chat: 10:01:02 :: BUDI :: "BISA, RAPAT MULAI JAM 2 YA."
chat: 10:01:05 :: ANI :: "APAKAH HARI INI JADI RAPAT?"
note: Chat diurutkan berdasarkan timestamp, sehingga balasan Budi tampil di atas pertanyaan Ani. Tekan URUTAN NYATA untuk membandingkan.
> Tunjukkan urutan chat terbalik.

## concept:stale | Contoh Kasus Stale Read
w: 820
p: Pengguna mengubah profil di Node Primary, lalu me-refresh halaman dan membaca data lama dari Node Replica karena jeda replikasi dan selisih jam.
* Solusi : Terapkan mekanisme Read-Your-Writes dengan token versi.
```python
class LamportClock:
    def __init__(self):
        self.time = 0

    def local_event(self):
        self.time += 1
        return self.time

    def send_message(self):
        self.time += 1
        return self.time

    def receive_message(self, msg_time):
        self.time = max(self.time, msg_time) + 1
        return self.time
```
note: Tanpa RYW: Replica masih v1 saat dibaca (stale). Dengan RYW: klien membawa token versi v2, Replica yang tertinggal tidak dipakai sehingga data v2 terbaca.
> Kode pada slide sumber adalah LamportClock (bukan implementasi token versi). Ditampilkan apa adanya.

## wide:reversed | Contoh Event yang Tampak Terjadi Terbalik
| Waktu | Kejadian
|---|---
| 12:00:05.100 | Server A: Mengirim pesan perintah transfer dana ke Server B.
| 12:00:05.100 | Server B: Menerima pesan perintah transfer (Jam B lambat 200ms).
- Kesimpulan Log: :: Pesan diterima 150ms sebelum dikirim mustahil secara fisik!
note: Contoh: latensi 50 ms dan jam B lambat 200 ms. Timestamp terima = kirim + 50 - 200 = 150 ms lebih awal dari kirim.
> PERLU KONFIRMASI: kedua timestamp pada tabel sumber sama (12:00:05.100). Ditampilkan apa adanya.

## concept:three | Timeline Visual Event dari Tiga Node
w: 560
- Node 1: :: Kirim (LC=1) → Terima (LC=4)
- Node 2: :: Terima & Teruskan (LC=2)
- Node 3: :: Terima & Balas (LC=3)
note: Setiap penerimaan memakai max(lokal, pesan) + 1: Node 2 = max(0,1)+1 = 2, Node 3 = max(0,2)+1 = 3, Node 1 = max(1,3)+1 = 4.
> Tekan STEP atau REPLAY.

## concept:analysis | Analisis Kesalahan Urutan Event
- Asumsi Salah : :: Menganggap semua server berbagi satu jam fisik yang akurat.
- Pengabaian Kausalitas: :: Mengurutkan data murni lewat kolom created_at.
- Batas Lamport Clock : :: Nilai C(a) < C(b) belum tentu berarti a menyebabkan b.
- Kebutuhan Vector Clock: :: Diperlukan array counter untuk mendeteksi event concurrent.
note: Tekan Next untuk tiap kesalahan. Contoh vector clock bersifat konseptual.
> Tekan Next per masalah.

## concept:strategy | Strategi Mengatasi Perbedaan Waktu
- Hybrid Logical Clock :: Gabungan waktu fisik NTP dan counter logis kausal.
- NTP Slewing :: Memperlambat detak jam secara halus tanpa lompatan.
  p: Gabungan waktu fisik NTP dan counter logis kausal.
- Vector Clock & CRDT :: Resolusi konflik otomatis tanpa koordinasi terpusat.
note: Visual konseptual: HLC menggabungkan jam fisik dan counter; slewing mengoreksi jam secara bertahap; CRDT menggabungkan dua replika tanpa server pusat.
> Kalimat "Gabungan waktu fisik..." muncul dua kali sesuai sumber.

## concept:optimistic | Penerapan pada Aplikasi Web dan Mobile
w: 800
- Jangan Percaya Jam Klien: :: Jam ponsel pengguna bisa diubah manual.
- Gunakan UUIDv7 / ULID: :: ID unik terurut waktu dari server.
- Optimistic Locking: :: Gunakan nomor versi kolom saat update data.
```sql
UPDATE keranjang_belanja
SET
    jumlah = 3,
    versi = versi + 1
WHERE
    id = 'item_99'
    AND versi = 4;

-- Jika affected_rows == 0, berarti ada update lain yang lebih dulu!
```
note: Dua klien membaca versi 4. Klien pertama berhasil (versi jadi 5). Klien kedua masih membawa versi 4 sehingga affected_rows = 0.
> Tekan JALANKAN.

## concept:summary | Physical Clock Menjawab "Kapan", Logical Clock Menjawab "Mana Lebih Dulu"
w: 640
p: Kombinasi sinkronisasi waktu fisik (NTP/PTP) dan pengurutan kausal logis menciptakan sistem terdistribusi yang akurat, konsisten, dan tahan terhadap kegagalan.
note: Physical clock memberi jawaban "kapan", logical clock memberi jawaban "mana lebih dulu". Keduanya dipakai bersama oleh node-node sistem terdistribusi.
> Kesimpulan.

## hero | Terimakasih
tag: INFORMATIKA
sub: Ikan Hiu Makan Selasih
h: Terimakasih
tag: PRESENTASI
sub: KELOMPOK 3
sub: ITSK RS DR. SOEPRAOEN
> Penutup.
