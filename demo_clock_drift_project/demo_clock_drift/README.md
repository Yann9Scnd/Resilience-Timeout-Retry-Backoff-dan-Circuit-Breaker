# Demo Clock Drift dan Event Ordering (3 Node)

## Isi project
- `demo_clock_drift.py`: simulasi tiga node dengan laju clock berbeda.
- Tidak membutuhkan library tambahan, Laravel, database, atau internet.

## Kebutuhan
- Windows 10/11
- Python 3

Periksa instalasi Python:
```powershell
python --version
```
Jika tidak dikenali:
```powershell
py --version
```

## Cara menjalankan di VS Code
1. Ekstrak ZIP.
2. Buka folder `demo_clock_drift` di VS Code.
3. Pilih Terminal > New Terminal.
4. Jalankan `python demo_clock_drift.py` (atau `py demo_clock_drift.py`).
5. Pilih menu 1 untuk melihat kondisi sebelum sinkronisasi.
6. Amati urutan proses sebenarnya dan urutan jika log diurutkan berdasarkan timestamp.
7. Pilih menu 2 untuk simulasi setelah sinkronisasi.
8. Bandingkan hasilnya, lalu pilih 3 untuk keluar.

## Apa yang disimulasikan?
Tiga node melakukan aktivitas berikut:
1. Node A membuat pesanan pada detik ke-5.
2. Node B mencatat pembayaran pada detik ke-8.
3. Node C memperbarui status pada detik ke-11.

Laju clock sengaja dibedakan agar efeknya terlihat:
- Node A: normal, 1,00 detik lokal per 1 detik acuan.
- Node B: lambat, 0,40 detik lokal per 1 detik acuan.
- Node C: cepat, 1,27 detik lokal per 1 detik acuan.

Karena laju clock berbeda, timestamp lokal dapat menunjukkan urutan yang keliru. Pada menu 2, laju ketiga clock diseragamkan untuk memperlihatkan hasil simulasi setelah sinkronisasi.

## Catatan untuk presentasi
Laju clock pada demo sengaja dibuat ekstrem agar terlihat dalam beberapa detik. Perangkat nyata biasanya memiliki selisih laju yang jauh lebih kecil dan efeknya terakumulasi dari waktu ke waktu. Sinkronisasi membantu mengurangi perbedaan jam, tetapi urutan event pada aplikasi nyata tetap perlu dijaga dengan hubungan sebab-akibat, sequence number, event ID, atau aturan pemrosesan yang sesuai.
