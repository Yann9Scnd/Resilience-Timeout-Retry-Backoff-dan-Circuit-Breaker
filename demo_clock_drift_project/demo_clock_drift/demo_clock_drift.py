from datetime import datetime, timedelta

# SIMULASI CLOCK DRIFT DAN EVENT ORDERING
# Nilai laju clock sengaja dibuat ekstrem agar efek drift terlihat
# dalam demo singkat. Ini bukan laju drift perangkat nyata.

WAKTU_ACUAN = datetime(2026, 11, 26, 10, 0, 0)

NODES = {
    "Node A (Server Pemesanan)": 1.00,   # laju normal
    "Node B (Server Pembayaran)": 0.40,  # jam berjalan lebih lambat
    "Node C (Server Database)": 1.27,    # jam berjalan lebih cepat
}

EVENTS = [
    {"sequence": 1, "node": "Node A (Server Pemesanan)",
     "event": "Pesanan dibuat", "actual_seconds": 5},
    {"sequence": 2, "node": "Node B (Server Pembayaran)",
     "event": "Pembayaran berhasil", "actual_seconds": 8},
    {"sequence": 3, "node": "Node C (Server Database)",
     "event": "Status pesanan diperbarui", "actual_seconds": 11},
]


def timestamp_lokal(event, laju_clock):
    # Jam lokal bertambah sesuai laju clock masing-masing node.
    detik_lokal = event["actual_seconds"] * laju_clock
    return WAKTU_ACUAN + timedelta(seconds=detik_lokal)


def format_waktu(waktu):
    return waktu.strftime("%H:%M:%S.%f")[:-3]


def garis():
    print("-" * 88)


def tampilkan_kondisi_node(laju):
    print("\nKONDISI CLOCK SETIAP NODE")
    garis()
    for nama, faktor in laju.items():
        if faktor < 1:
            kondisi = f"lebih lambat ({faktor:.2f} detik per 1 detik acuan)"
        elif faktor > 1:
            kondisi = f"lebih cepat ({faktor:.2f} detik per 1 detik acuan)"
        else:
            kondisi = "normal (1 detik per 1 detik acuan)"
        print(f"{nama:36} : {kondisi}")
    garis()


def tampilkan_event(laju, sudah_sinkron=False):
    hasil = []
    for event in EVENTS:
        hasil.append({
            **event,
            "timestamp": timestamp_lokal(event, laju[event["node"]])
        })

    print("\nURUTAN PROSES SEBENARNYA")
    garis()
    for item in hasil:
        print(f"Urutan {item['sequence']} | {item['event']} | {item['node']}")

    print("\nTIMESTAMP YANG DICATAT OLEH SETIAP NODE")
    garis()
    for item in hasil:
        print(f"{format_waktu(item['timestamp'])} | {item['node']} | {item['event']}")

    print("\nJIKA LOG DIURUTKAN HANYA BERDASARKAN TIMESTAMP")
    garis()
    for nomor, item in enumerate(sorted(hasil, key=lambda x: x["timestamp"]), 1):
        print(f"{nomor}. {format_waktu(item['timestamp'])} | {item['event']}")

    if not sudah_sinkron:
        print("\nKESIMPULAN:")
        print("- Jam Node B berjalan lebih lambat, sehingga pembayaran tampak lebih awal.")
        print("- Padahal urutan proses sebenarnya adalah pesanan -> pembayaran -> pembaruan status.")
        print("- Jam Node C yang lebih cepat juga mencatat waktu lebih maju.")
    else:
        print("\nKESIMPULAN:")
        print("- Setelah laju clock diseragamkan pada simulasi, timestamp mengikuti urutan proses.")
        print("- Pada sistem nyata, sinkronisasi tidak menjamin semua jam selalu identik.")
        print("- Gunakan juga sequence number, event ID, atau aturan causal ordering.")

    garis()


def demo():
    while True:
        print("\n" + "=" * 88)
        print(" DEMO CLOCK DRIFT DAN EVENT ORDERING - TIGA NODE")
        print("=" * 88)
        print("1. Jalankan simulasi sebelum sinkronisasi")
        print("2. Jalankan simulasi setelah sinkronisasi")
        print("3. Keluar")
        pilihan = input("\nPilih menu (1/2/3): ").strip()

        if pilihan == "1":
            tampilkan_kondisi_node(NODES)
            tampilkan_event(NODES, sudah_sinkron=False)
        elif pilihan == "2":
            laju_normal = {nama: 1.0 for nama in NODES}
            tampilkan_kondisi_node(laju_normal)
            tampilkan_event(laju_normal, sudah_sinkron=True)
        elif pilihan == "3":
            print("\nDemo selesai. Terima kasih!")
            break
        else:
            print("Pilihan tidak valid. Masukkan 1, 2, atau 3.")


if __name__ == "__main__":
    demo()
