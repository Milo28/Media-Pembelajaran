# Sehari Jadi Damkar — animasi 2D 60 detik

Animasi vertikal 9:16 (1080 × 1920, 24 fps) yang dibuat dari dokumen *Contoh Produksi Animasi 2D: Sehari Jadi Petugas Damkar*. Delapan adegan, waktu, teks layar, palet warna, dan gerak motion graphic mengikuti naskah dan storyboard di dokumen itu.

| File | Isi |
|---|---|
| `index.html` | Pemutar animasi. Buka di browser: putar/jeda, geser linimasa, lompat ke tiap adegan, nyalakan subtitle, suara, dan zona aman TikTok. |
| `sehari-jadi-damkar.mp4` | Hasil render siap unggah, dengan subtitle, musik, dan efek suara. |
| `render.js` | Skrip untuk merender ulang MP4 dari `index.html`. |

## Yang sudah dan belum

- Semua gambar dan gerak digambar dengan kode SVG, tanpa aset luar. Bang Raka dibuat sebagai rig cut-out (kepala, badan, lengan atas/bawah, tangan, kaki), dengan 6 bentuk mulut untuk lip sync dan 3 kondisi mata.
- **Belum ada rekaman voice over.** Subtitle memuat naskah narasi, dan di adegan 8 mulut Bang Raka bergerak mengikuti teks subtitle. Setelah VO direkam, gabungkan di aplikasi edit, lalu render versi tanpa subtitle kalau perlu.
- Musik dan efek suara disintesis dengan Web Audio (tempo 120 BPM), sebagai pengganti sementara musik dan SFX dari pustaka audio.

## Render ulang MP4

Butuh Node.js, paket `playwright` dengan Chromium, dan `ffmpeg`.

```bash
node render.js                    # sehari-jadi-damkar.mp4
node render.js --tanpa-subtitle   # versi bersih untuk ditimpa VO dan caption sendiri
```

Untuk mengubah adegan, sunting fungsi `s1` sampai `s8` di `index.html`. Waktu subtitle ada di array `SUB`, dan waktu efek suara ada di daftar `cue(...)`.
